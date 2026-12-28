import test from 'node:test';
import assert from 'node:assert/strict';
import { createLog, sanitizeLog, LIMITS, buildPayload, consentPatch, consentState, newId, today, PAYLOAD_VERSION } from '../records-log.js';

const memory = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; };

test('a run goes on while its save clock goes on, and a new one begins when the clock starts again', () => {
  const s = memory(), L = createLog({ storage: s, key: 'k' });
  const a = L.begin('day', 0, { rules: 'normal' });
  L.room('atrium', 0); L.tick(30, 'atrium', 30); L.room('canopy', 31); L.pause(40);
  const b = createLog({ storage: s, key: 'k' }).begin('day', 40);                 // a reload, the same save
  assert.equal(b.id, a.id);
  assert.equal(b.sessions.length, 2);
  const c = createLog({ storage: s, key: 'k' }).begin('day', 0);                  // a restart: the clock is back at 0
  assert.notEqual(c.id, a.id);
  assert.equal(createLog({ storage: s, key: 'k' }).log.runs.length, 2);
});

test('the journeys keep their own runs, and a fresh start is a new run even at the same clock', () => {
  const L = createLog({ storage: memory() });
  const d = L.begin('day', 0); const n = L.begin('night', 0);
  assert.notEqual(d.id, n.id);
  assert.equal(L.begin('day', 5).id, d.id);
  assert.notEqual(L.begin('day', 5, {}, true).id, d.id);
});

test('rooms count entries and seconds; the first entry is an event, later ones are not', () => {
  const L = createLog({ storage: memory() }); L.begin('day', 0);
  L.room('atrium', 0); L.tick(12.4, 'atrium', 12); L.room('canopy', 13); L.room('atrium', 40); L.room('atrium', 70);
  const r = L.run;
  assert.deepEqual(r.rooms.atrium.map(Math.round), [3, 12]);
  assert.deepEqual(r.ev.filter(e => e[1] === 'room').map(e => e[2]), ['atrium', 'canopy']);
});

test('a duel attempt keeps its layer, parries, misses and the moves that landed', () => {
  const L = createLog({ storage: memory() }); L.begin('night', 300);
  L.duelStart(300); L.duelEvent('parry'); L.duelEvent('peel', 1); L.duelEvent('hit', 'm2'); L.duelEvent('whiff'); L.duelEvent('hit', 'zz');
  for (let i = 0; i < 31; i++) L.tick(1, 'atrium', 300); L.duelEnd(300, 'fall');   // (its seconds are the duel's own: the save's clock waits)
  L.duelStart(300); L.duelEvent('peel', 3); for (let i = 0; i < 30; i++) L.tick(1, 'atrium', 300); L.duelEnd(300, 'won');
  assert.deepEqual(L.run.duels.map(d => [d.layer, d.parries, d.whiffs, d.hits.m2, d.end, d.s]), [[1, 1, 1, 1, 'fall', 31], [3, 0, 0, 0, 'won', 30]]);
  L.mark('answer', 380, 'open'); L.mark('end', 381);
  assert.equal(L.run.answer, 'open'); assert.equal(L.run.ended, true);
});

test('nothing personal or positional can be written into it: only known types and short ids survive', () => {
  const dirty = { runs: [{ id: 'x', journey: 'day', ev: [[1, 'room', 'atrium'], [2, 'note', 'hello there'], [3, 'room', 'Some Name <a@b.c>']], rooms: { atrium: [1, 2], 'bad key!': [9, 9] }, name: 'someone', x: 120 }] };
  const clean = sanitizeLog(dirty), r = clean.runs[0];
  assert.deepEqual(r.ev, [[1, 'room', 'atrium'], [3, 'room', null]]);
  assert.deepEqual(Object.keys(r.rooms), ['atrium']);
  assert.equal('name' in r, false); assert.equal('x' in r, false);
});

test('the log stays inside its limits', () => {
  const s = memory(), L = createLog({ storage: s, key: 'k' });
  for (let i = 0; i < LIMITS.runs + 5; i++) { L.begin('day', 0, {}, true); for (let j = 0; j < 30; j++) L.room('r' + j, j); }
  assert.equal(L.log.runs.length, LIMITS.runs);
  L.begin('day', 0, {}, true); for (let j = 0; j < LIMITS.events + 50; j++) L.mark('lost', j, 'atrium');
  assert.equal(L.run.ev.length, LIMITS.events);
  assert.ok(s.m.get('k').length <= LIMITS.bytes);
});

test('blocked storage does not stop the game', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const L = createLog({ storage: broken });
  assert.doesNotThrow(() => { L.begin('day', 0); L.room('atrium', 0); L.tick(1, 'atrium', 1); L.mark('end', 2); L.flush(); });
  assert.equal(L.run.ended, true);
});

