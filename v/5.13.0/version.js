// The game's version: kept equal to package.json and to the title's eyebrow (tests/records-log.test.mjs checks the three).
export const VERSION = '5.13.0';
/** The version folder a text points into (`v/4.0.0/`), or null: in the work tree nothing is in one. */
export const versionIn = s => /(?:^|[/"'])v\/(\d+\.\d+\.\d+)\//.exec(s)?.[1] ?? null;
export const newerThan = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
