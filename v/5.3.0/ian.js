// Ian once the cloak is gone. (v5.1, docs/decisions/0043) He is the concept art turned into px, one drawing for each way he
// is seen (ian-art.js, made by a script): the coat, what is left of the moth on one shoulder, bare headed, his face to the
// light. The rig (art.js `ianFigure`) says how he stands and eases from one to the next; here a drawing is chosen by it.
import { contactShadow, Z } from './engine/pixelcore.js';
import { IAN_INKS, IAN_POSES } from './ian-art.js';

const HR1=1,HR2=2,HR3=3,SN1=4,SN2=5,EYE=6,VE1=7,VE2=8,VE3=9,SH1=10,SH2=11,SH3=12,BLT=13,BKL=14,TR1=15,TR2=16,TR3=17,BT1=18,BT2=19,CL1=20,CL2=21,CL3=22,WRM=23,HEM=24;
/** hair 3, skin 2, eye, vest 3, sleeves 3, belt, buckle, trousers 3, boots 2, the piece of cloak 3, its edge by the fire, its old hem */
const COLOR=[0,0x7d523a,0x553626,0x33211a,0xcfa984,0x9c775b,0x241914,0x425b78,0x2f435b,0x202f42,0x9c9b82,0x767765,0x52564c,0x3a251a,0x937843,0x6f6452,0x52493c,0x38322a,0x5c3b29,0x3b271c,0x456265,0x2d484f,0x1a2e36,0xb08a4c,0x7c6639];
/** What he adds to the garden's palette (art.js). */
export const IAN_RAMP=COLOR.slice(1);
/** His face and hair under the day, and by the fire: without these the snap turned him grey or orange. */
export const IAN_LIT=[0xe6c39a,0xdab28a,0xbd9874,0x86664e,0x8d6244,0xa8714c,0x684631,0x7e6143,0x55402c];
// The head the moth shows before he is called by his name (moth.js): 'h' hair, lit by its place, 'd' hair in the dark, 's' face, 'S' under the jaw, 'e' the eye; facing right. [map, column and row of the neck]
export const HEADS={
  level:[['...hhh.hh.','.hhhhhhhh.','hhhhhhhhhh','hhhhhhhshh','hhhhsssess','.hhdsssess','.hhdssssss','..ddsssss.','...dSSS...','...dSS....'],4,9],
  down:[['..hhhh.h...','.hhhhhhhh..','hhhhhhhhhh.','hhhhhhhhhhh','hhhhhhhsshh','.hhhdssses.','..hdssssess','...ddssssss','....dSSSs..','....dSS....'],5,9],
  up:[['..hhh.hh..','.hhhhhhhss','hhhhhhsses','hhhhhsssess','hhhhdssssss','hhhddsssss','.hhddSSSs.','..hdSS....','...dSS....'],4,8],
};
/** Its own names, for the moth he was (moth.js). */
export const IAN_INK=Object.fromEntries(['HR1','HR2','HR3','SN1','SN2','EYE','VE1','VE2','VE3','SH1','SH2','SH3','BLT','BKL','TR1','TR2','TR3','BT1','BT2'].map((k,i)=>[k,COLOR[i+1]]));
/** By day the light through the leaves is green, so his skin starts redder; by night it is two steps deeper. */
const EYE_=IAN_INKS.length-1,WARM_=IAN_INKS.length,RED={0xcfa984:0xcf9476,0x9c775b:0x9a6850};
const DAY=IAN_INKS.map(c=>RED[c]||c),DEEP=IAN_INKS.map((c,i)=>i===EYE_?0x05090c:[[16,.44],[8,.52],[0,.72]].reduce((a,[q,m])=>a|Math.round((c>>q&255)*m)<<q,0));
/** [x, y, ink, how many]… from his feet, facing right; ink WARM_ is the edge of the cloak by a fire. `up`: breathing in, what is over the waist is 1 px higher. */
function runs({at,rows},up){
  const n=rows.length,w=Math.round(n*.55),R=up?[...rows.slice(0,w),...rows.slice(w-1)]:rows,out=[];
  R.forEach((s,j)=>{for(let i=0;i<s.length;){const c=s.charCodeAt(i);let k=1;while(s.charCodeAt(i+k)===c)k++;if(c!==46)out.push(at[0]+i,at[1]+j-(up?1:0),c===90?WARM_:c-65,k);i+=k;}});
  return {px:Int16Array.from(out),box:[at[0],at[1]-(up?1:0),Math.max(...rows.map(r=>r.length)),R.length]};
}
const POSES=Object.fromEntries(Object.entries(IAN_POSES).map(([k,v])=>[k,[runs(v,false),runs(v,true)]]));
const BOX=new Float64Array(4);
/** @param {any} R the rig, built @param {boolean} up his face to the sky @param {{crouch:number,sit:number,wrap:number}} at how far he is into each (eased) @param {number} x @param {number} y his feet @param {boolean} night by lantern light only @param {boolean} [lit] a spark in his hands @param {any} [cloth] his style */
export function drawIanFigure(r,R,x,y,up,at,t,night,lit=false,cloth=R.styles.fig){
  const q=(at.crouch-1)/5,name=at.wrap>.5?'shield':at.sit>.5?'sit':q>.6?'kneel':q>.2?'rise':up?'look':'stand';
  const F=POSES[name][Math.floor(t/1.7)%2],f=R.pose.turn<0?-1:1,X=Math.round(x),Y=Math.round(y),ink=night?DEEP:DAY,b=r.batch,P=F.px;
  b.style(cloth);
  for(let k=0;k<P.length;k+=4){const v=P[k+2],n=P[k+3];b.rect(X+(f>0?P[k]:-P[k]-n),Y+P[k+1],n,1,v===WARM_?(lit?0xb08a4c:ink[EDGE_]):v===EYE_&&R.pose.blink?ink[SHUT_]:ink[v]);}
  const [bx,by,bw,bh]=F.box;BOX[0]=X+(f>0?bx:-bx-bw);BOX[1]=Y+by;BOX[2]=bw;BOX[3]=bh;
  contactShadow(r.fx,X,Y,15,Z.HERO+.004,0);
}
const EDGE_=IAN_INKS.indexOf(0x456265),SHUT_=IAN_INKS.indexOf(0x9c775b);
/** The box drawn last, world px [x, y, w, h]. */
export const ianBox=()=>BOX;
