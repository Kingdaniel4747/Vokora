import { build } from 'vite';
import { readdir, readFile, writeFile } from 'node:fs/promises';

const buildId = Date.now().toString(36);
process.env.VOKORA_BUILD_ID = buildId;
await build();
const files = [];
async function visit(path = '') {
  for (const entry of await readdir('dist/' + path, { withFileTypes: true })) {
    const name = path + entry.name;
    if (entry.isDirectory()) await visit(name + '/');
    else if (name !== 'sw.js') files.push('/' + name);
  }
}
await visit();
const template = await readFile('scripts/sw-template.js', 'utf8');
await writeFile('dist/sw.js', template.replace('__BUILD_ID__', buildId).replace('__PRECACHE__', JSON.stringify(files)));
console.log(`Offline shell prepared: ${files.length} files.`);
