// LUMENFALL key settings (v3.2): which keyboard keys do what. Kept in this browser for all three journeys.
// Keys are KeyboardEvent.code, never .key: with the Korean IME on, .key for J arrives as 'ㅓ' (the design bot).
// The rules are the design bot's: ten actions, three keys each ('키 1 · 2 · 3': the old default, left-hand and
// right-hand layouts all fit), ESC fixed as the way out of any layout, a key taken from another action unless that
// leaves it with none (then the two trade), and the hints show the key last pressed for an action.

/** The actions a player can give keys to, in the order of the panel; `name` is the game's own verb. */
export const ACTIONS=Object.freeze([
  {id:'left',name:'왼쪽으로 걷기'},
  {id:'right',name:'오른쪽으로 걷기'},
  {id:'down',name:'아래로 내려가기'},
  {id:'jump',name:'점프'},
  {id:'attack',name:'공격'},
  {id:'dash',name:'대시'},
  {id:'interact',name:'살펴보기 · 다음'},
  {id:'map',name:'지도'},
  {id:'journal',name:'기록서'},
  {id:'pause',name:'잠시 쉬기'},
]);
export const SLOTS=3;
const IDS=ACTIONS.map(a=>a.id);
/** What the game shipped with (v3.1): the default, the left-hand (A D Z X C E) and the right-hand (← → K J L Enter) layouts. */
export const DEFAULT_BINDS=Object.freeze({
  left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],down:['ArrowDown','KeyS'],
  jump:['Space','KeyZ','KeyK'],attack:['KeyJ','KeyX'],dash:['ShiftLeft','KeyC','KeyL'],
  interact:['KeyE','Enter'],map:['KeyM'],journal:['KeyN'],pause:['KeyP'],
});
/** Never given to an action: ESC (always rest, close, cancel), Backspace (empties a key in the panel), Tab (moves focus),
 *  keys the browser or the system keeps (F1–F12, Ctrl, Alt, the Windows key, the context menu) and the locks. */
const RESERVED=new Set(['Escape','Backspace','Tab','ControlLeft','ControlRight','AltLeft','AltRight','MetaLeft','MetaRight','OSLeft','OSRight',
  'ContextMenu','CapsLock','NumLock','ScrollLock','Pause','PrintScreen','Fn','FnLock','Lang1','Lang2','HangulMode','Hanja','KanaMode','Convert','NonConvert']);
const FKEY=/^F([1-9]|1[0-9]|2[0-4])$/;
/** One key for the two of a pair: either Shift is 'ShiftLeft', either Enter is 'Enter'. */
const ONE={ShiftRight:'ShiftLeft',NumpadEnter:'Enter'};
const TWIN={ShiftLeft:'ShiftRight',Enter:'NumpadEnter'};
export const normalCode=code=>ONE[code]||code;
/** Can this key be given to an action? (`code` is KeyboardEvent.code) */
export function usable(code){
  return typeof code==='string'&&/^[A-Za-z0-9]{1,24}$/.test(code)&&!RESERVED.has(code)&&!FKEY.test(code);
}

const copy=b=>Object.fromEntries(IDS.map(id=>[id,[...(b[id]||[])]]));
export const defaultBinds=()=>copy(DEFAULT_BINDS);

/** A stored layout made safe: known actions only, usable keys, at most three each, no key on two actions (the first
 *  action in the panel's order keeps it). An action missing from what was stored takes its default keys still free. */
export function sanitizeBinds(raw){
  const src=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},out={},used=new Set();
  const take=(id,list)=>{for(const c of Array.isArray(list)?list:[]){const k=normalCode(c);if(out[id].length>=SLOTS)break;if(usable(k)&&!used.has(k)){used.add(k);out[id].push(k);}}};
  for(const id of IDS){out[id]=[];if(Object.hasOwn(src,id))take(id,src[id]);}
  for(const id of IDS)if(!Object.hasOwn(src,id))take(id,DEFAULT_BINDS[id]);
  return out;
}

/** The action a key is on now, or null. */
export function actionOf(binds,code){
  const k=normalCode(code);
  for(const id of IDS)if(binds[id].includes(k))return id;
  return null;
}

/**
 * Put `code` in slot `slot` of `action`. A key that was on another action leaves it; if that would leave the other
 * action with no key at all, the key this slot held goes over to it instead (a trade). Returns the new layout and
 * what happened: { binds, from (the action it was taken from, or null), traded (the key handed back, or null),
 * empty (the actions left with no key), already (it was this action's key and nothing changed) }. Never changes `binds` itself.
 */
export function assignKey(binds,action,slot,code){
  const b=copy(binds),k=normalCode(code);
  if(!IDS.includes(action)||!usable(k))return {binds:b,from:null,traded:null,empty:emptyActions(b),refused:true};
  const own=b[action],old=own[slot]??null,from=actionOf(b,k);
  if(from===action){                                                 // already this action's: move it to this slot
    const at=own.indexOf(k),moves=at!==slot&&slot<own.length;if(moves){own[at]=own[slot];own[slot]=k;}
    return {binds:b,from:null,traded:null,empty:emptyActions(b),already:!moves};   // (Codex: past its keys it cannot move)
  }
  let traded=null;
  if(from){
    const list=b[from],at=list.indexOf(k);list.splice(at,1);
    if(!list.length&&old){list.splice(at,0,old);traded=old;}        // (the design bot: one press must not empty another action)
  }
  if(slot<own.length)own[slot]=k;else own.push(k);
  return {binds:b,from,traded,empty:emptyActions(b)};
}
/** Empty slot `slot` of `action`. */
export function clearKey(binds,action,slot){
  const b=copy(binds);if(IDS.includes(action)&&slot<b[action].length)b[action].splice(slot,1);
  return {binds:b,empty:emptyActions(b)};
}
export const emptyActions=b=>IDS.filter(id=>!b[id].length);
export const sameAsDefault=b=>IDS.every(id=>b[id].length===DEFAULT_BINDS[id].length&&b[id].every((k,i)=>k===DEFAULT_BINDS[id][i]));

/** The engine's keyboard map: code → actions. ESC is always rest and cancel; a jump or look key also confirms (menus). */
export function engineKeys(binds){
  const m={Escape:['pause','cancel']};
  const add=(code,a)=>{(m[code]||=[]).includes(a)||m[code].push(a);};
  for(const id of IDS)for(const k of binds[id]){
    for(const c of TWIN[k]?[k,TWIN[k]]:[k]){add(c,id);if(id==='jump'||id==='interact')add(c,'confirm');}
  }
  return m;
}

const NAMES={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Space',ShiftLeft:'Shift',ShiftRight:'Shift',Enter:'Enter',NumpadEnter:'Enter',
  Escape:'ESC',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',IntlBackslash:'\\',Semicolon:';',Quote:"'",
  Comma:',',Period:'.',Slash:'/',Delete:'Del',Insert:'Ins',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn',IntlYen:'¥',IntlRo:'ろ',
  NumpadAdd:'Num +',NumpadSubtract:'Num -',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadDecimal:'Num .'};
/** How a key is written for the player: 'KeyJ' → 'J', 'Digit3' → '3', 'Numpad3' → 'Num 3', 'ShiftLeft' → 'Shift'. */
export function keyLabel(code){
  if(!code)return '—';
  if(NAMES[code])return NAMES[code];
  let m=/^Key([A-Z])$/.exec(code);if(m)return m[1];
  m=/^Digit(\d)$/.exec(code);if(m)return m[1];
  m=/^Numpad(\d)$/.exec(code);if(m)return 'Num '+m[1];
  return code;
}
