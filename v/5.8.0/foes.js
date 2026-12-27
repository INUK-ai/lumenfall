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
// (v4.0, docs/decisions/0028) Two of the high rooms. The glasswing hangs in the air, draws a line to where the keeper is and
// throws itself down it; what it misses it sticks fast in, and there it is open. The bellowbloom stands where it grew,
// draws breath and blows: it hurts no one, it only pushes, and a leaf that is open is carried further by it. A blade does
// not end it, it only folds it up for a while: it is a thing to use (the design bot).
//   stuck   the glasswing, fast in the ground      lift    pulling free, back up to its height
// (v5.7, docs/decisions/0050) Each has a first answer of its own, and no two share one (the design bot). The beetle: step
// back; and one who stands on a low ledge over it is sprung at from below. The water skimmer: it slides as far as its ground
// goes, so stepping back is no answer: over it, and at a wall it turns itself over. The hung bell: look up, step aside; it is
// bronze, a blade rings off it, and only what comes down from above quiets it, as the great one. The mole: its mound stops
// and trembles, and there it comes up: aside, then the blade while it is out; a stomp has it out at once.
//   rise   a beetle's spring (its lunge, upward)     stuck  a bell on the ground       lift  wound up its chain again
//   dig    a mole on its way down
import { geometry, pitsOf } from './world.js';

export const FOE={
  ground:{walk:25,ahead:120,behind:60,seeY:58,notice:.30,chase:70,reach:48,level:24,windup:.40,lunge:180,lungeFor:.32,rest:.65,loseX:200,loseY:64,lose:1.5,
    spring:{low:22,high:56,near:26,windup:.60,up:300,gravity:1000,rest:1.10}},
  shell:{walk:20,ahead:110,behind:55,seeY:40,notice:.30,chase:58,reach:48,level:24,windup:.45,lunge:175,lungeFor:.32,rest:.80,loseX:200,loseY:64,lose:1.5},
  skim:{walk:34,ahead:150,behind:40,seeY:30,notice:.25,windup:.60,lunge:165,lungeFor:2.4,rest:1.0,bonk:1.4,loseX:220,loseY:64,lose:1.0},
  hang:{lead:.95,near:20,meet:6,under:26,notice:.05,windup:.50,fall:160,gravity:900,stuck:1.8,lift:46,cool:.8},
  mole:{walk:26,ahead:140,behind:140,seeY:30,notice:.25,chase:96,chaseFor:1.1,windup:.55,lungeFor:.18,rest:1.0,dig:.35,loseX:200,loseY:64,lose:1.2},
  pod:{see:144,seeY:110,notice:.25,windup:.60,rest:1.2,loseD:190},
  dart:{walk:22,see:176,notice:.25,windup:.60,lock:.20,lead:.8,lunge:260,lungeFor:1.05,stuck:1.2,lift:62,cool:.7},
  bellow:{see:170,seeY:72,notice:.20,windup:.70,blow:.90,rest:1.5,shut:2,loseD:220},
  fly:{walk:28,see:125,notice:.30,chase:60,reach:56,windup:.50,lunge:160,lungeFor:.45,rest:.85,loseD:200,lose:1.5},
};
/** Round a resting light, and at an edge or a landing where the keeper comes in, no creature of the garden goes. */
export const FOE_REST=60,FOE_ENTRY=100,FOE_STAGGER=.35,FOE_FLIP=1.2;
/** A seed's flight: s in the air, px/s² down; on its way home it is faster and strikes for `home`. */
export const SEED={time:.8,back:.45,gravity:520,home:2,r:5};
export const HEARTY={skim:2,hang:1,mole:2,shell:3,pod:2,dart:2,bellow:1};
/** The bellowbloom's breath: how far before it, how far over and under its mouth and how much it
 *  opens on the way (a fan: whoever flies past is in it too), px/s; and how much more takes an open leaf. */
export const BREATH={reach:168,high:38,fan:.6,push:120,leaf:1.7};
const rules=e=>FOE[e.kind]||(e.fly?FOE.fly:FOE.ground);
/** It turns back this far from thorns: a keeper it strikes is thrown some 50 px, and must not land in them (the design bot). */
export const FOE_THORNS=60;

