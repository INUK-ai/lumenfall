// The static game: the files a browser needs, nothing else.
//   node scripts/build.mjs        copies them to dist/ (flat, as in the repo)
// RUNTIME is also what the public site puts in each version folder (scripts/publish.mjs --site).
import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The pages: they stay at the top of the site and point into the version folder. */
export const PAGES = ['index.html', 'records.html'];
/** Everything the pages load (a new module or asset folder must be added here, or the public game will miss it). */
export const RUNTIME = ['style.css', 'main.js', 'journey-art.js', 'dark.js', 'nest.js', 'shade-kit.js', 'shade-art.js', 'beam.js', 'hollow.js', 'tower-kit.js', 'tower-art.js', 'world.js', 'keys.js', 'duel.js', 'bell.js', 'chase.js', 'opening.js', 'scenes.js', 'foes.js', 'sky.js', 'works.js', 'works-art.js', 'art.js', 'ramps.js', 'regions.js', 'regions-art.js', 'backlight.js', 'dressing.js','mould.js','foe-art.js','props-art.js','works-mould.js','ledge-art.js','relic-art.js','piece-art.js','bough-art.js','chart-art.js','title-art.js','sheet-art.js', 'figure.js', 'grow.js', 'icons.js', 'signs.js', 'keeper.js', 'ian.js', 'moth.js','moth-art.js','crown-art.js','silver-art.js','rays.js','rays-art.js', 'atlas.js', 'bell-art.js', 'audio.js', 'effects.js', 'cuts.js', 'dust.js', 'folk.js', 'people.js','people-art.js','ian-art.js','keeper-art.js', 'sprites.js', 'living.js', 'music.js', 'jukebox.js', 'story.js', 'records.js', 'records.css', 'records-log.js', 'version.js', 'audio', 'pixelfx', 'engine', 'fonts'];
/** Files the site keeps at its top, beside the pages (the picture a shared link shows). */
export const SITE_FILES = ['og.png'];

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.cwd(), out = resolve(root, 'dist');
  try { await stat(out); await rm(out, { recursive: true }); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  await mkdir(out, { recursive: true });
  for (const file of [...PAGES, ...RUNTIME, ...SITE_FILES, 'LICENSE', 'THIRD_PARTY_NOTICES.md']) await cp(resolve(root, file), resolve(out, file), { recursive: true });   // (Gemini: the notices go with the game)
  console.log('Built LUMENFALL in dist/ (static files, no runtime dependencies).');
}
