// LUMENFALL records page (v3.5, docs/decisions/0017): this browser's journeys, read from the log the game keeps
// (records-log.js), and what would be sent when the player agrees. Nothing on this page leaves the device.
import { sanitizeLog, buildPayload, consentPatch, consentState, createLog } from './records-log.js';
import { WORLD, FAR_COURTS, LAMP_TOTAL, MEETING } from './world.js';
import { CHOICE } from './story.js';
import { VERSION } from './version.js';
import { layMarks } from './sheet-art.js';

layMarks();

const testMode = new URLSearchParams(location.search).has('test');
const LOG_KEY = testMode ? 'lumenfall.qa.log.v1' : 'lumenfall.log.v1';
const SETTINGS_KEY = testMode ? 'lumenfall.qa.settings.v1' : 'lumenfall.settings.v1';
const SENDING = false;                                   // (v3.5.2 opens sending, with everyone's records)
const $ = id => document.getElementById(id);
const JOURNEY = { day: '고향 뜰', night: '깊은 밤', far: '먼 정원' };
const ENDS = { won: '이김', fall: '쓰러짐', out: '등불이 꺼짐', left: '그만둠' };
const roomName = id => WORLD[id]?.name || id;
const clock = s => {
  s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = n => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(x)}` : `${m}:${p(x)}`;
};
const rulesName = r => r.rules === 'gentle' ? (r.journey === 'far' ? '부드러운 길' : '부드러운 밤') : r.rules === 'harsh' ? '거센 밤' : '';

/** An element, its attributes and its children (text is always text, never markup). */
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) k === 'class' ? e.className = v : e.setAttribute(k, v === true ? '' : v);
  for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
const blocks = (n, cls = '', off = 0) => h('span', { class: 'blocks', 'aria-hidden': 'true' },
  Array.from({ length: n }, () => h('i', { class: cls || null })), Array.from({ length: off }, () => h('i', { class: 'off' })));

const readJSON = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const readLog = () => sanitizeLog(readJSON(LOG_KEY));
let settingsMem = null;                                  // (Codex: when the browser keeps nothing, the answer lives for this page)
const readSettings = () => { if (settingsMem) return settingsMem; const s = readJSON(SETTINGS_KEY); return s && typeof s === 'object' ? s : {}; };

/** He is not named, and the duel and the answer are not shown, until this browser has met him (the design bot). */
const metIn = log => log.runs.some(r => r.duels.length > 0 || r.ev.some(e => e[1] === 'meet'));

function milestones(run, met) {
  const at = p => { const e = run.ev.find(p); return e ? e[0] : null; };
  const got = id => at(e => e[1] === 'get' && e[2] === id), lamp = n => at(e => e[1] === 'lamp' && e[2] >= n), end = at(e => e[1] === 'end');
  if (run.journey === 'day') return [['바람의 걸음', got('dash')], ['새벽의 날개', got('double')], ...(got('stomp') === null ? [] : [['울림 내려찍기', got('stomp')]]), ...(got('glide') === null ? [] : [['잎새 활공', got('glide')]]), ...(got('lantern') === null ? [] : [['머무는 등불', got('lantern')]]), ...(got('ember') === null ? [] : [['남는 불씨', got('ember')]]), ['잎의 인장', got('leaf')], ['물결의 인장', got('tide')], ['정원의 끝', end]];
  if (run.journey === 'night') {
    const won = run.duels.find(d => d.end === 'won');
    return [['첫 등불', lamp(1)], [`등불 ${MEETING.after}`, lamp(MEETING.after)],
      ...(met ? [['이안', at(e => e[1] === 'meet')], ['장미창 아래', won ? won.t0 : null], ['답', at(e => e[1] === 'answer')]] : []),
      [`등불 ${LAMP_TOTAL}`, lamp(LAMP_TOTAL)], ['밤의 끝', end]].sort((a, b) => (a[1] ?? Infinity) - (b[1] ?? Infinity));
  }
  // the far road: its first lamp, then each court's lighthouse in the order they were lit (Gemini: once two 'first' lamps)
  const court = id => at(e => e[1] === 'court' && e[2] === id);
  return [['첫 등불', lamp(1)], ...FAR_COURTS.map(id => [WORLD[id].name, court(id)]).sort((a, b) => (a[1] ?? Infinity) - (b[1] ?? Infinity)), ['귀향', end]];
}

function runView(run, met) {
  const falls = run.ev.filter(e => e[1] === 'fall'), lost = run.ev.filter(e => e[1] === 'lost');
  const maps = Object.values(run.maps).reduce((a, b) => a + b, 0);
  const played = run.t - run.from;
  const stat = (b, s) => h('div', { class: 'stat' }, h('b', {}, b), h('span', {}, s));
  const out = [h('div', { class: 'stats' },
    stat(clock(played), run.from ? `놀이 시간 (기록은 ${clock(run.from)}부터)` : '놀이 시간'),
    stat(run.sessions.length, '접속'), stat(falls.length, '쓰러짐'), stat(maps, '지도 열기'),
    stat(run.ended ? '끝까지' : '가는 중', JOURNEY[run.journey] + (rulesName(run) ? ' · ' + rulesName(run) : '')))];
  // the milestones: reached ones lit, with the clock of the save when they were reached
  const line = milestones(run, met);
  out.push(h('h3', {}, '걸어온 길'), h('ol', { class: 'line' }, line.map(([name, t]) =>
    h('li', { class: t !== null ? 'on' : null }, name, h('small', {}, t !== null ? clock(t) : '아직')))));
  // the rooms, in the order they were first entered
  const order = [...run.ev.filter(e => e[1] === 'room').map(e => e[2]), ...Object.keys(run.rooms)].filter((v, i, a) => v && a.indexOf(v) === i && run.rooms[v]);
  if (order.length) {
    const most = Math.max(1, ...order.map(id => run.rooms[id][1]));
    out.push(h('h3', {}, '머문 곳'), h('div', { class: 'rows' }, order.map(id => {
      const [n, s] = run.rooms[id], f = falls.filter(e => e[2] === id).length, l = lost.filter(e => e[2] === id).length, m = run.maps[id] || 0, w = id === 'windnest' ? run.ev.filter(e => e[1] === 'trial' && String(e[2]).startsWith('drop')).length : 0;
      return h('div', { class: 'row' }, h('span', { class: 'name' }, roomName(id), h('span', { class: 'tags' },
        f ? h('span', { class: 'tag warn' }, `쓰러짐 ${f}`) : null, l ? h('span', { class: 'tag warn' }, '한참 헤맴') : null, m ? h('span', { class: 'tag' }, `지도 ${m}`) : null, w ? h('span', { class: 'tag' }, `시련에서 땅을 디딤 ${w}`) : null)),
      h('span', { class: 'bar' }, s > 0 ? blocks(Math.max(1, Math.round(s / most * 40))) : null),
      h('span', { class: 'num' }, `${n}번 · ${clock(s)}`));
    })));
  }
  if (met && run.duels.length) {
    out.push(h('h3', {}, '이안과의 대결'), h('div', { class: 'table-wrap' }, h('table', { class: 'duels' },
      h('thead', {}, h('tr', {}, ['시도', '벗긴 겹', '걸린 시간', '받아침', '맞음', '헛칼', '끝'].map(t => h('th', {}, t)))),
      h('tbody', {}, run.duels.filter(d => d.end).map((d, i) => h('tr', {},
        h('td', {}, i + 1), h('td', {}, blocks(d.layer, 'ian', 3 - d.layer), ` ${d.layer} / 3`), h('td', {}, clock(d.s)),
        h('td', {}, d.parries), h('td', {}, d.hits.m1 + d.hits.m2 + d.hits.m3), h('td', {}, d.whiffs), h('td', {}, ENDS[d.end] || ''))))) ));
  }
  if (met && run.answer && CHOICE[run.answer]) out.push(h('h3', {}, '고른 답'), h('p', { class: 'answer' }, h('b', {}, CHOICE[run.answer].label), ' — ', CHOICE[run.answer].cost));
  return out;
}

let chosen = null;
function renderMine() {
  const log = readLog(), body = $('mine-body'), met = metIn(log);
  body.replaceChildren();
  if (!log.runs.length) {
    body.append(h('p', { class: 'quiet' }, '아직 남은 기록이 없습니다. 정원에 들어가면 여기에 쌓입니다. (v3.5 전에 한 여정은 남아 있지 않습니다.)'));
    return;
  }
  const runs = [...log.runs].reverse();
  if (!runs.some(r => r.id === chosen)) chosen = runs[0].id;
  body.append(h('div', { class: 'runs', role: 'group', 'aria-label': '판 고르기' }, runs.map(r => {
    const b = h('button', { type: 'button', 'aria-pressed': String(r.id === chosen) }, `${JOURNEY[r.journey]} · ${r.at || '날짜 없음'} · ${clock(r.t - r.from)}`);
    b.onclick = () => { chosen = r.id; renderMine(); body.querySelector('[aria-pressed=true]')?.focus(); };
    return b;
  })), ...runView(runs.find(r => r.id === chosen), met));
}

function renderSent() {
  const s = readSettings(), c = consentState(s), log = readLog();
  $('consent-state').textContent = c === 'yes' ? '켜져 있습니다' : c === 'no' ? '꺼져 있습니다' : '아직 고르지 않았습니다';
  for (const b of document.querySelectorAll('[data-consent]')) { b.classList.toggle('on', b.dataset.consent === c); b.setAttribute('aria-pressed', String(b.dataset.consent === c)); }
  $('sending-note').hidden = SENDING;
  $('storage-note').hidden = !settingsMem;
  if (metIn(log)) { $('sent-duel').textContent = '이안과의 대결 시도(닿은 겹, 걸린 초, 받아친 수, 맞은 수, 헛칼)'; $('sent-answer').textContent = '고른 답'; }
  const p = buildPayload(log, { player: c === 'yes' ? s.player : null, game: VERSION });
  $('payload').textContent = (c !== 'yes' ? '// 켜면 player 자리에 무작위 번호가 들어가고, 켠 뒤에 한 판부터 runs에 들어갑니다.\n' : !p.runs.length ? '// 켠 뒤에 한 판부터 runs에 들어갑니다.\n' : '') + JSON.stringify(p, null, 1);
}

function render() { renderMine(); renderSent(); }

for (const b of document.querySelectorAll('[data-consent]')) b.onclick = () => {
  const now = readSettings(), next = { ...now, ...consentPatch(now, b.dataset.consent) };
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); if (readJSON(SETTINGS_KEY)?.consent !== next.consent) throw 0; settingsMem = null; } catch { settingsMem = next; }
  renderSent();
};
let clearArmed = 0, clearTimer = 0;
$('clear').onclick = () => {
  clearTimeout(clearTimer);
  if (Date.now() - clearArmed > 4000) {
    clearArmed = Date.now(); $('clear-note').textContent = '한 번 더 누르면 지워집니다.';
    clearTimer = setTimeout(() => { $('clear-note').textContent = ''; }, 4000);                  // (Gemini: the warning goes with its window)
    return;
  }
  clearArmed = 0; createLog({ key: LOG_KEY }).clear(); chosen = null; $('clear-note').textContent = '지웠습니다.'; render();
};
if (testMode) for (const a of document.querySelectorAll('a[href="index.html"]')) a.href = 'index.html?test=1';
if (location.hash === '#sent') $('payload-box').open = true;
window.addEventListener('storage', e => { if (e.key === SETTINGS_KEY) settingsMem = null; if (e.key === LOG_KEY || e.key === SETTINGS_KEY || e.key === LOG_KEY + '.gen') render(); });
render();
if (testMode) globalThis.__records = { render, get chosen() { return chosen; }, LOG_KEY, SETTINGS_KEY };