test('room seconds are written without float noise', () => {
  const s = memory(), L = createLog({ storage: s, key: 'k' }); L.begin('day', 0); L.room('atrium', 0);
  for (let i = 0; i < 10; i++) L.tick(0.1, 'atrium', i / 10);
  L.mark('fall', 1, 'atrium');                                                     // (an event writes before the 15 s)
  assert.equal(JSON.parse(s.getItem('k')).runs[0].rooms.atrium[1], 1);
});

test('the payload has no date, no position and nothing outside the log; the player number is the given one', () => {
  const L = createLog({ storage: memory(), now: () => Date.UTC(2026, 11, 22) }); L.begin('night', 0, { rules: 'gentle', share: 'abcd1234-ef' });
  L.room('atrium', 0); L.tick(20, 'atrium', 20); L.input('touch'); L.duelStart(20);
  for (let i = 0; i < 11; i++) L.tick(1, 'atrium', 20);                            // (the save's clock stands still through the duel)
  L.duelEvent('parry'); L.duelEvent('hit', 'm2'); L.duelEnd(20, 'fall');
  L.mark('answer', 40, 'open'); L.pause(41);
  const p = buildPayload(L.log, { player: 'abcd1234-ef', game: '3.5.0' });
  const text = JSON.stringify(p);
  assert.equal(p.player, 'abcd1234-ef'); assert.equal(p.game, '3.5.0');
  assert.ok(!text.includes('2026'), 'no date');
  assert.ok(!/"x"|"y"|"at"|"from"/.test(text), 'no position, no date field, no save clock start');
  const r = p.runs[0];
  assert.equal(r.input, 'touch'); assert.equal(r.answer, 'open'); assert.equal(r.rules, 'gentle');
  assert.deepEqual(r.duels[0], { s: 11, layer: 0, parries: 1, whiffs: 0, hits: [0, 1, 0], end: 'fall' });
  assert.deepEqual(r.sessions, [41]);
  assert.equal(buildPayload({ runs: [{ id: 'x', journey: 'day', share: 'abcd1234-ef', ev: [[1, 'room', '=HYPERLINK("a")']] }] }, { player: 'abcd1234-ef' }).runs[0].ev[0][2], null, 'a string that is not an id is dropped');
});

test('answering yes makes a player number once; no keeps it only as one to forget', () => {
  const y = consentPatch({}, 'yes');
  assert.equal(y.consent, 'yes'); assert.match(y.player, /^[a-z0-9-]{8,36}$/i);
  assert.equal(consentPatch(y, 'yes').player, y.player, 'yes again keeps the number');
  const n = consentPatch(y, 'no');
  assert.deepEqual(n, { consent: 'no', player: null, forget: [y.player], scope: PAYLOAD_VERSION });
  const y2 = consentPatch({ ...y, ...n }, 'yes');
  assert.notEqual(y2.player, y.player, 'a new yes is a new number'); assert.deepEqual(y2.forget, [y.player], 'the old one is still to be forgotten');
  const n2 = consentPatch({ ...y2 }, 'no');
  assert.deepEqual(n2.forget, [y.player, y2.player], 'yes, no, yes, no keeps both numbers to forget (Codex)');
  assert.deepEqual(consentPatch({ player: '=1+1' }, 'no').forget, []);
});

test('a run whose number or rules are not of the known shapes is not kept', () => {
  const l = sanitizeLog({ runs: [{ id: '=cmd()', journey: 'day' }, { id: 'ok-1', journey: 'day', rules: '=1+1' }] });
  assert.equal(l.runs.length, 1); assert.equal(l.runs[0].rules, 'normal');
});

test('the version is one: version.js, package.json and the title say the same', async () => {
  const { readFileSync } = await import('node:fs');
  const { VERSION } = await import('../version.js');
  const root = new URL('../', import.meta.url);
  assert.equal(JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version, VERSION);
  assert.ok(readFileSync(new URL('index.html', root), 'utf8').includes(`note version">v${VERSION}<`));
});

test('v3.8: the page knows the version folder it was loaded from, and which of two versions is newer', async () => {
  const { versionIn, newerThan } = await import('../version.js');
  assert.equal(versionIn('https://example.org/lumenfall/v/3.8.0/main.js'), '3.8.0');
  assert.equal(versionIn('<link rel="stylesheet" href="v/3.10.2/style.css">'), '3.10.2');
  for (const s of ['http://localhost:5173/main.js', 'ADVENTURE · v3.8.0<', '<script src="main.js">']) assert.equal(versionIn(s), null);
  assert.ok(newerThan('3.10.0', '3.9.9') && newerThan('4.0.0', '3.9.9') && !newerThan('3.8.0', '3.8.0') && !newerThan('3.7.9', '3.8.0'));
});

