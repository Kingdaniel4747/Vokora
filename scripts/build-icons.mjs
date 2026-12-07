// Rasterize Vokora's existing code-native SVG mark for iOS and PWA manifests.
import { writeFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';

const crc = bytes => { let value = 0xffffffff; for (const byte of bytes) { value ^= byte; for (let bit = 0; bit < 8; bit++) value = value >>> 1 ^ (value & 1 ? 0xedb88320 : 0); } return (value ^ 0xffffffff) >>> 0; };
function chunk(type, bytes) {
  const name = Buffer.from(type), size = Buffer.alloc(4), checksum = Buffer.alloc(4);
  size.writeUInt32BE(bytes.length); checksum.writeUInt32BE(crc(Buffer.concat([name, bytes])));
  return Buffer.concat([size, name, bytes, checksum]);
}
const polygon = [[28, 34], [46, 34], [64, 77], [82, 34], [100, 34], [72, 98], [56, 98]];
function inside(x, y) {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) result = !result;
  }
  return result;
}
for (const size of [180, 192, 512]) {
  const bytes = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0;
    for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
      const px = (x + (sx + .5) / 3) * 128 / size, py = (y + (sy + .5) / 3) * 128 / size;
      const color = inside(px, py) ? [255, 255, 255] : px >= 84 && px < 101 && py >= 22 && py < 29 ? [168, 194, 255] : [26, 95, 255];
      r += color[0]; g += color[1]; b += color[2];
    }
    const index = y * (size * 4 + 1) + 1 + x * 4;
    bytes[index] = Math.round(r / 9); bytes[index + 1] = Math.round(g / 9); bytes[index + 2] = Math.round(b / 9); bytes[index + 3] = 255;
  }
  const header = Buffer.alloc(13); header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  await writeFile(`public/icon-${size}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(bytes)), chunk('IEND', Buffer.alloc(0))]));
}
