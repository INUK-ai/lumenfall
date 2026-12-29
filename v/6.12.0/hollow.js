// The empty lighthouse (v6.9, docs/decisions/0070). The lamp has no fire of its own any more and looks for one: a lantern in its sight holds its
// eye, until it sees that this is not the fire it waits for, and flares: towards what it looks at, so where the lantern lies is also where
// it will burn. Three times its light has to be led: away from the roots, through the
// bars, along the leaves; two weights are cut loose, and at the last the keeper gives it an ember. Nothing here is struck down.
// Pure: who draws, sounds and saves is main.js.
import { beamAt } from './beam.js';
/** s. `wait`: how long it looks before it flares; `wind`: how long that is seen to come; `flare`: how long it burns */
export const HOLLOW={wait:[6.2,7.4,5.6],wind:1.05,flare:.36,rest:.8,brief:.15,shake:1.5,near:30,again:0};
/** room.hollow: {own, weights: [[x, y], [x, y]], rim: [x, y] (where the ember is set down), wake: x} */
export const createHollow=(def,stage=0)=>({def,stage,state:'sleep',t:0,laid:false,over:false,events:[]});
const to=(H,s)=>{H.state=s;H.t=0;};
export function wakeHollow(H,B){if(H.state!=='sleep')return;to(H,'look');B.on=true;H.events.push('hollow-wakes');}
/** One tick, after the room's own (D: works.dark, whose first beam is the lamp). k: {x, y} (middle). @returns events: 'hollow-winds', 'hollow-flares', 'hollow-burns' (the keeper is hurt now), 'hollow-rests' */
export function stepHollow(H,dt,k,L,D,rects){
  const E=H.events=[],B=D.beams[0];D.stage=H.stage;if(H.over||H.state==='sleep'||!B)return E;H.t+=dt;
  const laid=!L.held&&!L.back;
  if(H.state==='look'){
    // (a lantern newly laid down holds its eye for the whole time: but once a look, or it would never come to the end of it)
    if(laid&&B.at&&!H.laid){H.laid=true;H.t=Math.min(H.t,HOLLOW.again);}
    if(H.t>=HOLLOW.wait[H.stage]){to(H,'wind');B.still=true;E.push('hollow-winds');}
  }else if(H.state==='wind'){if(H.t>=HOLLOW.wind){to(H,'flare');B.flare=true;E.push('hollow-flares');}}
  else if(H.state==='flare'){
    if(beamAt(B,k.x,k.y,rects))E.push('hollow-burns');   // (as long as it burns: who dashes through is not hurt while they dash)
    if(H.t>=HOLLOW.flare){to(H,'rest');B.flare=false;B.on=false;H.brief=L.held;if(!L.held){L.back=true;L.by=null;}E.push('hollow-rests');}   // (`brief`: a light that was never let go, and it hardly looks away)
  }else if(H.state==='rest'||H.state==='shake'){if(H.t>=(H.state==='rest'&&H.brief?HOLLOW.brief:HOLLOW[H.state])){to(H,'look');H.laid=false;B.on=true;B.still=false;B.at=null;}}
  return E;
}
/** The blade: does it cut a weight loose? `meets(x, y)`: is that in reach of it? */
export function cutHollow(H,D,meets){
  if(H.over||H.stage>=H.def.weights.length||H.state==='sleep')return false;const [x,y]=H.def.weights[H.stage];if(!meets(x,y))return false;
  const B=D.beams[0];H.stage++;D.stage=H.stage;to(H,'shake');B.on=false;B.flare=false;B.still=false;B.heat=B.told=0;return true;
}
/** Has the lantern itself been set down there? */
export const onRim=(H,L)=>H.stage>=H.def.weights.length&&!H.over&&!L.held&&!L.back&&L.vy===0&&Math.abs(L.x-H.def.rim[0])<HOLLOW.near+10&&Math.abs(L.y+6-H.def.rim[1])<8;
/** Is the keeper with the light in hand where the ember goes? */
export const atRim=(H,x,feet,L)=>H.stage>=H.def.weights.length&&!H.over&&L.held&&Math.abs(x-H.def.rim[0])<HOLLOW.near&&Math.abs(feet-H.def.rim[1])<20;
