// LUMENFALL play log (v3.5, docs/decisions/0017): what happened in each run, kept in this browser for the records
// page. Nothing here leaves the device; sending (only after the player agreed) reads from this log elsewhere.
// A run follows a journey's save: it goes on while the save's play clock goes on, and a new one begins when that clock
// starts again from the beginning (a new journey, a restart). Times are seconds of play, rounded; no position is kept.

export const LOG_VERSION = 1;
export const LIMITS = Object.freeze({ runs: 12, events: 400, duels: 40, sessions: 60, bytes: 96 * 1024 });
const JOURNEYS = new Set(['day', 'night', 'far']);
const TYPES = new Set(['room', 'get', 'lamp', 'court', 'fall', 'lost', 'map', 'meet', 'answer', 'end', 'trial']);
const ID = /^[a-z0-9-]{1,24}$/;
const NUMBER = /^[a-z0-9-]{8,36}$/i;                                     // a random number: a run's, a player's
const RULES = new Set(['normal', 'gentle', 'harsh']);
const ENDS = ['won', 'fall', 'out', 'left'];
const r1 = t => Math.max(0, Math.round(Number(t) || 0));
const tenth = t => Math.max(0, Math.round((Number(t) || 0) * 10) / 10);
const number = v => typeof v === 'string' && NUMBER.test(v) ? v : null;

/** A random number, and nothing else: no clock in it (Codex: the fallback once carried the moment it was made). */
export function newId() {
  try { if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID(); } catch { /* below */ }
  const b = new Uint8Array(16);
  try { globalThis.crypto.getRandomValues(b); } catch { for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}
/** The day by the player's own clock. (toISOString() is the day in London: before nine in the morning in Seoul that is yesterday.) */
export const today = (now = Date.now()) => { const d = new Date(now), two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
export const emptyLog = () => ({ v: LOG_VERSION, runs: [] });

/** A log read from storage, or anything else, made safe: unknown fields go, sizes are bounded. */
export function sanitizeLog(raw) {
  const out = emptyLog();
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.runs)) return out;
  for (const r of raw.runs.slice(-LIMITS.runs)) {
    if (!r || typeof r !== 'object' || !JOURNEYS.has(r.journey) || typeof r.id !== 'string' || !/^[a-z0-9-]{1,36}$/i.test(r.id)) continue;
    const run = {
      id: r.id, journey: r.journey, rules: RULES.has(r.rules) ? r.rules : 'normal',
      lang: r.lang === 'en' ? 'en' : 'ko', at: typeof r.at === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.at) ? r.at : '',
      from: r1(r.from), t: r1(r.t), ended: r.ended === true, answer: r.answer === 'open' || r.answer === 'answer' ? r.answer : null,
      touch: r.touch === true, keys: r.keys === true, remapped: r.remapped === true, share: number(r.share),
      sessions: Array.isArray(r.sessions) ? r.sessions.slice(-LIMITS.sessions).filter(s => Array.isArray(s)).map(([a, b]) => [r1(a), r1(b)]) : [],
      rooms: {}, maps: {},
      ev: Array.isArray(r.ev) ? r.ev.slice(0, LIMITS.events).filter(e => Array.isArray(e) && TYPES.has(e[1])).map(e => [r1(e[0]), e[1], ...e.slice(2, 4).map(v => typeof v === 'number' ? r1(v) : typeof v === 'string' && ID.test(v) ? v : null)]) : [],
      duels: Array.isArray(r.duels) ? r.duels.slice(0, LIMITS.duels).filter(d => d && typeof d === 'object').map(d => ({
        t0: r1(d.t0), s: r1(d.s), layer: Math.min(3, r1(d.layer)), parries: r1(d.parries), whiffs: r1(d.whiffs),
        hits: { m1: r1(d.hits?.m1), m2: r1(d.hits?.m2), m3: r1(d.hits?.m3) }, end: ENDS.includes(d.end) ? d.end : null,
      })) : [],
    };
    for (const [k, v] of Object.entries(r.rooms || {})) if (ID.test(k) && Array.isArray(v)) run.rooms[k] = [r1(v[0]), r1(v[1])];
    for (const [k, v] of Object.entries(r.maps || {})) if (ID.test(k)) run.maps[k] = r1(v);
    out.runs.push(run);
  }
  return out;
}

/** Keep the log under its byte budget by dropping the oldest runs, then the oldest events of the oldest run left. */
function fit(log) {
  const size = () => JSON.stringify(log).length;
  while (log.runs.length > 1 && size() > LIMITS.bytes) log.runs.shift();
  while (size() > LIMITS.bytes && log.runs[0]?.ev.length) log.runs[0].ev.splice(0, 50);
  return log;
}

/**
 * The log of this browser. `storage` is localStorage (or a stand-in in tests); `key` keeps the QA runs apart.
 * Every method is safe to call when storage is blocked, even when merely asking for it throws: the log then lives for
 * the page only. Forgetting (`clear`) raises a count kept beside the log, and a page that finds the count raised since
 * it last read takes the stored log instead of writing its own back (Codex: an open game wrote forgotten runs back).
 */
