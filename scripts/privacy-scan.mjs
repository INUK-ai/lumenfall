// Look through a folder for anything personal before it is published. Exit code 1 on any hit.
//   node scripts/privacy-scan.mjs <folder> [--terms <file>]      scan
//   node scripts/privacy-scan.mjs --selftest                     plant a few things in a scratch folder and check they are found
// This file is published, so the private words themselves are never written in it. They are read on the machine
// that runs it: the account's user name, home folder and host name, git's user.email, the names of the rclone
// remotes, and the lines of a local list (default `.publish-private.txt` at the repo root; it is never exported).
// Every file is read as raw bytes, so the metadata of sound and image files is looked through as well.
import { readdir, readFile, mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { userInfo, homedir, hostname, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), repo = resolve(here, '..');
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The words that must not leave this machine, gathered on it. */
export function privateTerms(termsFile = join(repo, '.publish-private.txt')) {
  const t = new Set();
  const add = (s, why) => { s = (s || '').trim(); if (s.length >= 3) t.add(JSON.stringify([s, why])); };
  add(userInfo().username, 'the local user name'); add(homedir(), 'the home folder'); add(homedir().replaceAll('\\', '/'), 'the home folder');
  add(hostname(), 'the host name');
  for (const scope of [['config', '--global', 'user.email'], ['config', 'user.email']]) add(run('git', ['-C', repo, ...scope]), 'the git e-mail');
  for (const r of run('rclone', ['listremotes']).split(/\r?\n/)) if (r) add(r, 'an rclone remote');
  if (existsSync(termsFile)) for (const line of readFileSync(termsFile, 'utf8').split(/\r?\n/)) if (line.trim() && !line.startsWith('#')) add(line, 'the local list');
  return [...t].map(j => JSON.parse(j));
}
/** Shapes that are personal or secret wherever they appear. */
const SHAPES = [
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, 'an e-mail address'],
  [/[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s'"]+/gi, 'a Windows user folder'], [/\/(?:c|d)\/Users\/[^/\s'"]+/gi, 'a Windows user folder'],
  [/\/home\/[a-z][^/\s'"]*/g, 'a Linux home folder'], [/\/Users\/[A-Za-z][^/\s'"]*/g, 'a macOS home folder'],
  [/AppData[\\/]/gi, 'an application data folder'], [/\.agents[\\/]skills|\.claude[\\/]/gi, 'a local tool folder'],
  [/orca_session_id|structworker_|chat-scratch|ORCA_SESSION/gi, 'a tool session id'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/g, 'a GitHub token'], [/AIza[0-9A-Za-z_-]{35}/g, 'a Google key'], [/-----BEGIN [A-Z ]*PRIVATE KEY/g, 'a private key'],
  [/client_secret|refresh_token|access_token"?\s*[:=]/gi, 'a credential field'],
];
/** Addresses that are meant to be seen. */
// (the last one: the maker of the font Galmuri, in the copyright line its licence asks to be kept; allowed by the owner, 2026-12-28)
const ALLOWED = [/^noreply@anthropic\.com$/i, /^\d+\+[A-Za-z0-9-]+@users\.noreply\.github\.com$/i, /@example\.(com|org)$/i, /^quiple@quiple\.dev$/i];

async function files(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await files(p, base)); else if (e.isFile()) out.push(p);
  }
  return out;
}
/** Every hit in the folder: [{file, line, what, text}]. */
export async function scan(dir, terms = privateTerms()) {
  const hits = [], root = resolve(dir), rel = p => p.slice(root.length + 1).replaceAll('\\', '/');
  const words = terms.map(([s, why]) => [new RegExp(escape(s), 'gi'), why]);
  for (const f of await files(root)) {
    // (Codex) a file's or a folder's name can carry a private word too
    for (const [re, what] of [...words, ...SHAPES.filter(([, w]) => /folder|session|token|key/i.test(w))]) { re.lastIndex = 0; if (re.test(rel(f))) { const key = `${rel(f)}:0:${what}`; if (!hits.some(h => h.key === key)) hits.push({ key, file: rel(f), line: 0, what: what + ' (in the name)', text: '' }); } }
    const buf = await readFile(f), texts = [buf.toString('utf8'), buf.toString('latin1'), buf.toString('utf16le')];
    const self = rel(f) === 'scripts/privacy-scan.mjs';                    // its own shapes are written in it; its words are still looked for
    for (const [re, what] of self ? words : [...words, ...SHAPES]) for (const text of texts) {
      re.lastIndex = 0; let m;
      while ((m = re.exec(text))) {
        if (what === 'an e-mail address' && (ALLOWED.some(a => a.test(m[0])) || /\.(png|js|css|json|woff2?|m4a|svg)$/i.test(m[0]))) continue;
        const line = text.slice(0, m.index).split('\n').length;
        const key = `${rel(f)}:${line}:${what}`;
        if (!hits.some(h => h.key === key)) hits.push({ key, file: rel(f), line, what, text: m[0].length > 60 ? m[0].slice(0, 60) + '…' : m[0] });
      }
    }
  }
  return hits;
}
const show = h => `  ${h.file}:${h.line}  ${h.what}`;     // (the matched text is not printed: it may be the private word itself)

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  if (a[0] === '--selftest') {
    // (the planted strings are put together here, so that this published file does not itself read as a hit)
    const d = await mkdtemp(join(tmpdir(), 'scan-')), me = userInfo().username, at = '@', users = ['C:', 'Users'].join('/');
    await mkdir(join(d, 'sub')); await writeFile(join(d, 'ok.js'), `// fine: noreply${at}anthropic.com, 123+someone${at}users.noreply.github.com, url('fonts/a.woff2')\n`);
    await writeFile(join(d, 'sub', 'path.js'), `const p='${users}/${me}/x';\n`); await writeFile(join(d, 'mail.md'), `write to someone.else${at}mail-provider.example.net\n`);
    await writeFile(join(d, 'tag.bin'), Buffer.concat([Buffer.from([0, 1, 2]), Buffer.from(`artist=${me}`, 'latin1')]));
    const hits = await scan(d); await rm(d, { recursive: true, force: true });
    const want = ['sub/path.js', 'mail.md', 'tag.bin'], got = new Set(hits.map(h => h.file));
    const ok = want.every(f => got.has(f)) && !got.has('ok.js');
    console.log(ok ? `selftest passed: ${hits.length} planted hits found, the allowed addresses passed` : `selftest FAILED: ${[...got].join(', ')}`);
    process.exit(ok ? 0 : 1);
  }
  const dir = a[0], ti = a.indexOf('--terms');
  if (!dir) { console.error('usage: node scripts/privacy-scan.mjs <folder> [--terms <file>]'); process.exit(2); }
  const hits = await scan(dir, privateTerms(ti >= 0 ? a[ti + 1] : undefined));
  if (hits.length) { console.log(`${hits.length} hit(s): nothing may be published until each is gone`); for (const h of hits) console.log(show(h)); process.exit(1); }
  console.log(`no personal information found in ${dir}`);
}
