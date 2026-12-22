// (v3.4) The four keepers of docs/decisions/0010, played in the page through the real input and fixed-step loop
// (tests/duel.test.mjs plays the same four against the rules alone):
//   cue        reads his cue: faces him while he folds, stands in M3's path by the beacon, and cuts as he comes (a
//              .15 s look along his charge)
//   turnMash   goes at him and presses the cut every other tick (as fast as a press can be new), always facing him, never reading where M3 is going
//   fixedMash  stands at x 470 facing right and presses the cut every other tick
//   dodge      runs to the far side of the floor while he folds, and never cuts
//   idle       stands where it is
// It returns when the third layer is open, the dawn has begun, or after max ticks, with what it saw: ticks, presses,
// hearts lost, the layers opened at most, and where the duel ended.
import { cueing, CUT } from '/duel.js';

const near=(d,h,x=d.x,y=d.y)=>{const ex=x-h.x,ey=y-h.y;return Math.abs(ex)<CUT.x-3&&Math.abs(ey)<CUT.y-2&&ex*h.facing>CUT.back;};
const ahead=(d,s)=>{
  if(d.aim){const dx=d.aim[0]-d.x,dy=d.aim[1]-d.y,m=Math.hypot(dx,dy)||1,k=Math.min(m,d.speed*s);return [d.x+dx/m*k,d.y+dy/m*k];}
  return [d.x+d.vx*s,d.y+d.vy*s];
};
const soon=(d,h)=>(d.leg==='charge'||d.leg==='charge2')&&(near(d,h)||near(d,h,...ahead(d,.15)));
const breathe=()=>new Promise(r=>setTimeout(r,0));

/** @param {number} [max] ticks
 *  @param {{bot?:'cue'|'turnMash'|'fixedMash'|'dodge'|'idle', meet?:boolean, stop?:(d:any,s:any)=>boolean}} [opt]
 *  meet: the meeting after seven lanterns instead of the duel (the cue bot waits where it stands while he circles);
 *  stop: return as soon as it holds (the capture scripts stop on a moment)
 *  touch: the cut is pressed on the touch screen's J button (pointerdown, then pointerup a tick later) */
export async function duelBot(max=5400,opt={}){
  const bot=opt.bot||'cue',foe=()=>opt.meet?__lumen.meet:__lumen.duel;
  const I=__px.input,state=()=>__px.state();
  let held=null,hp=state().health,lastLeg=null,lastTap=-9,lifted=null;
  const J=opt.touch?document.querySelector('#touch-controls [data-action=attack]'):null,touch=type=>J.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:17,pointerType:'touch'}));
  const log={bot,ticks:0,taps:0,hits:0,folds:[],layers:0};
  const hold=dir=>{if(held===dir)return;if(held)I.release(held);if(dir)I.hold(dir);held=dir;};
  for(let i=0;i<max;i++){
    const d=foe(),s=state();
    if(!d||d.phase==='won'||d.phase==='gone'||s.finale!==null||s.truth||opt.stop&&opt.stop(d,s))break;
    if(s.health<hp)log.hits++;hp=s.health;
    if(d.leg==='fold'&&lastLeg!=='fold')log.folds.push(d.move);lastLeg=d.leg;
    log.layers=Math.max(log.layers,d.layer);
    if(bot!=='idle'){
      const h={x:s.x+5,y:s.y+9,facing:__lumen.facing};
      let tx=null,face=Math.sign(d.x-h.x)||1,cut=false;
      if(bot==='cue'){if(!cueing(d))tx=opt.meet?null:460;else if(d.move==='m3'){tx=500+d.side*28;face=d.side;}cut=soon(d,h);}
      else if(bot==='turnMash'){tx=Math.abs(d.x-h.x)>6?d.x:null;cut=true;}
      else if(bot==='fixedMash'){tx=470;face=1;cut=true;}
      else if(bot==='dodge'){tx=cueing(d)?(d.x>h.x?272:728):null;face=0;}
      if(tx!=null&&Math.abs(tx-h.x)>3)hold(tx>h.x?'right':'left');
      else{hold(null);if(face&&h.facing!==face)I.tap(face>0?'right':'left',1);}
      if(lifted===i){touch('pointerup');lifted=null;}
      if(cut&&s.attack<=0&&lastTap<i-1){if(J){touch('pointerdown');lifted=i+1;}else I.tap('attack',1);log.taps++;lastTap=i;}   // (a press on every tick is a key held down: one stroke)
    }
    __px.step(1);log.ticks++;
    if(i%300===299)await breathe();                                  // (the page answers the harness, or it is taken for hung)
  }
  hold(null);if(lifted!=null)touch('pointerup');
  const D=foe();log.end=D?{phase:D.phase,layer:D.layer,beacon:D.beacon,charges:D.charges}:null;log.seconds=+(log.ticks/60).toFixed(1);
  return log;
}
