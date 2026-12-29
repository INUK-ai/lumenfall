// The small marks of everything that is written (v6.10, docs/decisions/0072): the lozenge, the arrows of the book, the sprigs of the rest and
// the rings under the thumbs, drawn once in the page's own px and given to the style by name. There is no sheet and no border any more: what
// is written stands in the dark of the garden itself. The game and the page of records both take their marks from here.
import { sprig, SPRIG, ring, RING_PX } from './bough-art.js';

export const rectOn = g => (x, y, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = '#' + c.toString(16).padStart(6, '0'); g.fillRect(x, y, w, h); };
export const drawn = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(rectOn(c.getContext('2d'))); return c; };
/** Give the style a picture by name. */
export const named = (name, canvas) => document.documentElement.style.setProperty('--' + name, `url(${canvas.toDataURL()})`);
/** The lozenge: what is chosen (gold), what is new (dew) and what is not yet (hollow, and hollow in the light). */
const lozenge = (put, [a, b]) => { for (let j = 0; j < 5; j++) { const w = 5 - Math.abs(j - 2) * 2; put(2 - (w >> 1), j, w, 1, b); if (w > 2 && a >= 0) put(2 - (w >> 1) + 1, j, w - 2, 1, a); } };
const LOZENGES = { loz: [0xffe6ad, 0xe8c788], dew: [0xd6f2e2, 0x8fc3a8], 'loz-off': [0x0b1820, 0x8eaa8a], 'loz-on': [0x0b1820, 0xe8c788] };

/** A key: a small worn stone, 9 px that are stretched to the word on it. */
const stone = (put, [top, face, foot]) => { for (let y = 0; y < 9; y++) { const e = Math.max(0, 2 - Math.min(y, 8 - y)); put(e, y, 9 - e * 2, 1, y === 8 ? foot : y === 0 ? top : face); } };

export function layMarks() {
  named('cap', drawn(9, 9, put => stone(put, [0x4a6466, 0x2c4247, 0x1a2b31]))); named('cap-lit', drawn(9, 9, put => stone(put, [0xffe6ad, 0xe8c788, 0x8f744a])));
  for (const [k, c] of Object.entries(LOZENGES)) named(k, drawn(5, 5, put => lozenge(put, c)));
  for (const [k, d] of [['back', 1], ['on', -1]]) for (const [n, c] of [['', 0x9ab1a3], ['-lit', 0xe8c788]]) named('go-' + k + n, drawn(5, 9, put => { for (let j = 0; j < 9; j++) { const a = Math.abs(j - 4); put(d > 0 ? a : 3 - a, j, 2, 1, c); } }));
  named('sprig', drawn(SPRIG.w, SPRIG.h, put => sprig(put))); named('sprig-under', drawn(SPRIG.w, SPRIG.h, put => sprig(put, true)));
  // (a hand that holds the phone upright has the thumbs under the picture, on the dark: there the ring is filled with a little light)
  for (const [k, a] of [['ring', [0x9ab1a3, .5, .5]], ['ring-pale', [0x9ab1a3, .5, .1, 0x9ab1a3]], ['ring-lit', [0xe8c788, 1, .62]]]) named(k, drawn(RING_PX, RING_PX, put => ring(put, ...a)));
}
