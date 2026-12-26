// The figures of mist: the four keepers and the garden's people, as they stand, walk and raise a hand in the memories.
// (v5.1) They are the concept art turned into px (people-art.js), like the keeper and the echoes: drawn as light added to
// the room. Pure: tests/motion.test.mjs builds them all.
import { FOLK_ART } from './people-art.js';
import { MIST, runsOf } from './people.js';
export { MIST };

export const FOLK=Object.keys(FOLK_ART);
/** Drawings of an arm going up. A walk has one drawing to every px of ground, so a planted foot never slides. */
export const LIFTS=5;
const topOf=rows=>rows.findIndex(r=>r.length),tall=who=>FOLK_ART[who].stand[0].rows.length-topOf(FOLK_ART[who].stand[0].rows);
/** How tall one is, px, with what it wears on its head. */
export const heightOf=who=>folk(who).H;
/** px of ground to each of the four drawings of a walk, and how far the foot under the body is set ahead in the second and the fourth. */
const STEP={mir:[10,0,0],orin:[9,4,1],worker:[10,3,3],child:[7,1,1]};
const baked=f=>runsOf(f.rows,f.x,-f.rows.length);
/** Breathing in: what is over the waist one px higher, the row there drawn twice. */
function risen(f){const n=f.rows.length,w=n-Math.round((n-topOf(f.rows))*.45),rows=[...f.rows.slice(1,w+1),...f.rows.slice(w)];return runsOf(rows,f.x,-n);}
/** The legs go back under a body that goes on: rows below the hip slide by up to d px. */
function sheared(f,d){
  const R=baked(f),hip=Math.round((f.rows.length-topOf(f.rows))*.4);
  for(let k=0;k<R.length;k+=4){const up=-R[k+1]-1;if(up<hip)R[k]-=Math.round(d*Math.min(1,1-(up-2)/(hip-2)));}
  return R;
}
function frames(who){
  const A=FOLK_ART[who],s=A.stand[0],stand=baked(s),in_=risen(s),[q,a,b]=STEP[who]||[0,0,0],on=[0,a,0,b],steps=q*4;let walk=null;
  return {
    H:tall(who),steps,stand:[stand,in_,in_,stand],
    get walk(){return walk??=A.walk?Array.from({length:steps},(_,n)=>sheared(A.walk[(n/q+.5|0)%4],(n+(q>>1))%q-(q>>1)-on[(n/q+.5|0)%4])):[stand];},   // (few of them ever walk)
    lift:A.lift?[stand,...A.lift.map(baked)]:Array(LIFTS+1).fill(stand),
    /** where the raised hand is, from the root */
    hand:A.hand||null,
  };
}
const MADE=new Map();
export function folk(who){let F=MADE.get(who);if(!F)MADE.set(who,F=frames(who));return F;}
/** The runs to draw. lift: 0..1; walked: px it has gone (the feet keep to the ground), or null when it stands. */
export function poseOf(who,t,{lift=0,walked=null,own=0}={}){
  const F=folk(who);
  if(walked!==null&&F.steps)return F.walk[((Math.floor(walked)%F.steps)+F.steps)%F.steps];
  if(lift>0)return F.lift[Math.min(LIFTS,Math.max(0,Math.round(lift*LIFTS)))];
  return F.stand[Math.floor(t/.8+own)%4];
}
