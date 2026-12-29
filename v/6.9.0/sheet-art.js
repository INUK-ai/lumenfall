// The sheet everything is written on (v6.6, docs/decisions/0067): its paper, its border, the lozenge and the rule, drawn once in
// the page's own px and given to the style by name. The game and the page of records both take it from here.
import { vellum, border } from './chart-art.js';

export const rectOn = g => (x, y, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = '#' + c.toString(16).padStart(6, '0'); g.fillRect(x, y, w, h); };
export const drawn = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(rectOn(c.getContext('2d'))); return c; };
/** Give the style a picture by name. */
export const named = (name, canvas) => document.documentElement.style.setProperty('--' + name, `url(${canvas.toDataURL()})`);
/** The lozenge: what is chosen (gold), what is new (dew) and what is not yet (hollow). */
const lozenge = (put, x, y, [a, b]) => { for (let j = 0; j < 5; j++) { const w = 5 - Math.abs(j - 2) * 2; put(x + 2 - (w >> 1), y + j, w, 1, b); if (w > 2) put(x + 2 - (w >> 1) + 1, y + j, w - 2, 1, a); } };
const LOZENGES = { loz: [0xffe6ad, 0xe8c788], dew: [0xd6f2e2, 0x8fc3a8], 'loz-off': [0x1a1e1c, 0x5b6e5e] };

/** Paper, border, lozenges and the rule under a page's name. Returns the paper, for who draws on it. */
export function layPaper() {
  const paper = drawn(256, 256, put => { for (let y = 0; y < 256; y++) for (let x = 0; x < 256;) { const c = vellum(x, y); let n = 1; while (x + n < 256 && vellum(x + n, y) === c) n++; put(x, y, n, 1, c); x += n; } });
  named('vellum', paper); named('rim', drawn(60, 60, put => border(put, 60, 60, false)));
  for (const [k, c] of Object.entries(LOZENGES)) named(k, drawn(5, 5, put => lozenge(put, 0, 0, c)));
  named('rule', drawn(221, 5, put => {
    lozenge(put, 108, 0, [0xe8c788, 0x8f744a]);
    for (const d of [1, -1]) { for (let i = 6; i < 108; i++) if (i < 74 || i < 92 && i % 2 || i % 4 === 1) put(110 + d * i, 2, 1, 1, i < 14 ? 0x8f744a : 0x5b6e5e); put(110 + d * 9, 1, 1, 3, 0x8f744a); }
  }));
  return paper;
}
