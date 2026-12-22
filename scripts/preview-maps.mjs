// Render pixel maps enlarged onto the game's own dark stone, so each one can be judged before it is used:
//   node scripts/preview-maps.mjs <out.png> [PROPS | CREATURES | file:<maps.txt>] [scale]
// A map with a bad row is reported and skipped, never silently bent.
import zlib from 'node:zlib';
import fs from 'node:fs';
import { RAMPS } from '../art.js';
import * as sprites from '../sprites.js';

const [out = 'shots/maps.png', set = 'PROPS', scaleArg = '6'] = process.argv.slice(2), S = +scaleArg;
function fromFile(path) {
  const found = [];
  for (const block of fs.readFileSync(path, 'utf8').split(/\r?\n\s*\r?\n/)) {
    if (!block.trim()) continue;
    try { found.push(...Object.values(sprites.parseMaps(block))); } catch (e) { console.log('REJECTED', e.message); }
  }
  return found;
}
const maps = set.startsWith('file:') ? fromFile(set.slice(5)) : Object.values(sprites[set]);
const cellW = Math.max(...maps.map((m) => m.w)) + 4, cellH = Math.max(...maps.map((m) => m.h)) + 4;
const cols = Math.min(maps.length, Math.ceil(Math.sqrt(maps.length * 1.6))), rows = Math.ceil(maps.length / cols);
const W = cols * cellW * S, H = rows * cellH * S, px = Buffer.alloc(W * H * 3);
const BG = [0x17, 0x31, 0x3a], FLOOR = [0x30, 0x53, 0x5b];
for (let i = 0; i < W * H; i++) {
  const c = Math.floor(i / W) % (cellH * S) >= (cellH - 2) * S ? FLOOR : BG;
  px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2];
}
maps.forEach((m, k) => {
  const cx = (k % cols) * cellW + Math.floor((cellW - m.w) / 2), cy = Math.floor(k / cols) * cellH + (cellH - 2 - m.h);
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    const c = sprites.mapColor(m, m.rows[j][i], RAMPS);
    if (c < 0) continue;
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const o = (((cy + j) * S + sy) * W + (cx + i) * S + sx) * 3;
      px[o] = c >> 16; px[o + 1] = (c >> 8) & 255; px[o + 2] = c & 255;
    }
  }
});
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]), crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
  return Buffer.concat([len, body, crc]);
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(`${out}: ${maps.length} maps (${maps.map((m) => m.name).join(' ')}) ${W}x${H}`);
