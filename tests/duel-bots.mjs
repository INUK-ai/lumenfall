// The keeper and the four bots of docs/decisions/0010, played against the duel's rules alone (no page): a keeper that runs
// and cuts as main.js's does (150 px/s on the floor, a stroke that cuts from .05 to .2 s after the press; in the duel the
// next stroke comes .25 s after one that parried, and after one that did not as long as swingReady says: longer with each
// miss in a row on the normal and harsh nights). Used by tests/duel.test.mjs and
// scripts/measure-duel.mjs.
import { createDuel, stepDuel, resetDuel, cueing, swingReady, nextMisses, CUT } from '../duel.js';

export const BEACON=[500,262],FLOOR=263;
const near=(d,h,x=d.x,y=d.y)=>{const ex=x-h.x,ey=y-h.y;return Math.abs(ex)<CUT.x-3&&Math.abs(ey)<CUT.y-2&&ex*h.facing>CUT.back;};
/** Where he will be in s seconds (a player sees him coming): along his charge, or toward the point he is aimed at. */
const ahead=(d,s)=>{
  if(d.aim){const dx=d.aim[0]-d.x,dy=d.aim[1]-d.y,m=Math.hypot(dx,dy)||1,k=Math.min(m,d.speed*s);return [d.x+dx/m*k,d.y+dy/m*k];}
  return [d.x+d.vx*s,d.y+d.vy*s];
};
const charging=d=>d.leg==='charge'||d.leg==='charge2';
const soon=(d,h)=>charging(d)&&(near(d,h)||near(d,h,...ahead(d,.15)));
/** Play a duel. bot(d, h, t) → { x (where to go), facing, cut }. */
export function play(rules,bot,seconds,opt={}){
  // opt.ready: other rules for the blade, to compare with (docs/decisions/0014); the game's own when there is none
  const ready=opt.ready||((d,since,parried,h)=>{if(!swingReady(d,since,parried,h.misses))return false;h.misses=nextMisses(d,since,parried,h.misses);return true;});
  const d=opt.duel||createDuel({rules,beacon:BEACON,arena:[272,728],x:640,y:200,seed:opt.seed??7,firstRest:1,...opt.make});
  if(opt.layer)d.layer=opt.layer;
  const h={x:opt.hx??470,y:FLOOR,facing:1,at:-9,serial:0,hurt:0,hearts:5,parried:true,misses:0};
  const n={parry:0,peel:0,hit:0,block:0,beacon:0,out:0,nudge:0,lost:0,won:false,retreat:false,t:0,hits:[],parries:[],folds:[]};
  const dt=1/60;
  for(let i=0;i<seconds*60&&!n.won&&!n.retreat;i++){
    const t=i*dt,w=bot(d,h,t);
    if(w.x!=null){const dx=w.x-h.x;h.x+=Math.sign(dx)*Math.min(Math.abs(dx),150*dt);}
    h.x=Math.max(262,Math.min(738,h.x));
    if(w.facing)h.facing=w.facing;
    if(w.cut&&t>=(opt.phase||0)&&ready(d,t-h.at,h.parried,h)){h.at=t;h.serial++;h.parried=false;}
    const el=t-h.at,cut=el>=.05&&el<=.2?h.serial:-1;
    h.hurt=Math.max(0,h.hurt-dt);
    opt.tweak?.(d);
    for(const e of stepDuel(d,dt,{hx:h.x,hy:h.y,facing:h.facing,cut,dodge:false,safe:h.hurt>0})){
      if(e.type==='fold')n.folds.push(e.move);
      if(e.type==='parry'){n.parry++;n.parries.push(e);h.parried=true;}
      if(e.type==='peel')n.peel++;
      if(e.type==='hit'){n.hit++;n.hits.push(e);h.hurt=1.5;h.hearts--;}
      if(e.type==='block'){n.block++;h.hearts--;}
      if(e.type==='beacon')n.beacon++;
      if(e.type==='nudge')n.nudge++;
      if(e.type==='out'){n.out++;if(opt.keepOut||opt.firstTry)return Object.assign(n,{duel:d});resetDuel(d);}
      if(e.type==='won'){n.won=true;n.t=t;}
      if(opt.firstTry&&h.hearts<=0)return Object.assign(n,{lost:1,won:false,duel:d});
      if(opt.lose&&h.hearts<=0){n.lost++;h.hearts=5;resetDuel(d);}            // (Q6: at no hearts the duel starts over)
      if(e.type==='retreat')n.retreat=true;
    }
  }
  n.duel=d;return n;
}
// the bot that reads the cue: it faces him while he folds, stands in M3's path, and cuts as he comes
export const cueBot=(d,h)=>{
  const toward=Math.sign(d.x-h.x)||1;
  if(!cueing(d))return {x:500-40,facing:toward,cut:false};
  if(d.move==='m3'){const x=BEACON[0]+d.side*28;return {x,facing:d.side,cut:Math.abs(h.x-x)<6&&soon(d,h)};}
  return {facing:toward,cut:soon(d,h)};
};
// the player who goes at him and swings: under him, facing him, never reading where M3 is going
export const turnMash=(d,h)=>({x:d.x,facing:Math.sign(d.x-h.x)||h.facing,cut:true});
export const fixedMash=()=>({x:470,facing:1,cut:true});
export const dodger=(d,h)=>({x:cueing(d)?(d.x>h.x?272:728):h.x,facing:1,cut:false});

