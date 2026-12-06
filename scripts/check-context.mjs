import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'data', 'backups', 'work', '.next', 'dist', 'build', 'coverage', '.venv', 'venv'].includes(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await visit(path);
    else if (entry.name.endsWith('.md')) {
      const source = (await readFile(path, 'utf8')).replace(/```[\s\S]*?```/g, '');
      for (const match of source.matchAll(/\[[^\]]*\]\(([^\s)]+)\)/g)) {
        const target = match[1];
        if (/^(?:[a-z][a-z\d+.-]*:|#)/i.test(target)) continue;
        const local = resolve(dirname(path), decodeURIComponent(target.split('#')[0]));
        try { await stat(local); }
        catch { errors.push(`${path}: missing link target ${target}`); }
      }
    }
  }
}

await visit(root);
const example = JSON.parse(await readFile(resolve(root, 'examples/chat-import.json'), 'utf8'));
if (!Array.isArray(example.cards) || !example.cards.length || example.cards.some(card =>
  typeof card.front !== 'string' || typeof card.back !== 'string' || !card.front.trim() || !card.back.trim()
)) errors.push('Import example must contain nonempty front/back text pairs.');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log('Context links and import example are valid.');
