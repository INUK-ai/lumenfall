// The garden's own creatures (v3.6): the beetle of the ground and the moth of the air. Each walks its beat until it
// sees the keeper; then it stops short (the tell), comes after them, folds itself (the second tell) and throws itself
// at them once, along the line it chose when it folded. It gives up when the keeper gets away, and goes home.
// Pure rules, no drawing and no sound: main.js moves them, tests/foes.test.mjs proves them. Numbers: the balance bot's.
//   walk    its beat, min..max            notice  it has seen the keeper and stops short
//   chase   after the keeper              windup  folded; where it will go is already chosen
//   lunge   thrown                        rest    spent after a lunge, or staggered by a cut
// (v3.7, docs/decisions/0025) Two of the deep. The stoneback is a beetle whose front turns the blade: from behind, or
// flipped by a stomp, it is soft. The seed pod stands where it grew and spits one seed in an arc at where the keeper was
// when it swelled; a seed that is cut flies home.   flip  on its back          spit is the pod's lunge: one tick
import { geometry, pitsOf } from './world.js';

export const FOE={
  ground:{walk:25,ahead:120,behind:60,seeY:40,notice:.30,chase:70,reach:48,level:24,windup:.40,lunge:180,lungeFor:.32,rest:.65,loseX:200,loseY:64,lose:1.5},
  shell:{walk:20,ahead:110,behind:55,seeY:40,notice:.30,chase:58,reach:48,level:24,windup:.45,lunge:175,lungeFor:.32,rest:.80,loseX:200,loseY:64,lose:1.5},
  pod:{see:144,seeY:110,notice:.25,windup:.60,rest:1.2,loseD:190},
  fly:{walk:28,see:125,notice:.30,chase:60,reach:56,windup:.50,lunge:160,lungeFor:.45,rest:.85,loseD:200,lose:1.5},
};
/** Round a resting light, and at an edge or a landing where the keeper comes in, no creature of the garden goes. */
export const FOE_REST=60,FOE_ENTRY=100,FOE_STAGGER=.35,FOE_FLIP=1.2;
/** A seed's flight: s in the air, px/s² down; on its way home it is faster and strikes for `home`. */
export const SEED={time:.8,back:.45,gravity:520,home:2,r:5};
export const HEARTY={shell:3,pod:2};
const rules=e=>e.fly?FOE.fly:FOE[e.kind]||FOE.ground;
/** It turns back this far from thorns: a keeper it strikes is thrown some 50 px, and must not land in them (the design bot). */
export const FOE_THORNS=60;

/** The stretches of x the creatures keep out of: [from, to]. */
export function quietSpans(room){
  const out=[];
  if(room.checkpoint)out.push([room.checkpoint[0]-FOE_REST,room.checkpoint[0]+FOE_REST]);
  for(const d of room.doors){
    if(d.side==='left')out.push([-99,FOE_ENTRY]);
    else if(d.side==='right')out.push([room.width-FOE_ENTRY,room.width+99]);
    if(d.land)out.push([d.land[0]-FOE_ENTRY,d.land[0]+FOE_ENTRY]);
  }
  return out;
}
const inside=(spans,x)=>spans.some(([a,b])=>x>a&&x<b);