export function createLog({ key = 'lumenfall.log.v1', storage, now = () => Date.now() } = {}) {
  let store = null;
  try { store = storage === undefined ? globalThis.localStorage : storage; } catch { store = null; }
  const GEN = key + '.gen';
  const readGen = () => { try { return Number(store?.getItem(GEN)) || 0; } catch { return 0; } };
  const readLog = () => { try { return sanitizeLog(JSON.parse(store?.getItem(key) || 'null')); } catch { return emptyLog(); } };
  let log = readLog(), gen = readGen(), dirty = false, sinceWrite = 0, run = null, duel = null;
  const latest = journey => { for (let i = log.runs.length - 1; i >= 0; i--) if (log.runs[i].journey === journey) return log.runs[i]; return null; };
  /** Forgotten elsewhere: take what is stored, and let the run in hand go (the next journey begins a new one). */
  const adopt = () => { log = readLog(); gen = readGen(); run = null; duel = null; dirty = false; };
  const write = () => {
    dirty = false; sinceWrite = 0;
    if (readGen() !== gen) { adopt(); return; }
    if (run) { for (const v of Object.values(run.rooms)) v[1] = tenth(v[1]); for (const d of run.duels) d.s = tenth(d.s); }   // (seconds summed frame by frame keep float noise)
    try { store?.setItem(key, JSON.stringify(fit(log))); } catch { /* the page keeps it */ }
  };
  const touched = () => { dirty = true; };
  const push = (t, type, a = null, b = null) => {
    if (!run || run.ev.length >= LIMITS.events) return;
    const e = [r1(t), type]; if (a !== null) e.push(a); if (b !== null) e.push(b); run.ev.push(e); write();
  };
  return {
    get log() { return log; },
    get run() { return run; },
    /** A journey is being played from `t` seconds of its save: go on with its run, or begin one. `ctx.share` is the
     *  player number when the player has agreed to add their record (the run is then one that may be sent), else null. */
    begin(journey, t, ctx = {}, fresh = false) {
      if (!JOURNEYS.has(journey)) return null;
      if (duel) this.duelEnd(t, 'left');
      if (readGen() !== gen) adopt();
      const last = latest(journey);
      if (!fresh && last && r1(t) >= last.t - 2) run = last;
      else {
        run = { id: newId(), journey, rules: 'normal', lang: 'ko', at: today(now()), from: r1(t), t: r1(t), ended: false, answer: null,
          touch: false, keys: false, remapped: false, share: null, sessions: [], rooms: {}, maps: {}, ev: [], duels: [] };
        log.runs.push(run); if (log.runs.length > LIMITS.runs) log.runs.splice(0, log.runs.length - LIMITS.runs);
      }
      Object.assign(run, { rules: RULES.has(ctx.rules) ? ctx.rules : run.rules, lang: ctx.lang === 'en' ? 'en' : 'ko',
        remapped: !!ctx.remapped || run.remapped, share: number(ctx.share) });
      run.sessions.push([r1(t), r1(t)]); if (run.sessions.length > LIMITS.sessions) run.sessions.shift();
      write(); return run;
    },
    /** The run in hand is over (left to the title): its time stays, nothing more is added until `begin`. */
    pause(t) { if (!run) return; if (duel) this.duelEnd(t, 'left'); this.tick(0, null, t); write(); run = null; },
    /** Every frame of play: the clock, the seconds spent in the room, the seconds of a duel (whose clock may be stopped:
     *  the save's clock waits through the night's finale). Written now and then, not every frame. */
    tick(dt, room, t) {
      if (!run) return;
      run.t = Math.max(run.t, r1(t)); const s = run.sessions[run.sessions.length - 1]; if (s) s[1] = Math.max(s[1], r1(t));
      if (room && ID.test(room)) { const v = run.rooms[room] || (run.rooms[room] = [1, 0]); v[1] += dt; }   // (a room never counted as entered is entered once)
      if (duel) duel.s += dt;
      sinceWrite += dt; if (sinceWrite >= 15) write();
      else touched();
    },
    room(id, t) {
      if (!run || !ID.test(id)) return;
      const v = run.rooms[id] || (run.rooms[id] = [0, 0]); v[0]++;
      if (v[0] === 1) push(t, 'room', id); else touched();
    },
    /** One of: get (an ability or a seal: its id), lamp (how many are lit), court (a far lighthouse lit: its court),
     *  fall (the room), lost (the room: 90 s with nothing found), trial (drop-1, drop-2, act-1, act-2: the wind's), meet (1 when he was parried), answer, end. */
    mark(type, t, a = null) {
      if (!run || !TYPES.has(type) || type === 'room' || type === 'map') return;
      if (type === 'answer') run.answer = a === 'open' ? 'open' : 'answer';
      if (type === 'end') { if (run.ended) return; run.ended = true; }       // (an ending shown again later is not a second one)
      push(t, type, typeof a === 'number' ? a : typeof a === 'string' && ID.test(a) ? a : null);
    },
    map(room) { if (!run || !ID.test(room)) return; run.maps[room] = (run.maps[room] || 0) + 1; touched(); },
    input(kind) { if (!run) return; if (kind === 'touch' && !run.touch) { run.touch = true; touched(); } if (kind === 'keys' && !run.keys) { run.keys = true; touched(); } },
    remapped(on) { if (run && on && !run.remapped) { run.remapped = true; touched(); } },
    /** The difficulty changed during the run (gentle or harsh turned on or off from the rest panel). */
    rules(r) { if (run && RULES.has(r) && run.rules !== r) { run.rules = r; write(); } },
    /** The player answered while a run is in hand: from now on it is sent under this number, or not at all (null). */
    share(player) { if (run) { run.share = number(player); write(); } },
    duelStart(t) { if (!run || run.duels.length >= LIMITS.duels) return; if (duel) this.duelEnd(t, 'left'); duel = { t0: r1(t), s: 0, layer: 0, parries: 0, whiffs: 0, hits: { m1: 0, m2: 0, m3: 0 }, end: null }; run.duels.push(duel); write(); },
    /** What the duel said this frame: parry, peel (with its layer), hit or block (with the move that landed), whiff. */
    duelEvent(type, data) {
      if (!duel) return;
      if (type === 'parry') duel.parries++;
      else if (type === 'peel') duel.layer = Math.max(duel.layer, Math.min(3, r1(data)));
      else if ((type === 'hit' || type === 'block') && /^m[123]$/.test(data)) duel.hits[data]++;
      else if (type === 'whiff') duel.whiffs++;
      touched();
    },
    duelEnd(t, end) { if (!duel) return; duel.end = ENDS.includes(end) ? end : 'left'; duel = null; write(); },
    /** Before the page goes (or is hidden): write what is not written yet. */
    flush() { if (dirty) write(); },
    /** Another page wrote the log. If it forgot this browser's records, take that; else take its runs and keep the one
     *  in hand as this page has it (so a duel being fought keeps its place). */
    reload() {
      if (readGen() !== gen) { adopt(); return; }
      const stored = readLog();
      if (run) { const i = stored.runs.findIndex(r => r.id === run.id); if (i >= 0) stored.runs[i] = run; else stored.runs.push(run); }
      log = stored;
    },
    /** Forget every run of this browser (the records page offers it). */
    clear() {
      gen = readGen() + 1; try { store?.setItem(GEN, String(gen)); } catch { /* the page forgets it */ }
      log = emptyLog(); run = null; duel = null; write();
    },
  };
}