/** The stretches of x the creatures keep out of: [from, to]. */
export function quietSpans(room,def=null){
  const out=[];
  if(room.calm)out.push(...room.calm);                               // (v4.8) where a riddle is worked in nobody hunts
  if(room.checkpoint)out.push([room.checkpoint[0]-FOE_REST,room.checkpoint[0]+FOE_REST]);
  for(const d of room.doors){
    if(d.side==='left')out.push([-99,FOE_ENTRY]);
    else if(d.side==='right')out.push([room.width-FOE_ENTRY,room.width+99]);
    // (v4.9) one who drops in stands on a step under the roof: what walks the floor far below it need not know
    if(d.land&&!(def&&!def.fly&&d.side==='up'&&Math.abs(d.land[1]-def.y)>100))out.push([d.land[0]-FOE_ENTRY,d.land[0]+FOE_ENTRY]);
  }
  return out;
}
const inside=(spans,x)=>spans.some(([a,b])=>x>a&&x<b);
/** Nothing that walks strikes one who stands in a quiet place, even at the end of a leap begun outside it (the balance bot). */
export const restful=(e,x)=>!e.fly&&inside(e.quiet||[],x);

/** A creature as the room's data has it ({x,y,min,max,fly}), ready to live. */
export function createFoe(def,i,room){
  const e={...def,hp:HEARTY[def.kind]??(def.fly?2:3),baseY:def.y,face:i%2?-1:1,flash:0,hitSerial:-1,phase:i*2,state:'walk',timer:0,lost:0,pace:.86+.28*((i*.618+.3)%1),vx:0,vy:0,lo:12,hi:room.width-12,quiet:quietSpans(room,def),wall:[false,false]};
  if(def.kind==='hang'){e.y=def.hang;e.baseY=def.hang;e.ground=def.y;return e;}     // (it hangs over one place and never leaves it)
  if(!def.fly){                                                      // a beetle never leaves the ground it walks on: a hole stops it
    const g=geometry(room).find(p=>p.y===def.y&&def.x>=p.x&&def.x<=p.x+p.w);
    if(g){
      const thorns=x=>pitsOf(room).some(p=>!p.way&&(p.x===x||p.x+p.w===x));
      e.lo=g.x+(thorns(g.x)?FOE_THORNS:10);e.hi=g.x+g.w-(thorns(g.x+g.w)?FOE_THORNS:10);
    }
  }
  // (v3.7) rock that stands on its ground stops it, and what is behind the rock is neither seen nor reached (Codex, the map bot)
  if(!def.fly)for(const p of geometry(room))if(p.kind==='mass'&&p.y<def.y-2&&p.y+p.h>def.y-12){
    if(p.x+p.w<=def.x){e.quiet.push([-99,p.x+p.w]);if(p.x+p.w+11>=e.lo)e.wall[0]=true;e.lo=Math.max(e.lo,p.x+p.w+11);}else if(p.x>=def.x){e.quiet.push([p.x,room.width+99]);if(p.x-11<=e.hi)e.wall[1]=true;e.hi=Math.min(e.hi,p.x-11);}
  }
  // the quiet places cut its ground: it keeps to its own side of them
  for(const [a,b] of e.quiet)if(!def.fly){if(b<=def.min&&b>e.lo){e.lo=b;e.wall[0]=false;}else if(a>=def.max&&a<e.hi){e.hi=a;e.wall[1]=false;}}
  return e;
}
function sees(e,F,dx,dy){
  if(e.fly)return Math.hypot(dx,dy)<=F.see;
  return Math.abs(dy)<=F.seeY&&Math.abs(dx)<=(dx*e.face>=0?F.ahead:F.behind);
}
function away(e,F,dx,dy){return e.fly?Math.hypot(dx,dy)>F.loseD:Math.abs(dx)>F.loseX||Math.abs(dy)>F.loseY;}
/** One tick. hero: {x, y} the middle of the keeper's body, `hidden` while nothing may notice them (just arrived, a
 *  scene). Each creature keeps its own time and waits for no other (the user, v3.6). @returns 'notice' | 'windup' | 'lunge' on the tick one begins, else '' */