/** A creature as the room's data has it ({x,y,min,max,fly}), ready to live. */
export function createFoe(def,i,room){
  const e={...def,hp:HEARTY[def.kind]??(def.fly?2:3),baseY:def.y,face:i%2?-1:1,flash:0,hitSerial:-1,phase:i*2,state:'walk',timer:0,lost:0,pace:.86+.28*((i*.618+.3)%1),vx:0,vy:0,lo:12,hi:room.width-12,quiet:quietSpans(room)};
  if(!def.fly){                                                      // a beetle never leaves the ground it walks on: a hole stops it
    const g=geometry(room).find(p=>p.y===def.y&&def.x>=p.x&&def.x<=p.x+p.w);
    if(g){
      const thorns=x=>pitsOf(room).some(p=>!p.way&&(p.x===x||p.x+p.w===x));
      e.lo=g.x+(thorns(g.x)?FOE_THORNS:10);e.hi=g.x+g.w-(thorns(g.x+g.w)?FOE_THORNS:10);
    }
  }
  // (v3.7) rock that stands on its ground stops it, and what is behind the rock is neither seen nor reached (Codex, the map bot)
  if(!def.fly)for(const p of geometry(room))if(p.kind==='mass'&&p.y<def.y-2&&p.y+p.h>def.y-12){
    if(p.x+p.w<=def.x){e.quiet.push([-99,p.x+p.w]);e.lo=Math.max(e.lo,p.x+p.w+11);}else if(p.x>=def.x){e.quiet.push([p.x,room.width+99]);e.hi=Math.min(e.hi,p.x-11);}
  }
  // the quiet places cut its ground: it keeps to its own side of them
  for(const [a,b] of e.quiet)if(!def.fly){if(b<=def.min)e.lo=Math.max(e.lo,b);else if(a>=def.max)e.hi=Math.min(e.hi,a);}
  return e;
}
function sees(e,F,dx,dy){
  if(e.fly)return Math.hypot(dx,dy)<=F.see;
  return Math.abs(dy)<=F.seeY&&Math.abs(dx)<=(dx*e.face>=0?F.ahead:F.behind);
}
function away(e,F,dx,dy){return e.fly?Math.hypot(dx,dy)>F.loseD:Math.abs(dx)>F.loseX||Math.abs(dy)>F.loseY;}
/** One tick. hero: {x, y} the middle of the keeper's body, `hidden` while nothing may notice them (just arrived, a
 *  scene). Each creature keeps its own time and waits for no other (the user, v3.6). @returns 'notice' | 'windup' | 'lunge' on the tick one begins, else '' */