/**
 * What is sent when the player has agreed (docs/decisions/0022, 0023), built from this browser's log: only the runs
 * played since they agreed under this number, no date, no position, no name. The records page shows this exact object.
 */
export const PAYLOAD_VERSION = 1;
export function buildPayload(log, { player = null, game = '' } = {}) {
  const safe = sanitizeLog(log), p = number(player);
  return {
    v: PAYLOAD_VERSION, game: String(game).slice(0, 12), player: p,
    runs: p ? safe.runs.filter(r => r.share === p).map(r => ({
      id: r.id, journey: r.journey, rules: r.rules, lang: r.lang, t: r.t, ended: r.ended, answer: r.answer,
      input: r.touch && r.keys ? 'both' : r.touch ? 'touch' : r.keys ? 'keys' : null, remapped: r.remapped,
      sessions: r.sessions.map(([a, b]) => Math.max(0, b - a)), rooms: r.rooms, maps: r.maps,
      ev: r.ev, duels: r.duels.map(d => ({ s: d.s, layer: d.layer, parries: d.parries, whiffs: d.whiffs, hits: [d.hits.m1, d.hits.m2, d.hits.m3], end: d.end })),
    })) : [],
  };
}

/**
 * The settings to keep when the player answers the question of adding their record. Yes keeps (or makes) a random
 * player number; no drops it but keeps it among the numbers to forget, so their records can be asked to be deleted
 * (Codex: a number is let go only when its deletion has been received; yes, no, yes, no keeps both). `scope` is the
 * shape of what is sent that the answer was given for: when it grows, one who said yes is asked again (the design bot).
 */
export function consentPatch(settings, answer) {
  const s = settings && typeof settings === 'object' ? settings : {};
  const forget = [...new Set((Array.isArray(s.forget) ? s.forget : [s.forget]).map(number).filter(Boolean))];
  if (answer === 'yes') return { consent: 'yes', player: number(s.player) || newId(), forget, scope: PAYLOAD_VERSION };
  const old = number(s.player);
  return { consent: 'no', player: null, forget: (old && !forget.includes(old) ? [...forget, old] : forget).slice(-8), scope: PAYLOAD_VERSION };
}
/** 'yes', 'no', or null (not asked yet, or asked for a smaller shape of what is sent). */
export function consentState(settings) {
  const s = settings && typeof settings === 'object' ? settings : {};
  if (s.consent === 'no') return 'no';
  if (s.consent === 'yes' && s.scope === PAYLOAD_VERSION && number(s.player)) return 'yes';
  return null;
}
