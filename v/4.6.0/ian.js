// Ian once the cloak is gone (v4.3), drawn the way the keeper and the walls are (figure.js, docs/decisions/0032): no outline,
// blocks of two px and more, three tones to a cloth, lit from the upper left whichever way he faces. The rig (art.js
// `ianFigure`) says how he stands. Beside the keeper, who is a hood, a skirt and no face, he is what the keeper is not: bare
// headed, his face to the light, in trousers and boots. What is left of the moth is a torn piece of its cloak on one shoulder.
import { contactShadow, Z } from './engine/pixelcore.js';
import { createFigure } from './figure.js';

const HR1=1,HR2=2,HR3=3,SN1=4,SN2=5,EYE=6,VE1=7,VE2=8,VE3=9,SH1=10,SH2=11,SH3=12,BLT=13,BKL=14,TR1=15,TR2=16,TR3=17,BT1=18,BT2=19,CL1=20,CL2=21,CL3=22,WRM=23,HEM=24;
/** hair 3, skin 2, eye, vest 3, sleeves 3, belt, buckle, trousers 3, boots 2, the piece of cloak 3, its edge by the fire, its old hem */
const COLOR=[0,0x7d523a,0x553626,0x33211a,0xcfa984,0x9c775b,0x241914,0x425b78,0x2f435b,0x202f42,0x9c9b82,0x767765,0x52564c,0x3a251a,0x937843,0x6f6452,0x52493c,0x38322a,0x5c3b29,0x3b271c,0x456265,0x2d484f,0x1a2e36,0xb08a4c,0x7c6639];
/** What he adds to the garden's palette (art.js). */
export const IAN_RAMP=COLOR.slice(1);
/** His face and hair under the day, and by the fire: without these the snap turned him grey or orange. */
export const IAN_LIT=[0xe6c39a,0xdab28a,0xbd9874,0x86664e,0x8d6244,0xa8714c,0x684631,0x7e6143,0x55402c];
/** By day the light through the leaves is green, so his skin starts redder. */
const DAY=COLOR.map((c,i)=>i===SN1?0xcf9476:i===SN2?0x9a6850:c);
const DEEP=COLOR.map((c,i)=>i===EYE?0x05090c:[[16,.44],[8,.52],[0,.72]].reduce((a,[q,m])=>a|Math.round((c>>q&255)*m)<<q,0));
const {G,BOX,put,limb,arm,emit,clear}=createFigure(72,60,36,50);

// 'h' hair, lit by its place, 'd' hair in the dark, 's' face, 'S' under the jaw, 'e' the eye; facing right. [map, column and row of the neck]
export const HEADS={
  level:[['...hhh.hh.','.hhhhhhhh.','hhhhhhhhhh','hhhhhhhshh','hhhhsssess','.hhdsssess','.hhdssssss','..ddsssss.','...dSSS...','...dSS....'],4,9],
  down:[['..hhhh.h...','.hhhhhhhh..','hhhhhhhhhh.','hhhhhhhhhhh','hhhhhhhsshh','.hhhdssses.','..hdssssess','...ddssssss','....dSSSs..','....dSS....'],5,9],
  up:[['..hhh.hh..','.hhhhhhhss','hhhhhhsses','hhhhhsssess','hhhhdssssss','hhhddsssss','.hhddSSSs.','..hdSS....','...dSS....'],4,8],
};
// the torn piece of cloak, wound short about his neck and one shoulder (a longer one read as a pack, or as wings); 'o' what is
// left of its bronze hem
const CLOAK=[['..#####...','.#######..','########..','########..','#######...','######....','.oo##.....','.oo.......'],5,1];
// ... and drawn round to the front over what he shelters: from, to, by rows from above, two rows each
const SHELTER=[[-4,5],[-6,9],[-8,10],[-8,10],[-8,8],[-8,6],[-8,6],[-10,8],[-10,8]];
const A=new Float64Array(2),N=new Float64Array(2),WA=new Float64Array(2);

function mapped([rows,col,row],x,y,f,tone,sway=null){
  for(let j=0;j<rows.length;j++){const s=rows[j],dx=sway?sway(j):0;for(let i=0;i<s.length;i++){if(s[i]!=='.')put((f>0?x+i-col:x-(i-col))+dx,y+j-row,1,1,tone(s[i],(f>0?i:s.length-1-i)/(s.length-1),j));}}
}
/** Its own names, for the moth he was (moth.js). */
export const IAN_INK=Object.fromEntries(['HR1','HR2','HR3','SN1','SN2','EYE','VE1','VE2','VE3','SH1','SH2','SH3','BLT','BKL','TR1','TR2','TR3','BT1','BT2'].map((k,i)=>[k,COLOR[i+1]]));
const face=(c,q)=>c==='h'?(q<.42?HR1:HR2):c==='d'?HR3:c==='s'?SN1:c==='S'?SN2:EYE;
const cloth=(c,q,j)=>c==='o'?HEM:q<.36?CL1:q<.7&&j<5?CL2:CL3;

