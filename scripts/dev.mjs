import { spawn } from 'node:child_process';
const server = spawn(process.execPath, ['--watch', 'server/index.mjs'], { stdio: 'inherit' });
const client = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'inherit' });
const stop = () => { server.kill(); client.kill(); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
server.on('exit', () => client.kill());
client.on('exit', () => server.kill());
