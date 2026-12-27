// Over the greenhouse (v4.0, docs/decisions/0028): the leaf glide, the columns of rising wind, and the trial of the
// five chimes that the seal of the leaf waits behind. Pure rules, no drawing and no sound: main.js moves the keeper by
// them, tests/sky.test.mjs proves them. Under the garden is fighting; over it is flying.

/** The leaf: px/s it sinks at, px/s it is borne up at in a column of wind, how fast it takes either on (px/s²), and how
 *  far under a column's top the bearing begins to give out (so that the keeper hangs there and is not thrown out). */
export const GLIDE={sink:54,rise:105,rate:760,catchRate:1800,riseRate:900,ease:26,open:-30};
/** The columns of a room: [x0, x1, top, bottom], where the keeper's feet are. */
export function windAt(winds,x,feet){for(const w of winds)if(x>=w[0]&&x<=w[1]&&feet>=w[2]-10&&feet<=w[3])return w;return null;}
/** What carries a keeper whose leaf is open: null out of the wind's reach is the plain sink. */
export function liftOf(wind,feet,vy=0){
  if(!wind)return {to:GLIDE.sink,rate:vy>GLIDE.sink?GLIDE.catchRate:GLIDE.rate};   // (opened in a fall it catches at once: the design bot)
  const k=Math.max(0,Math.min(1,(feet-wind[2])/GLIDE.ease));
  return {to:-GLIDE.rise*k,rate:GLIDE.riseRate};
}
/** May the leaf be open now? It opens after the wings are spent and the jump is held; in a column of wind any held jump
 *  opens it. Never on the ground, in the wind's step, in the stomp, or with "down" held.
 *  Open, it stays open for as long as the jump is held: out of the wind, and when a chime throws the keeper up (Gemini:
 *  one who rode a column on a single jump, as the hint says, had it fold at the column's edge).
 *  o: {has, held, down, grounded, busy, open (it is already), spent (the wings are), wind, vy} */
export function mayGlide(o){return !!(o.has&&o.held&&!o.down&&!o.grounded&&!o.busy&&(o.open||o.wind||o.spent&&o.vy>=GLIDE.open));}

/** The trial of the wind. `acts`: how many chimes each act asks for, rung one after another without touching ground.
 *  Falling costs nothing but the act. After `ease` falls the columns are wider by half and stay longer; nobody is told. */
export const TRIAL={acts:[2,3],ease:3,wide:1.5,linger:.9,lingerEased:2,bounce:130,reachX:38,reachY:32};
export const CHIMES=TRIAL.acts.reduce((a,b)=>a+b,0);
export const createTrial=()=>({act:0,rung:0,falls:0,flying:false,old:null,oldFor:0,done:false});
/** The first chime of the act in hand, and how many acts end with this one. */
export const actStart=T=>TRIAL.acts.slice(0,T.act).reduce((a,b)=>a+b,0);
export const nextChime=T=>T.done?-1:T.rung;
/** The columns that blow now, of the five the room holds (one under each chime): the next chime's, and for a breath the
 *  one the keeper has just left. */
export function trialWinds(T,columns){
  if(T.done)return [];
  const wide=T.falls>=TRIAL.ease,out=[columns[T.rung]];if(T.old!==null&&T.oldFor>0)out.push(columns[T.old]);
  return out.map(c=>{if(!wide)return c;const d=(c[1]-c[0])*(TRIAL.wide-1)/2;return [c[0]-d,c[1]+d,c[2],c[3]];});
}
/** One chime struck. Only the next one answers, and only a keeper in the air. @returns '' | 'ring' | 'act' | 'done' */
export function strikeChime(T,i,grounded){
  if(T.done||i!==T.rung||grounded)return '';
  T.old=i;T.oldFor=T.falls>=TRIAL.ease?TRIAL.lingerEased:TRIAL.linger;T.rung++;T.flying=true;
  if(T.rung<actStart(T)+TRIAL.acts[T.act])return 'ring';
  T.act++;T.flying=false;
  if(T.act>=TRIAL.acts.length){T.done=true;return 'done';}
  return 'act';
}
/** (v5.10, docs/decisions/0053) Once the seal is won the nest is still. A chime struck out of the air then calls up the wind
 *  under itself, higher than the trial's, for `hold` s: which comes after which is the keeper's to find. `tops`: by height,
 *  the two low ones, the two in the middle, the highest. Coming down ends it, and nothing else. */
export const ENCORE={hold:3,tops:[96,64,64,96,48]};
export const createEncore=columns=>({columns:columns.map((c,i)=>[c[0],c[1],ENCORE.tops[i],c[3]]),left:columns.map(()=>0),winds:[]});
const blowing=E=>{E.winds=E.columns.filter((_,i)=>E.left[i]>0);};
export function strikeEncore(E,i,grounded){if(grounded)return false;E.left[i]=ENCORE.hold;blowing(E);return true;}
export function stepEncore(E,dt,grounded){
  if(!E.winds.length)return;
  for(let i=0;i<E.left.length;i++)E.left[i]=grounded?0:Math.max(0,E.left[i]-dt);
  if(E.left.filter(v=>v>0).length!==E.winds.length)blowing(E);
}
/** One tick. @returns 'drop' when the keeper came down in the middle of an act: it begins again, and nothing is lost */
export function stepTrial(T,dt,grounded){
  T.oldFor=Math.max(0,T.oldFor-dt);
  if(!T.done&&T.flying&&grounded){T.flying=false;T.falls++;T.rung=actStart(T);T.old=null;T.oldFor=0;return 'drop';}
  return '';
}