/** Him in ink. `at` (art.js IAN_AT, all eased): sit, wrap 0..1; `up` his face to the sky; `lit` a spark in his hands; `f` 1 or -1, the way he faces. */
function paint(R,up,at,f,t,lit){
  const J=R.J,P=R.pose,s=at.sit,wrap=at.wrap,shelter=wrap>.5;clear();
  R.at(J.neckU+Math.sin(J.bow)*1.5,J.neckV+Math.cos(J.bow)*1.5,N);R.at(J.hipU,J.hipV+1,WA);
  const nx=Math.round(N[0]),ny=Math.round(N[1]),wx=Math.round(WA[0]),wy=Math.round(WA[1]-2*(1-s));
  // legs, the far one first. q: how far down he is, from his feet to one knee on the stone (nothing here jumps from one to the other)
  const q=Math.max(0,Math.min(1,(at.crouch-1)/5))*(1-s),mix=(a,b,c)=>(a+(b-a)*q)*(1-s)+c*s,h=wy+1;
  for(let i=1;i>=0;i--){
    const c=i?TR3:TR1,b=i?BT2:BT1,hx=wx+f*(i?-1:1);
    const fx=f*(i?mix(-2,-8+4*wrap,5):mix(2,6-3*wrap,11)),kx=f*(i?mix(-1,-1,3):mix(3,6,6)),ky=i?mix(h/2,-2,-6):mix(h/2,-8,-8);
    limb(hx,h,kx,ky,c,i?3:4);limb(kx,ky,fx,-3,c,3);
    if(!i)limb(hx+2,h,kx+2,ky,TR2,2);
    const X=Math.round(fx);
    if(i&&q>.6){put(f>0?X-2:X-1,-3,3,3,b);continue;}                  // (the toe of the knee he is on, behind him)
    put(X-1,-4,3,2,b);put(f>0?X-1:X-3,-2,5,2,b);
  }
  if(!shelter){R.at(J.handU[1],J.handV[1],A);arm(nx-f,ny+3,f*Math.max(f*wx-2,f*A[0]),A[1],SH2,SH3,SN2);}
  // the vest, from the shoulders to under the belt; the belt
  const n=Math.max(4,wy+Math.round(2*(1-s))-ny);
  for(let i=1;i<=n;i++){
    const x=Math.round(nx+(wx-nx)*Math.min(1,i/n*1.15))-4,w=i<3?7:8,a=3,b=6;
    put(x,ny+i,a,1,VE1);put(x+a,ny+i,b-a,1,VE2);put(x+b,ny+i,w-b,1,VE3);
  }
  put(wx-4,wy-1,8,2,BLT);put(wx+(f>0?1:-3),wy-1,2,2,BKL);
  const sway=Math.round(Math.sin(t*1.3)*.8);
  if(!shelter)mapped(CLOAK,nx,ny+1,f,cloth,j=>j>5?sway:0);
  if(!shelter)put(nx+(f>0?1:-2),ny+1,2,2,SH1);                       // (the shirt at his throat)
  const head=up?HEADS.up:J.bow>.2?HEADS.down:HEADS.level;mapped(head,nx,ny,f,face);
  if(P.blink)for(let i=0;i<G.length;i++)if(G[i]===EYE)G[i]=SN2;
  R.at(J.handU[0],J.handV[0],A);
  if(!shelter){arm(nx,ny+4,A[0],A[1],SH1,SH3,SN1);if(wrap<.1)return;}
  // over the last of the fire: the cloak from his back round both arms, open where the light is; `wrap` draws it round, and lets it slip back to his shoulder
  SHELTER.forEach(([l0,g0],i)=>{
    const l=Math.round(-5+(l0+5)*wrap),g=Math.round(-3+(g0+3)*wrap);if(i>2+6*wrap)return;
    const y=-18+i*2,w=g-l,X=f>0?l:-g;
    put(X,y,w,2,CL2);put(X,y,Math.round(w*.34),2,CL1);put(X+Math.round(w*.76),y,w-Math.round(w*.76),2,CL3);
    if(i>2&&shelter)put(f>0?l+7:-l-9,y,2,2,CL3);
    if(lit&&i>2&&i<6&&wrap>.8)put(f>0?g-2:-g,y,2,2,WRM);
  });
  if(shelter){put(f>0?9:-12,-9,3,2,SN1);put(f>0?8:-11,-6,3,2,SN2);}
}
/** @param {any} R the rig, built @param {boolean} up his face to the sky @param {{crouch:number,sit:number,wrap:number}} at @param {number} x @param {number} y his feet @param {boolean} night by lantern light only @param {boolean} [lit] a spark in his hands */
export function drawIanFigure(r,R,x,y,up,at,t,night,lit=false){
  paint(R,up,at,R.pose.turn<0?-1:1,t,lit);emit(r.batch,R.styles.fig,Math.round(x),Math.round(y),night?DEEP:DAY);
  contactShadow(r.fx,Math.round(x),Math.round(y),15,Z.HERO+.004,0);
}
/** The box drawn last, world px [x, y, w, h]. */
export const ianBox=()=>BOX;
