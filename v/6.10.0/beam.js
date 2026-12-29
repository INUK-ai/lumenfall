// The light of an empty lighthouse (v6.9, docs/decisions/0070). Its keeper is gone and the lamp has not stopped looking: the beam goes to and
// fro over the room, and wherever a lantern burns in its sight it turns to it and stays. What lies on the line is lit, however far: roots draw
// back, leaves grow, a stilt-walker is stone. On whoever carries the lantern it grows hot; one who stands dark in it is only seen.
// Pure rules: no drawing, no sound.
import { sees } from './dark.js';
/** half: rad to either side; idle, turn: rad/s going about and going to a lantern; warm: s on a keeper who carries the light until it burns; cool: how much faster it goes again; fan: rad to either side when it flares */
export const BEAM={half:.075,idle:1.6,turn:2.6,warm:1.05,cool:1.6,fan:.46};
/** def: {at: [x, y], a: [from, to] (rad, y down), idle, hot} */
export const createBeam=def=>({x:def.at[0],y:def.at[1],a0:def.a[0],a1:def.a[1],a:def.start??(def.a[0]+def.a[1])/2,dir:1,idle:def.idle||BEAM.idle,hot:!!def.hot,far:def.far||900,at:null,heat:0,on:def.on!==false,still:false,flare:false,events:[]});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** Does its light fall on (x, y)? (While it flares its light opens like a fan, about the line it looks along.) */
export function beamAt(B,x,y,rects){
  if(!B.on&&!B.flare)return false;const d=Math.hypot(x-B.x,y-B.y);if(d>B.far)return false;
  return Math.abs(wrap(Math.atan2(y-B.y,x-B.x)-B.a))<=Math.max(B.flare?BEAM.fan:BEAM.half,Math.atan2(5,d))&&sees(B.x,B.y,x,y,rects);
}
function turn(B,dt,L,rects,E){
  let to=Math.atan2(L.y-B.y,L.x-B.x);if(to<B.a0-1)to+=Math.PI*2;      // (a little over the level, on the far side: past half a turn)
  const seen=L.on&&Math.hypot(L.x-B.x,L.y-B.y)<=B.far&&to>=B.a0-.02&&to<=B.a1+.02&&sees(B.x,B.y,L.x,L.y,rects);
  if(seen){if(!B.at){B.at=1;E.push('beam-sees');}const d=wrap(to-B.a),s=BEAM.turn*dt;B.a+=Math.abs(d)<=s?d:Math.sign(d)*s;}
  else{if(B.at){B.at=null;E.push('beam-loses');}B.a+=B.dir*B.idle*dt;if(B.a>=B.a1){B.a=B.a1;B.dir=-1;}else if(B.a<=B.a0){B.a=B.a0;B.dir=1;}}
}
/** One tick. L: the lantern. k: {x, y} (middle). @returns 'beam-sees', 'beam-loses', 'beam-heat' (again and again while it grows hot: it is heard before it burns), 'beam-burns' */
export function stepBeam(B,dt,L,k,rects){
  const E=B.events;E.length=0;if(!B.on){B.heat=Math.max(0,B.heat-dt*BEAM.cool);if(!B.heat)B.told=0;return E;}
  if(!B.still)turn(B,dt,L,rects,E);
  if(B.hot&&L.held&&beamAt(B,k.x,k.y,rects)){
    B.heat+=dt;if(B.heat>=BEAM.warm){B.heat=0;B.told=0;E.push('beam-burns');}
    else if(B.heat>.2+(B.told||0)*.24){B.told=(B.told||0)+1;E.push('beam-heat');}
  }else{B.heat=Math.max(0,B.heat-dt*BEAM.cool);if(!B.heat)B.told=0;}
  return E;
}
