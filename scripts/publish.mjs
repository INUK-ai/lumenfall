// Make the public copy of the game: only files on the allow-list, nothing personal, a history of its own.
//   node scripts/publish.mjs                      fill .public/ and scan it (nothing leaves the machine)
//   node scripts/publish.mjs --commit "<message>" ... and commit in .public/ as the GitHub no-reply address
//   node scripts/publish.mjs --site               ... and lay out the Pages site in .public-site/ (branch gh-pages):
//        the pages at the top, everything they load in v/<version>/, the two newest version folders kept, so a page
//        cached from before an update still finds every file of its own version (Pages caches for about 10 minutes)
// Pushing is a separate step, done by hand after the file list and the scan have been read:  git -C .public push
// Rules (docs/decisions/0019): the public repository starts from a fresh history; its author is the GitHub no-reply
// address; a file is exported only if git tracks it (or would: untracked and not ignored), it is on ALLOW and not on
// DENY, and a file on neither list stops the run (Codex: a deny-list let a new private file through by itself);
// the privacy scan must find nothing, or the run stops before any commit.
import { readFile, writeFile, mkdir, rm, readdir, copyFile, stat, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from './privacy-scan.mjs';
import { PAGES, RUNTIME, SITE_FILES } from './build.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, '.public');
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1] ?? true; };
const git = (a, cwd = root) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