test('records forgotten by another page are not written back by an open game', () => {
  const s = memory(), game = createLog({ storage: s, key: 'k' }); game.begin('day', 0); game.room('atrium', 0);
  createLog({ storage: s, key: 'k' }).clear();                                        // the records page
  game.reload(); game.tick(20, 'atrium', 20); game.mark('fall', 20, 'atrium'); game.flush();
  assert.equal(JSON.parse(s.getItem('k')).runs.length, 0);
  game.begin('day', 20); game.flush();
  assert.equal(JSON.parse(s.getItem('k')).runs.length, 1, 'the next journey is logged again');
});

test('only runs played since the player agreed, under that number, are in the payload', () => {
  const L = createLog({ storage: memory() });
  L.begin('day', 0); L.tick(10, 'atrium', 10); L.pause(10);                        // before the answer
  L.begin('night', 0, { share: 'player-0001' }); L.tick(5, 'atrium', 5); L.pause(5);
  L.begin('far', 0, { share: 'player-0001' }); L.share(null); L.pause(3);           // turned off while playing
  const p = buildPayload(L.log, { player: 'player-0001' });
  assert.deepEqual(p.runs.map(r => r.journey), ['night']);
  assert.deepEqual(buildPayload(L.log, { player: null }).runs, [], 'no number, nothing');
  assert.deepEqual(buildPayload(L.log, { player: 'player-0002' }).runs, [], 'a new number does not take the old runs');
});

test('the answer counts only for the shape of what is sent it was given for', () => {
  assert.equal(consentState(null), null);
  assert.equal(consentState(consentPatch({}, 'yes')), 'yes');
  assert.equal(consentState({ ...consentPatch({}, 'yes'), scope: PAYLOAD_VERSION - 1 }), null, 'asked again when the payload grows');
  assert.equal(consentState(consentPatch({}, 'no')), 'no');
  assert.equal(consentState({ consent: 'yes' }), null, 'a yes without its number is no answer');
});

test('a browser that refuses storage, even to be asked for it, does not stop the log', () => {
  const blocked = { get localStorage() { throw new Error('SecurityError'); } };
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => blocked.localStorage });
  try {
    const L = createLog(); L.begin('day', 0); L.room('atrium', 0); L.tick(3, 'atrium', 3); L.flush(); L.clear();
    assert.equal(L.log.runs.length, 0);
  } finally { if (saved) Object.defineProperty(globalThis, 'localStorage', saved); else delete globalThis.localStorage; }
});

test('a number made without randomUUID carries no clock', () => {
  const c = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: { getRandomValues: a => { a.fill(7); return a; } } });
  try { assert.equal(newId(), '07070707-0707-0707-0707-070707070707'); } finally { Object.defineProperty(globalThis, 'crypto', c); }
});

test('an open page that missed the forgetting does not write the forgotten runs back', () => {
  const s = memory(), game = createLog({ storage: s, key: 'k' }); game.begin('day', 0); game.room('atrium', 0);
  createLog({ storage: s, key: 'k' }).clear();                                        // the records page; no storage event yet
  game.tick(20, 'atrium', 20); game.mark('fall', 20, 'atrium'); game.flush();
  assert.equal(JSON.parse(s.getItem('k')).runs.length, 0);
});

test('a write from another tab keeps the run in hand and its duel', () => {
  const s = memory(), a = createLog({ storage: s, key: 'k' }), b = createLog({ storage: s, key: 'k' });
  a.begin('night', 0); a.duelStart(0);
  b.begin('day', 0); b.pause(1);                                                      // the other tab writes
  a.reload(); a.duelEvent('parry'); a.duelEnd(0, 'won'); a.flush();
  const runs = JSON.parse(s.getItem('k')).runs;
  assert.deepEqual(runs.map(r => r.journey).sort(), ['day', 'night']);
  assert.equal(runs.find(r => r.journey === 'night').duels[0].parries, 1);
});

test('rooms never counted as entered are entered once; the rules can change during a run', () => {
  const L = createLog({ storage: memory() }); L.begin('night', 0, { rules: 'normal' });
  L.tick(7, 'garden', 7); L.rules('harsh');
  assert.deepEqual(L.run.rooms.garden, [1, 7]); assert.equal(L.run.rules, 'harsh');
  L.rules('=x'); assert.equal(L.run.rules, 'harsh');
});

test('a run is dated by the player\'s own clock, not by the one in London', () => {
  const early = new Date(2026, 11, 23, 0, 30).getTime(), late = new Date(2026, 0, 5, 23, 30).getTime();   // (local times: one of the two is another day in UTC, east or west of it)
  assert.equal(today(early), '2026-12-23'); assert.equal(today(late), '2026-01-05');
  const L = createLog({ storage: memory(), now: () => early }); assert.equal(L.begin('day', 0, {}).at, '2026-12-23');
});
