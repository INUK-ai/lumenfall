// The garden's own creatures (v3.6): the beetle of the ground and the moth of the air. Each walks its beat until it
// sees the keeper; then it stops short (the tell), comes after them, folds itself (the second tell) and throws itself
// at them once, along the line it chose when it folded. It gives up when the keeper gets away, and goes home.
// Pure rules, no drawing and no sound: main.js moves them, tests/foes.test.mjs proves them. Numbers: the balance bot's.
//   walk    its beat, min..max            notice  it has seen the keeper and stops short
//   chase   after the keeper              windup  folded; where it will go is already chosen
//   lunge   thrown                        rest    spent after a lunge, or staggered by a cut
import { geometry, pitsOf } from './world.js';

export const FOE={
  ground:{walk:25,ahead:120,behind:60,seeY:40,notice:.30,chase:70,reach:48,level:24,windup:.40,lunge:180,lungeFor:.32,rest:.65,loseX:200,loseY:64,lose:1.5},
  fly:{walk:28,see:125,notice:.30,chase:60,reach:56,windup:.50,lunge:160,lungeFor:.45,rest:.85,loseD:200,lose:1.5},
};
/** Round a resting light, and at an edge or a landing where the keeper comes in, no creature of the garden goes. */
export const FOE_REST=60,FOE_ENTRY=100,FOE_STAGGER=.35;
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
  const e={...def,hp:def.fly?2:3,baseY:def.y,face:i%2?-1:1,flash:0,hitSerial:-1,phase:i*2,state:'walk',timer:0,lost:0,pace:.86+.28*((i*.618+.3)%1),vx:0,vy:0,lo:12,hi:room.width-12,quiet:quietSpans(room)};
  if(!def.fly){                                                      // a beetle never leaves the ground it walks on: a hole stops it
    const g=geometry(room).find(p=>p.y===def.y&&def.x>=p.x&&def.x<=p.x+p.w);
    if(g){
      const thorns=x=>pitsOf(room).some(p=>!p.way&&(p.x===x||p.x+p.w===x));
      e.lo=g.x+(thorns(g.x)?FOE_THORNS:10);e.hi=g.x+g.w-(thorns(g.x+g.w)?FOE_THORNS:10);
    }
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
  const F=e.fly?FOE.fly:FOE.ground,ey=e.fly?e.y:e.y-7,dx=hero.x-e.x,dy=hero.y-ey,safe=inside(e.quiet,hero.x)||!!hero.hidden,was=e.x;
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
function move(e,by){e.x=Math.max(e.lo,Math.min(e.hi,e.x+by));}
/** A cut that did not end it: it is thrown back, loses what it was about to do, and knows where the keeper is. */
export function staggerFoe(e,facing){
  if(e.fly)e.x=Math.max(e.lo,Math.min(e.hi,e.x+facing*14));else move(e,facing*14);
  e.state='rest';e.timer=FOE_STAGGER;e.lost=0;
}
