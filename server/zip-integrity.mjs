import { fail } from './validation.mjs';

const table = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = value >>> 1 ^ (value & 1 ? 0xedb88320 : 0);
  return value >>> 0;
});
const crc32 = bytes => { let crc = 0xffffffff; for (const byte of bytes) crc = crc >>> 8 ^ table[(crc ^ byte) & 255]; return (crc ^ 0xffffffff) >>> 0; };

// fflate enforces decompression bounds; verify directory/local headers and CRCs as well.
export function inspectZip(bytes) {
  let end = -1;
  for (let index = bytes.length - 22; index >= Math.max(0, bytes.length - 65557); index--) {
    if (bytes.readUInt32LE(index) === 0x06054b50 && index + 22 + bytes.readUInt16LE(index + 20) === bytes.length) { end = index; break; }
  }
  if (end < 0 || bytes.readUInt16LE(end + 4) || bytes.readUInt16LE(end + 6)) fail('Ungültiges ZIP-Verzeichnis.');
  const count = bytes.readUInt16LE(end + 10), length = bytes.readUInt32LE(end + 12), offset = bytes.readUInt32LE(end + 16);
  if (count > 2001 || count !== bytes.readUInt16LE(end + 8) || offset + length !== end) fail('Ungültiges ZIP-Verzeichnis oder zu viele Einträge.');
  const entries = new Map(); let position = offset, total = 0;
  for (let index = 0; index < count; index++) {
    if (position + 46 > end || bytes.readUInt32LE(position) !== 0x02014b50) fail('Beschädigter ZIP-Eintrag.');
    const flags = bytes.readUInt16LE(position + 8), method = bytes.readUInt16LE(position + 10);
    const crc = bytes.readUInt32LE(position + 16), compressed = bytes.readUInt32LE(position + 20), size = bytes.readUInt32LE(position + 24);
    const nameLength = bytes.readUInt16LE(position + 28), extra = bytes.readUInt16LE(position + 30), comment = bytes.readUInt16LE(position + 32), local = bytes.readUInt32LE(position + 42);
    if (flags & 1 || ![0, 8].includes(method) || bytes.readUInt16LE(position + 34) || position + 46 + nameLength + extra + comment > end) fail('Nicht unterstützter ZIP-Eintrag.');
    const nameBytes = bytes.subarray(position + 46, position + 46 + nameLength), name = nameBytes.toString('utf8');
    total += size;
    if (entries.has(name) || total > 64 * 1024 * 1024) fail('Doppelte ZIP-Einträge oder entpackte Sicherung zu groß.');
    if (local + 30 > offset || bytes.readUInt32LE(local) !== 0x04034b50 || bytes.readUInt16LE(local + 6) !== flags || bytes.readUInt16LE(local + 8) !== method) fail('Beschädigter lokaler ZIP-Eintrag.');
    const localName = bytes.readUInt16LE(local + 26), localExtra = bytes.readUInt16LE(local + 28);
    if (localName !== nameLength || !bytes.subarray(local + 30, local + 30 + localName).equals(nameBytes) || local + 30 + localName + localExtra + compressed > offset) fail('Beschädigte ZIP-Pfade oder Größen.');
    if (!(flags & 8) && (bytes.readUInt32LE(local + 14) !== crc || bytes.readUInt32LE(local + 18) !== compressed || bytes.readUInt32LE(local + 22) !== size)) fail('Widersprüchliche ZIP-Prüfsummen oder Größen.');
    entries.set(name, { crc, size }); position += 46 + nameLength + extra + comment;
  }
  if (position !== end) fail('Ungültige ZIP-Verzeichnisgröße.');
  return files => {
    for (const [name, entry] of entries) if (!files[name] || files[name].length !== entry.size || crc32(files[name]) !== entry.crc) fail('Die ZIP-Prüfsumme stimmt nicht. Die Sicherung ist beschädigt.');
  };
}
