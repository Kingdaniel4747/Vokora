import { resolve } from 'node:path';
import { createApp } from './app.mjs';

const app = createApp({ dataDir: resolve(process.env.VOKORA_DATA_DIR || 'data'), backupDir: resolve(process.env.VOKORA_BACKUP_DIR || 'backups') });
const port = Number(process.env.PORT || 8080);
app.server.listen(port, process.env.HOST || '0.0.0.0', () => console.log(`Vokora ist bereit: http://localhost:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await app.close(); process.exit(0); });