// (v3.4.1) Mashers with a person's thumb: a machine-even press falls into step with him and is lucky or unlucky all night.
const rnd=s=>{let a=s*7919>>>0;return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};};
/** A thumb on the key: a press every `lo` to `hi` seconds; a stroke starts on the first press after the blade is light. */
const thumb=(r,lo=.10,hi=.18)=>{let next=0;return t=>{if(t<next)return false;next=t+lo+r()*(hi-lo);return true;};};
/** Stays by the beacon, turns to him and swings. */
export const homeThumb=(seed,lo,hi)=>{const k=thumb(rnd(seed),lo,hi);return (d,h,t)=>({x:480,facing:Math.sign(d.x-h.x)||h.facing,cut:k(t)});};
/** Goes after him, on what it saw .15 s ago, and swings. */
export const chaseThumb=(seed,lo,hi)=>{const k=thumb(rnd(seed),lo,hi),seen=[];return (d,h,t)=>{seen.push(d.x);const x=seen[Math.max(0,seen.length-10)];return {x:Math.abs(x-h.x)>8?x:null,facing:Math.sign(x-h.x)||h.facing,cut:k(t)};};};
/** Learning him: answers the charge .10 to .26 s late or guesses it from the fold, sometimes turns the wrong way or swings
 *  at nothing, and after a miss swings again at once (panic). A rule against mashing must not cost this one much. */
export const learner=seed=>{const r=rnd(seed);let leg='',due=-1,panic=-1,face=1,n=0;return (d,h,t)=>{
  if(d.leg!==leg){leg=d.leg;
    if(leg==='fold'||leg==='fold2'){face=r()<.12?-1:1;if(r()<.35)due=t+(leg==='fold'?d.R.fold:d.R.m2[1])+(r()-.6)*.3;}
    else if((leg==='charge'&&d.move!=='m2'||leg==='charge2')&&due<t)due=t+.10+r()*.16;
    else if(leg==='rest'&&r()<.3)due=t+.3+r();}
  const w=cueBot(d,h);let cut=false;
  if(due>0&&t>=due){cut=true;due=-1;if(r()<.5)panic=t+.3;}
  if(panic>0&&t>=panic&&!h.parried){cut=true;if(++n%3===0||r()<.4)panic=-1;else panic=t+.2;}
  return {...w,facing:(w.facing||1)*face,cut};};};