export function stepFoe(e,dt,hero,time=0,solid=null){
  if(hero.busy&&(!e.kind||e.kind==='skim'||e.kind==='shell')&&(e.state==='notice'||e.state==='chase'||e.state==='windup')){e.state='walk';e.rise=false;e.lost=0;}   // (v5.8: a pinwheel turns: what was about to go for somebody lets it be)
  if(e.kind==='pod')return stepPod(e,dt,hero);
  if(e.kind==='skim')return stepSkim(e,dt,hero);
  if(e.kind==='hang')return stepHang(e,dt,hero);
  if(e.kind==='mole')return stepMole(e,dt,hero);
  if(e.kind==='bellow')return stepBellow(e,dt,hero);
  if(e.kind==='dart')return stepDart(e,dt,hero,time,solid||((x,y)=>y>=272));
  const F=rules(e),ey=e.fly?e.y:e.y-7,dx=hero.x-e.x,dy=hero.y-ey,safe=inside(e.quiet,hero.x)||!!hero.hidden,was=e.x;
  let said='';
  e.flash=Math.max(0,e.flash-dt);
  if(!e.fly&&e.y<e.baseY&&e.state!=='lunge'){e.vy+=1000*dt;e.y=Math.min(e.baseY,e.y+e.vy*dt);}   // (cut out of its spring it falls)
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
    const J=F.spring,over=J&&e.baseY-(hero.y+9);                       // how high the feet stand over its ground
    if(J&&!safe&&Math.abs(dx)<=J.near&&over>=J.low&&over<=J.high&&hero.stands!==false){
      e.state='windup';e.timer=J.windup;e.rise=true;e.vx=Math.max(-50,Math.min(50,dx/.5));e.vy=0;said='windup';
    }else if(near&&!safe){                                                 // folded: the line is chosen now, so a step aside is an answer
      e.state='windup';e.timer=F.windup;e.vx=e.fly?dx/d*F.lunge:(dx<0?-1:1)*F.lunge;e.vy=e.fly?dy/d*F.lunge:0;e.rise=false;said='windup';
    }else if(e.fly){const k=Math.min(1,F.chase*dt/d);e.x+=dx*k;e.y+=dy*k;}
    else if(Math.abs(dx)>3)move(e,e.face*F.chase*dt);
  }else if(e.state==='windup'){if(e.timer<=0){e.state='lunge';e.timer=F.lungeFor;said='lunge';if(e.rise){e.vy=-F.spring.up;e.timer=9;}}}
  else if(e.state==='lunge'){
    if(e.rise){
      const J=F.spring;move(e,e.vx*dt);e.vy+=J.gravity*dt;e.y+=e.vy*dt;
      if(e.y>=e.baseY){e.y=e.baseY;e.vy=0;e.rise=false;e.state='rest';e.timer=J.rest*e.pace;}
      return said;
    }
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
/** The skimmer: it folds where it stands, and slides until its ground ends. At an edge it stops and turns; at a wall it
 *  goes over on its back. @returns also 'bonk' */
function stepSkim(e,dt,hero){
  const F=FOE.skim,dx=hero.x-e.x,dy=hero.y-(e.y-7),safe=inside(e.quiet,hero.x)||!!hero.hidden,seen=!safe&&sees(e,F,dx,dy);
  e.flash=Math.max(0,e.flash-dt);
  if(e.state==='walk'){
    if(e.x<e.min)e.face=1;else if(e.x>e.max)e.face=-1;
    move(e,e.face*F.walk*dt);if(e.x<=e.lo)e.face=1;else if(e.x>=e.hi)e.face=-1;
    if(seen){e.state='notice';e.timer=F.notice;e.face=dx<0?-1:1;return 'notice';}
    return '';
  }
  e.timer-=dt;
  if(e.state==='lunge'){
    move(e,e.vx*dt);const end=e.vx<0?e.x<=e.lo:e.x>=e.hi;
    if(end&&e.wall[e.vx<0?0:1]){e.state='flip';e.timer=F.bonk;e.lost=0;return 'bonk';}
    if(end||e.timer<=0){e.state='rest';e.timer=F.rest*e.pace;}
    return '';
  }
  if(e.timer>0)return '';
  if(e.state==='windup'){e.state='lunge';e.timer=F.lungeFor;return 'lunge';}
  if(safe||Math.abs(dx)>F.loseX||Math.abs(dy)>F.loseY){e.state='walk';return '';}
  e.face=dx<0?-1:1;
  if(Math.abs(dy)>F.seeY||e.face<0&&e.x-e.lo<24||e.face>0&&e.hi-e.x<24){e.state='chase';e.timer=.15;return '';}   // (nothing to slide at, or no room to)
  e.state='windup';e.timer=F.windup;e.vx=e.face*F.lunge;return 'windup';
}
/** The hung bell. It sways when somebody will be under it as it comes down, and comes down where it hangs. */
function stepHang(e,dt,hero){
  // (who rests is left alone; who runs out of a quiet place is met where they will be: it never leaves its own)
  const F=FOE.hang,dx=hero.x-e.x,safe=inside(e.quiet,hero.x+(hero.vx||0)*F.lead)||!!hero.hidden,floor=e.ground;
  e.flash=Math.max(0,e.flash-dt);e.timer-=dt;
  if(e.state==='walk'){
    if(safe||e.timer>0||hero.y<e.y+F.under||hero.y>floor+4)return '';
    const then=dx+(hero.vx||0)*F.lead,near=Math.abs(hero.vx||0)>60?F.meet:F.near;       // (one who runs is met where they will be, not before it)
    if(Math.abs(dx)<=F.near||Math.abs(then)<=near||dx<0!==then<0){e.state='windup';e.timer=F.windup;e.vy=0;return 'windup';}
    return '';
  }
  if(e.state==='windup'){if(e.timer<=0){e.state='lunge';e.vy=F.fall;return 'lunge';}return '';}
  if(e.state==='lunge'){e.vy+=F.gravity*dt;e.y+=e.vy*dt;if(e.y>=floor){e.y=floor;e.vy=0;e.state='stuck';e.timer=F.stuck;return 'stuck';}return '';}
  if(e.state==='stuck'){if(e.timer<=0)e.state='lift';return '';}
  e.y-=F.lift*dt;if(e.y<=e.baseY){e.y=e.baseY;e.state='walk';e.timer=F.cool;}
  return '';
}
/** Under the ground nothing touches it, and it touches nothing. */
export const buried=e=>e.kind==='mole'&&e.state!=='lunge'&&e.state!=='rest'&&e.state!=='flip';
/** The mole: a mound that comes after the keeper, stops, trembles, and there it is. @returns also 'dig' */
function stepMole(e,dt,hero){
  const F=FOE.mole,dx=hero.x-e.x,dy=hero.y-(e.y-7),safe=inside(e.quiet,hero.x)&&inside(e.quiet,hero.x+(hero.vx||0)*(F.notice+F.windup))||!!hero.hidden;
  e.flash=Math.max(0,e.flash-dt);
  e.still=!!hero.busy&&buried(e);                                      // (a pinwheel turns: it listens under the ground and does not stir. Nothing strikes on the way of a puzzle: the design bot)
  if(e.still){e.state='walk';return '';}
  if(e.state==='walk'){
    if(e.x<e.min)e.face=1;else if(e.x>e.max)e.face=-1;
    move(e,e.face*F.walk*dt);
    if(!safe&&sees(e,F,dx,dy)){e.state='notice';e.timer=F.notice;e.face=dx<0?-1:1;e.lost=0;return 'notice';}
    return '';
  }
  e.timer-=dt;
  if(e.state==='chase'){
    if(Math.abs(dx)>3)e.face=dx<0?-1:1;
    e.lost=safe||Math.abs(dx)>F.loseX||Math.abs(dy)>F.seeY+16?e.lost+dt:0;
    if(e.lost>=F.lose){e.state='walk';e.lost=0;return '';}
    if(Math.abs(dx)>6)move(e,e.face*Math.min(F.chase*dt,Math.abs(dx)));
    const then=dx+(hero.vx||0)*F.windup,met=Math.abs(hero.vx||0)>60&&Math.abs(dx)<120&&(Math.abs(then)<=8||dx<0!==then<0&&dx*hero.vx<0);   // (it hears who runs, and stops where they will be)
    if(!safe&&Math.abs(dy)<=F.seeY&&(met||Math.abs(dx)<=8||e.timer<=0&&Math.abs(dx)<70)){e.state='windup';e.timer=F.windup;return 'windup';}
    return '';
  }
  if(e.timer>0)return '';
  if(e.state==='windup'){e.state='lunge';e.timer=F.lungeFor;return 'lunge';}
  if(e.state==='lunge'){e.state='rest';e.timer=F.rest*e.pace;return '';}
  if(e.state==='rest'||e.state==='flip'){e.state='dig';e.timer=F.dig;return 'dig';}
  e.state='chase';e.timer=F.chaseFor;e.lost=0;return '';               // seen, or down again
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
/** The bellowbloom: `lunge` is its breath, for as long as it lasts; it keeps the way it faced when it drew it. */
function stepBellow(e,dt,hero){
  const F=FOE.bellow,dx=hero.x-e.x,dy=hero.y-(e.y-10),d=Math.hypot(dx,dy),safe=inside(e.quiet,hero.x)||!!hero.hidden,seen=!safe&&Math.abs(dx)<=F.see&&Math.abs(dy)<=F.seeY;
  e.flash=Math.max(0,e.flash-dt);e.timer-=dt;
  if(e.state==='walk'){if(seen){e.state='notice';e.timer=F.notice;e.face=dx<0?-1:1;return 'notice';}return '';}
  if(e.timer>0)return '';
  if(e.state==='windup'){e.state='lunge';e.timer=F.blow;return 'lunge';}
  if(e.state==='flip'){e.state='rest';e.timer=.3;return '';}
  if(e.state==='lunge'){e.state='rest';e.timer=F.rest*e.pace;return '';}
  if(safe||d>F.loseD){e.state='walk';return '';}
  if(!seen){e.timer=.2;return '';}
  e.face=dx<0?-1:1;e.state='windup';e.timer=F.windup;return 'windup';
}
/** What its breath does to a body whose middle is at (x, y): px/s across, 0 out of it. */
export function breathAt(e,x,y,leaf=false){
  if(e.kind!=='bellow'||e.hp<=0||e.state!=='lunge')return 0;
  const dx=(x-e.x)*e.face;
  return dx<-4||dx>BREATH.reach||Math.abs(y-(e.y-14))>BREATH.high+BREATH.fan*Math.max(0,dx)?0:e.face*BREATH.push*(leaf?BREATH.leaf:1)*Math.min(1,(BREATH.reach-dx)/40);
}
/** The glasswing's line. While it folds the line follows the keeper, faint; in the last `lock` of a second it is fixed on
 *  where the keeper is going (hero.vx, vy), and lights up: one who stands steps aside, one who flies turns, folds or
 *  dashes. Chosen at the start it always missed whoever was flying (the design bot). */
function takeAim(e,F,hero,solid,lead){
  let tx=hero.x,ty=hero.y;
  if(lead)for(let k=0;k<3;k++){const s=Math.min(F.lead,F.lock+Math.hypot(tx-e.x,ty-e.y)/F.lunge);tx=hero.x+(hero.vx||0)*s;ty=Math.min(264,hero.y+Math.max(-120,Math.min(120,hero.vy||0))*s);}
  const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1;e.face=dx<0?-1:1;e.vx=dx/d*F.lunge;e.vy=dy/d*F.lunge;
  let x=e.x,y=e.y;for(let k=0;k<F.lunge*F.lungeFor/4&&!stop(e,x,y,solid);k++){x+=dx/d*4;y+=dy/d*4;}e.aim=[x,y];
}
/** The glasswing. `aim` is where its line ends; `solid(x, y)` says what it sticks in. */
function stepDart(e,dt,hero,time,solid){
  const F=FOE.dart,dx=hero.x-e.x,dy=hero.y-e.y,d=Math.hypot(dx,dy)||1,safe=inside(e.quiet,hero.x)||!!hero.hidden;
  e.flash=Math.max(0,e.flash-dt);e.timer-=dt;
  if(e.state==='walk'){
    if(e.x<e.min)e.face=1;else if(e.x>e.max)e.face=-1;
    e.x+=e.face*F.walk*dt;const want=e.baseY+Math.round(Math.sin(time*2+e.phase)*5);e.y+=Math.max(-F.lift*dt,Math.min(F.lift*dt,want-e.y));
    if(!safe&&e.timer<=0&&d<=F.see){e.state='notice';e.timer=F.notice;e.face=dx<0?-1:1;return 'notice';}
    return '';
  }
  if(e.state==='notice'||e.state==='chase'){
    if(e.timer>0)return '';
    if(safe||d>F.see+40){e.state='walk';e.timer=0;return '';}
    e.state='windup';e.timer=F.windup;e.locked=false;takeAim(e,F,hero,solid,false);return 'windup';
  }
  if(e.state==='windup'){
    if(e.timer<=0){e.state='lunge';e.timer=F.lungeFor;return 'lunge';}
    if(!e.locked){e.locked=e.timer<=F.lock;takeAim(e,F,hero,solid,e.locked);if(e.locked)return 'lock';}
    return '';
  }
  if(e.state==='lunge'){
    // (it sticks only in what is there: over thorns, or at the edge of its ground, it pulls up again. Codex)
    for(let k=0;k<2;k++){e.x+=e.vx*dt/2;e.y+=e.vy*dt/2;if(stop(e,e.x,e.y,solid)){if(!solid(e.x,e.y)&&!solid(e.x,e.y+6)){e.state='lift';e.timer=0;return '';}e.state='stuck';e.timer=F.stuck;return 'stuck';}}
    if(e.timer<=0){e.state='lift';e.timer=0;}
    return '';
  }
  if(e.state==='stuck'){if(e.timer<=0)e.state='lift';return '';}
  // pulling free ('rest' is a cut taken in the air): up to its height, then home
  if(e.state==='rest'){if(e.timer<=0)e.state='lift';return '';}
  e.y+=Math.max(-F.lift*dt,Math.min(F.lift*dt,e.baseY-e.y));if(Math.abs(e.y-e.baseY)<2){e.state='walk';e.timer=F.cool*e.pace;}
  return '';
}
const stop=(e,x,y,solid)=>solid(x,y)||y>=268||y<24||x<e.lo||x>e.hi;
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
export function shielded(e,facing){return e.kind==='hang'||e.kind==='shell'&&e.state!=='flip'&&facing===-e.face;}
/** Struck from above: a creature of the ground goes over on its back; a pod is only shut up for a moment. */
export function flipFoe(e){if(e.fly||e.kind==='bellow'||e.kind==='hang')return false;e.state='flip';e.timer=FOE_FLIP;e.lost=0;return true;}
/** Its shell turned the blade: it is pushed, and does not lose what it was about. */
export function pushFoe(e,facing){if(e.kind!=='hang')move(e,facing*6);}
function move(e,by){e.x=Math.max(e.lo,Math.min(e.hi,e.x+by));}
/** A cut that did not end it: it is thrown back, loses what it was about to do, and knows where the keeper is. */
export function staggerFoe(e,facing){
  if(e.kind==='bellow'){e.state='flip';e.timer=FOE.bellow.shut;return;}
  if(e.kind==='pod')return void(e.state!=='flip'&&(e.state='rest',e.timer=Math.max(.5,FOE_STAGGER)));
  if(e.kind==='dart'){if(e.state!=='stuck'){e.state='rest';e.timer=FOE_STAGGER;e.x=Math.max(e.lo,Math.min(e.hi,e.x+facing*14));}return;}
  if(e.kind==='hang')return;
  if(e.state==='flip')return void move(e,facing*6);
  if(e.kind==='mole'){move(e,facing*8);if(e.state!=='rest'){e.state='rest';e.timer=.5;}return;}   // (out of the ground it stays out as long as it would have)
  if(e.fly)e.x=Math.max(e.lo,Math.min(e.hi,e.x+facing*14));else move(e,facing*14);
  e.state='rest';e.timer=FOE_STAGGER;e.lost=0;
}
