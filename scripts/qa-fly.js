// Flight for the bots (v4.0, docs/decisions/0028): real inputs only, one tick at a time. A route is a list of places
// {x, up} (over x, borne up until the feet are at `up`) and {x, land:true} (come down there); `cut:[x, y]` swings the
// blade once what hangs at (x, y) is in reach.
import { TRIAL } from '/sky.js';
export function makeFly({S,step,rel,tap}){
  const I=__px.input;
  const steer=(tx,tol=3)=>{const d=tx-(S().x+5);if(Math.abs(d)<=tol){I.release('left');I.release('right');return 0;}I.release(d>0?'left':'right');I.hold(d>0?'right':'left');return d>0?1:-1;};
  /** Off the ground, the wings at the top of it, and the jump held on: the leaf is open. */
  function rise(tx){
    I.release('jump');step(1);I.hold('jump');
    for(let k=0;k<60;k++){if(tx!==undefined)steer(tx);step(1);if(k===16){I.release('jump');step(1);I.hold('jump');}if(k>18&&S().gliding)return true;}
    return S().gliding;
  }
  /** @returns true when the whole route was flown; false when the keeper came down before its end */
  function fly(route,{max=900,dash=false}={}){
    const room=S().room;if(S().grounded)rise(route[0].x);
    for(const leg of route){
      let cutAt=-99,done=false;
      for(let k=0;k<max&&!done;k++){
        const s=S();if(s.room!==room)return leg.land||leg.leave;
        const dir=steer(leg.x,leg.tol??3);
        if(!I.down?.('jump'))I.hold('jump');
        if(dash&&dir&&!s.dashUsed&&Math.abs(leg.x-s.x-5)>150&&k<2)tap('dash',2);
        if(leg.cut&&k-cutAt>20&&Math.abs(leg.cut[0]-s.x-5)<TRIAL.reachX-8&&Math.abs(leg.cut[1]-s.y-9)<TRIAL.reachY-4){tap('attack',2);cutAt=k;}
        step(1);
        const n=S();
        if(leg.when?leg.when(n):leg.land?n.grounded:n.y+18<=leg.up&&Math.abs(leg.x-n.x-5)<=(leg.tol??3)+3)done=true;
        else if(n.grounded&&k>10&&!leg.land){rel();return false;}
      }
      if(!done){rel();return false;}
    }
    rel();return true;
  }
  /** The five chimes, from the ground under the first. @returns how many tries each act took, or null */
  function chimes(room,tries=8){
    const at=()=>S().trial,out=[0,0];
    for(let n=0;n<tries&&at();n++){
      const act=at().act,first=at().rung,k=act?TRIAL.acts[1]:TRIAL.acts[0];out[act]++;
      if(!S().grounded){rel();for(let q=0;q<200&&!S().grounded;q++)step(1);}
      const c0=room.windchimes[first];walk(c0[0]);
      const route=[];for(let i=first;i<first+k;i++){const c=room.windchimes[i];route.push({x:c[0],tol:6,cut:c,when:()=>!at()||at().rung>i||at().act>act});}
      fly(route);
    }
    rel();return at()?null:out;
  }
  function walk(tx,tol=3,max=900){for(let k=0;k<max;k++){if(!steer(tx,tol)&&S().grounded){rel();return true;}step(1);}rel();return false;}
  /** The same trial under a thumb that is late and uneven: it looks again only every fifth to third of a second, lets the
   *  jump go now and then, swings about when it thinks it is near, and never dashes. `rnd`: 0..1. A bot, not a person.
   *  @returns {tries: [a, b], seconds} or null when it gave up */
  function clumsy(room,rnd,max=60*240){
    const T=()=>S().trial,out=[0,0];let t=0,look=0,slip=0,cut=0,dir=0,on=false,flown=false,wings=0;
    // what it asked for, how often it left the ground, what the trial counted as a fall, and whether the trial helped: four things
    let jumps=0,lifts=0,falls=0,aided=false,was=S().grounded,had=T()?.falls||0;
    const one=()=>{step(1);t++;const n=S(),f=n.trial?.falls??had;if(was&&!n.grounded)lifts++;was=n.grounded;if(f>had)falls+=f-had;had=f;if(f>=TRIAL.ease)aided=true;};
    while(T()&&t<max){
      const s=S(),c=room.windchimes[T().rung],mid=s.x+5;
      if(--look<=0){look=12+Math.floor(rnd()*9);const d=c[0]+(rnd()-.5)*18-mid;dir=Math.abs(d)<9?0:Math.sign(d);if(rnd()<.05)slip=6+Math.floor(rnd()*14);}
      I.release(dir>0?'left':'right');if(dir)I.hold(dir>0?'right':'left');else{I.release('left');I.release('right');}
      if(s.grounded){
        flown=false;wings=0;if(on){I.release('jump');on=false;for(let k=0;k<10+rnd()*30;k++)one();continue;}
        if(Math.abs(c[0]-mid)<20){out[T().act]++;jumps++;I.hold('jump');on=true;for(let k=0;k<8;k++)one();}
      }else if(slip>0){slip--;if(on){I.release('jump');on=false;}}
      else if(!on){I.hold('jump');on=true;}
      else if(!s.gliding&&!flown&&++wings>18){I.release('jump');one();I.hold('jump');flown=true;}    // the wings, at about the top of the jump
      if(s.gliding)flown=true;
      if(--cut<=0&&Math.abs(c[0]-mid)<34&&Math.abs(c[1]-s.y-9)<34){tap('attack',2);cut=22+Math.floor(rnd()*16);}
      one();
    }
    rel();return T()?null:{tries:out,jumps,lifts,falls,aided,seconds:+(t/60).toFixed(0)};
  }
  return {rise,fly,chimes,clumsy,walk,steer};
}