/** Never exported: the private archive, retired scripts, captures and anything a tool left behind. */
const DENY = [/^scripts\/archive\.mjs$/, /^scripts\/retired-/, /^shots\//, /^\.archive\//, /^dist\//, /^\.publish-private\.txt$/, /^\.t0$/, /\.log$/];
/** What may be exported: the pages and what they load, the notices, the docs and tests, and the scripts by name. */
const ALLOW = [...PAGES, ...SITE_FILES, ...RUNTIME, 'package.json', 'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'VERSIONS.md', 'server.mjs', '.gitignore',
  'docs', 'tests', 'scripts/build.mjs', 'scripts/publish.mjs', 'scripts/privacy-scan.mjs', 'scripts/fonts.py', 'scripts/art', 'scripts/cap-duel.js', 'scripts/measure-duel.mjs', 'scripts/preview-maps.mjs'];
const ALLOW_SHAPES = [/^scripts\/[a-z0-9-]+\.json$/, /^scripts\/qa-[a-z0-9-]+\.js$/];
const allowed = f => ALLOW.some(a => f === a || f.startsWith(a + '/')) || ALLOW_SHAPES.some(r => r.test(f));
/** Files whose public copy drops what only matters on this machine. */
const SHAPE = {
  // the archive command points at the private archive script, which is not exported
  'package.json': s => { const j = JSON.parse(s); delete j.scripts.archive; return JSON.stringify(j, null, 2) + '\n'; },
  // the version record without the private archive: no first paragraph about it, no last column, no archive sections
  'VERSIONS.md': s => {
    const L = s.replace(/\r\n/g, '\n').split('\n'), keep = [];
    let skip = false;
    for (const l of L) {
      if (/^## /.test(l)) skip = /작업별 묶음|보관 방법/.test(l);
      if (skip) continue;
      keep.push(l.startsWith('|') ? l.replace(/\|[^|]*\|\s*$/, '|') : l);
    }
    const t = keep.join('\n'), first = t.indexOf('\n\n'), table = t.indexOf('\n|');
    return (t.slice(0, first) + '\n\n이 파일은 무엇이 바뀌었는지와 당시 검증 결과를 버전마다 적은 기록입니다.\n' + t.slice(table)).replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
  },
};

const every = git(['ls-files', '--cached', '--others', '--exclude-standard']).split('\n').map(s => s.trim()).filter(Boolean);
const unlisted = every.filter(f => !DENY.some(d => d.test(f)) && !allowed(f));
if (unlisted.length) { console.log(`${unlisted.length} file(s) on neither list (scripts/publish.mjs ALLOW or DENY); nothing is exported:`); for (const f of unlisted) console.log('  ' + f); process.exit(1); }
const list = every.filter(f => !DENY.some(d => d.test(f)) && allowed(f)).sort();
for (const f of list) await stat(join(root, f));                                   // (a tracked file deleted from the work tree stops the run)
await mkdir(out, { recursive: true });
for (const e of await readdir(out)) if (e !== '.git') await rm(join(out, e), { recursive: true, force: true });
let bytes = 0;
for (const f of list) {
  const to = join(out, f); await mkdir(dirname(to), { recursive: true });
  if (SHAPE[f]) await writeFile(to, SHAPE[f](await readFile(join(root, f), 'utf8'))); else await copyFile(join(root, f), to);
  bytes += (await stat(to)).size;
}
await writeFile(join(out, '.nojekyll'), '');                                          // GitHub Pages serves the files as they are
console.log(`exported ${list.length} files, ${(bytes / 1048576).toFixed(1)} MB, to .public/`);

const hits = await scan(out);
if (hits.length) {
  console.log(`privacy scan: ${hits.length} hit(s), nothing is committed`);
  for (const h of hits) console.log(`  ${h.file}:${h.line}  ${h.what}`);
  process.exit(1);
}
console.log('privacy scan: nothing personal found');

if (opt('--site')) {
  const site = join(root, '.public-site'), version = JSON.parse(await readFile(join(out, 'package.json'), 'utf8')).version, dir = `v/${version}`;
  await mkdir(join(site, 'v'), { recursive: true });
  for (const e of await readdir(site)) if (e !== '.git' && e !== 'v') await rm(join(site, e), { recursive: true, force: true });
  await rm(join(site, dir), { recursive: true, force: true });
  for (const f of RUNTIME) await cp(join(out, f), join(site, dir, f), { recursive: true });
  for (const p of PAGES) {
    let html = await readFile(join(out, p), 'utf8');
    for (const f of RUNTIME) html = html.replaceAll(`href="${f}"`, `href="${dir}/${f}"`).replaceAll(`src="${f}"`, `src="${dir}/${f}"`);
    const page = PAGES.map(q => q.replace('.', '\\.')).join('|');                                 // (a link to another page stays at the top)
    if (new RegExp(`(?:src|href)="(?!data:|https?:|#|v/|(?:${page})(?:[?#][^"]*)?")[^"]+"`).test(html)) throw new Error(`${p} loads a file that is not in RUNTIME`);
    await writeFile(join(site, p), html);
  }
  const versions = (await readdir(join(site, 'v'))).filter(v => /^\d+\.\d+\.\d+$/.test(v)).sort((a, b) => a.split('.').map(Number).reduce((r, n, i) => r || n - +b.split('.')[i], 0));
  for (const old of versions.slice(0, -2)) await rm(join(site, 'v', old), { recursive: true, force: true });
  for (const f of ['.nojekyll', 'LICENSE', 'THIRD_PARTY_NOTICES.md', ...SITE_FILES]) await copyFile(join(out, f), join(site, f));
  const siteHits = await scan(site);
  if (siteHits.length) { console.log(`privacy scan of the site: ${siteHits.length} hit(s)`); for (const h of siteHits) console.log(`  ${h.file}:${h.line}  ${h.what}`); process.exit(1); }
  console.log(`site in .public-site/: pages at the top, the game in ${dir}/, kept: ${versions.slice(-2).join(', ')}; privacy scan: nothing personal found`);
}

const message = opt('--commit');
if (typeof message === 'string') {
  const id = execFileSync('gh', ['api', 'user', '--jq', '.id'], { encoding: 'utf8' }).trim(), login = execFileSync('gh', ['api', 'user', '--jq', '.login'], { encoding: 'utf8' }).trim();
  if (!/^\d+$/.test(id)) throw new Error('could not read the GitHub account id');
  const email = `${id}+${login}@users.noreply.github.com`;
  // (Codex) .public/ sits inside the private work tree: without its own .git, git would find the private repository above it
  if (!existsSync(join(out, '.git'))) git(['init', '-q', '-b', 'main'], out);
  const top = resolve(git(['rev-parse', '--show-toplevel'], out)).toLowerCase();
  if (top !== resolve(out).toLowerCase()) throw new Error('.public/ is not a repository of its own; nothing is committed');
  git(['config', 'user.name', login], out); git(['config', 'user.email', email], out);
  git(['add', '-A'], out);
  const env = { ...process.env, GIT_AUTHOR_NAME: login, GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: login, GIT_COMMITTER_EMAIL: email };
  execFileSync('git', ['commit', '-q', '-m', message], { cwd: out, env, stdio: 'inherit' });
  const who = new Set(git(['log', '--format=%ae%n%ce'], out).split('\n'));
  if ([...who].some(e => e !== email)) throw new Error('a commit in .public/ carries another address');
  const trailers = git(['log', '--format=%(trailers:key=Co-Authored-By,valueonly)'], out).split('\n').filter(Boolean);
  if (trailers.some(t => !/noreply@anthropic\.com>$/.test(t.trim()))) throw new Error('a co-author line carries another address');
  console.log(`committed in .public/ as ${login} <no-reply address>; every commit there carries only that address`);
}