export function stepFoe(e,dt,hero,time=0){
  if(e.kind==='pod')return stepPod(e,dt,hero);
  const F=rules(e),ey=e.fly?e.y:e.y-7,dx=hero.x-e.x,dy=hero.y-ey,safe=inside(e.quiet,hero.x)||!!hero.hidden,was=e.x;
  let said='';
  e.flash=Math.max(0,e.flash-dt);
  if(e.state==='walk'){
    const home=e.x>=e.min&&e.x<=e.max;
    if(!home)e.face=e.x<e.min?1:-1;
    e.x+=e.face*F.walk*dt;
    if(home){if(e.x<e.min){e.x=e.min;e.face=1;}else if(e.x>e.max){e.x=e.max;e.face=-1;}}
    if(e.fly){const want=e.baseY+Math.round(Math.sin(time*2+e.phase)*10);e.y+=Math.max(-F.walk*2*dt,Math.min(F.walk*2*dt,want-e.y));}
    if(!safe&&sees(e,F,dx,dy)){e.state='notice';e.timer=F.notice;e.lost=0;e.face=dx<0?-1:1;said='notice';}
    return said;
  }
  e.timer-=dt;
  if(e.state==='notice'){e.face=dx<0?-1:1;if(e.timer<=0)e.state='chase';}
  else if(e.state==='chase'){
    if(Math.abs(dx)>3)e.face=dx<0?-1:1;
    e.lost=safe||away(e,F,dx,dy)?e.lost+dt:0;
    if(e.lost>=F.lose){e.state='walk';e.lost=0;return said;}
    const d=Math.hypot(dx,dy)||1,near=e.fly?d<=F.reach:Math.abs(dx)<=F.reach&&Math.abs(dy)<=F.level;
    if(near&&!safe){                                                 // folded: the line is chosen now, so a step aside is an answer
      e.state='windup';e.timer=F.windup;e.vx=e.fly?dx/d*F.lunge:(dx<0?-1:1)*F.lunge;e.vy=e.fly?dy/d*F.lunge:0;said='windup';
    }else if(e.fly){const k=Math.min(1,F.chase*dt/d);e.x+=dx*k;e.y+=dy*k;}
    else if(Math.abs(dx)>3)move(e,e.face*F.chase*dt);
  }else if(e.state==='windup'){if(e.timer<=0){e.state='lunge';e.timer=F.lungeFor;said='lunge';}}
  else if(e.state==='lunge'){
    if(e.fly){e.x+=e.vx*dt;e.y+=e.vy*dt;}else move(e,e.vx*dt);
    if(e.timer<=0){e.state='rest';e.timer=F.rest*e.pace;}                 // (its own breath: two of a kind do not fall into step)
  }else if(e.state==='flip'){if(e.timer<=0){e.state='chase';e.lost=0;}
  }else if(e.state==='rest'){
    if(e.fly)e.y-=22*dt;                                             // it lifts itself off again
    if(e.timer<=0){e.state='chase';e.lost=0;}
  }
  if(e.fly){
    if(inside(e.quiet,e.x)&&!inside(e.quiet,was))e.x=was;           // nor does a moth follow or throw itself into a quiet place (Codex)
    e.x=Math.max(e.lo,Math.min(e.hi,e.x));e.y=Math.max(40,Math.min(256,e.y));
  }
  return said;
}
/** The pod: it never leaves its place. `aim` is where the seed will come down, chosen as it swells. */
function stepPod(e,dt,hero){
  const F=FOE.pod,dx=hero.x-e.x,dy=hero.y-(e.y-9),d=Math.hypot(dx,dy),safe=inside(e.quiet,hero.x)||!!hero.hidden,seen=!safe&&d<=F.see&&Math.abs(dy)<=F.seeY;
  e.flash=Math.max(0,e.flash-dt);e.timer-=dt;
  if(e.state==='walk'){if(seen){e.state='notice';e.timer=F.notice;e.face=dx<0?-1:1;return 'notice';}return '';}
  if(e.state==='windup'){if(e.timer<=0){e.state='rest';e.timer=F.rest*e.pace;return 'lunge';}return '';}
  if(e.state!=='flip')e.face=dx<0?-1:1;
  if(e.timer>0)return '';
  if(safe||d>F.loseD){e.state='walk';return '';}
  if(e.state==='flip'){e.state='rest';e.timer=.3;return '';}
  if(d>F.see||Math.abs(dy)>F.seeY){e.timer=.2;return '';}
  e.state='windup';e.timer=F.windup;e.aim=[hero.x,hero.y+4];return 'windup';
}
/** The seed a pod lets go of: an arc from its mouth to `aim`. */
export function seedOf(e){return arc(e.x+e.face*3,e.y-16,e.aim[0],e.aim[1],SEED.time,e);}
function arc(x,y,tx,ty,s,from){return {x,y,vx:(tx-x)/s,vy:(ty-y)/s-SEED.gravity*s/2,age:0,from,back:false,life:1};}
/** Struck by the blade: it goes back to the pod it came from. */
export function returnSeed(q){const n=arc(q.x,q.y,q.from.x,q.from.y-9,SEED.back,q.from);Object.assign(q,{vx:n.vx,vy:n.vy,age:0,back:true});}
/** One tick of a seed; `solid(x,y)` says where it bursts. It does not enter the quiet places. @returns '' | 'burst' | 'home' */
export function stepSeed(q,dt,solid){
  q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt+SEED.gravity*dt*dt/2;q.vy+=SEED.gravity*dt;
  if(q.back&&q.from.hp>0&&Math.abs(q.x-q.from.x)<10&&Math.abs(q.y-q.from.y+9)<13)return 'home';
  return q.age>3||q.y>330||solid(q.x,q.y)||!q.back&&inside(q.from.quiet,q.x)?'burst':'';
}
/** Does its front turn this cut? (`facing` is the keeper's: a cut from in front runs against its face.) */
export function shielded(e,facing){return e.kind==='shell'&&e.state!=='flip'&&facing===-e.face;}
/** Struck from above: a creature of the ground goes over on its back; a pod is only shut up for a moment. */
export function flipFoe(e){if(e.fly)return false;e.state='flip';e.timer=FOE_FLIP;e.lost=0;return true;}
/** Its shell turned the blade: it is pushed, and does not lose what it was about. */
export function pushFoe(e,facing){move(e,facing*6);}
function move(e,by){e.x=Math.max(e.lo,Math.min(e.hi,e.x+by));}
/** A cut that did not end it: it is thrown back, loses what it was about to do, and knows where the keeper is. */
export function staggerFoe(e,facing){
  if(e.kind==='pod')return void(e.state!=='flip'&&(e.state='rest',e.timer=Math.max(.5,FOE_STAGGER)));
  if(e.state==='flip')return void move(e,facing*6);
  if(e.fly)e.x=Math.max(e.lo,Math.min(e.hi,e.x+facing*14));else move(e,facing*14);
  e.state='rest';e.timer=FOE_STAGGER;e.lost=0;
}
