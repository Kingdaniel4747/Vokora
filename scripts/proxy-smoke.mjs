import assert from 'node:assert/strict';
import { createServer, request as tlsRequest } from 'node:https';
import { request as upstreamRequest } from 'node:http';
import { readFile } from 'node:fs/promises';

const [upstream = 'http://127.0.0.1:18080', certFile = 'work/proxy-cert.pem', keyFile = 'work/proxy-key.pem', stateFile = 'work/container-smoke.json'] = process.argv.slice(2);
const state = JSON.parse(await readFile(stateFile, 'utf8'));
const proxy = createServer({ cert: await readFile(certFile), key: await readFile(keyFile) }, (req, res) => {
  const outgoing = upstreamRequest(upstream + req.url, { method: req.method, headers: { ...req.headers, 'x-forwarded-proto': 'https' } }, incoming => { res.writeHead(incoming.statusCode, incoming.headers); incoming.pipe(res); });
  outgoing.on('error', () => { res.writeHead(502); res.end(); }); req.pipe(outgoing);
});
await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve));
const base = `https://127.0.0.1:${proxy.address().port}`;
// Test-only, freshly generated local certificate. Production uses the operator's trusted certificate.
async function request(path, method = 'GET', body, cookie, origin = base) {
  return new Promise((resolve, reject) => {
    const req = tlsRequest(base + path, { method, rejectUnauthorized: false, headers: { 'Content-Type': 'application/json', Origin: origin, ...(cookie ? { Cookie: cookie } : {}) } }, res => {
      const chunks = []; res.on('data', chunk => chunks.push(chunk)); res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text: Buffer.concat(chunks).toString('utf8') }));
    }); req.on('error', reject); req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}
try {
  const login = await request('/api/login', 'POST', { username: state.username, password: state.password });
  assert.equal(login.status, 200); assert.match(login.headers['set-cookie'][0], /; Secure/);
  const cookie = login.headers['set-cookie'][0].split(';')[0];
  assert.equal(JSON.parse((await request('/api/collection', 'GET', undefined, cookie)).text).decks[0].cards.length, 4);
  const preferences = { direction: 'front', caseSensitive: false, testCount: 2 };
  assert.equal((await request('/api/preferences', 'PUT', preferences, cookie)).status, 200);
  assert.equal((await request('/api/preferences', 'PUT', preferences, cookie, 'https://other.invalid')).status, 403);
  assert.equal((await request('/sw.js')).status, 200);
  console.log('HTTPS reverse proxy verified: login, Secure cookie, collection, mutation, Origin protection and PWA shell.');
} finally { await new Promise(resolve => proxy.close(resolve)); }
