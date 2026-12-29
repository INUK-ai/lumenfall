// The creatures, moulded (v5.12, docs/decisions/0056). Until then each was a map of some twenty by thirteen letters, two or three flat tones to
// a body: beside the keeper and the rooms behind them they read as counters on a board. Sizes are px of the picture, x from the middle, y up
// from the foot. They are things of the ruin that got up: none has a face to pull. What is awake in them shows as light through a slit or
// a crack. The size of what hurts and of what can be hit is as it was (foes.js).
import { ell, cap, limb, poly, cutBy, within, lathe, mould, hash, courses } from './mould.js';
import { STONE, MOSS, GOLD, WATER, HAZE, BRONZE, VERDIGRIS, RUST, TIMBER, FROST, BRIAR, IVORY } from './ramps.js';
const EYE=[[0xe07b42,0xebad6d,0xffe6ad],0,1,{glow:1,steps:2}],SOCKET=[HAZE,0,.05,{flat:1}],CLAY=[0x2a1f1e,0x3b2621,0x4d2e25,0x5f3628,0x73402d,0x8a4d34,0x9c5c3e];
/** A slit with light in it. */
const slit=(x,y,w=2.2,a=0)=>{x=Math.round(x);y=Math.round(y);const X=Math.cos(a)*(w-.4),Y=Math.sin(a)*(w-.4);return [[cap(x-X,y-Y,x+X,y+Y,w<1.6?1.7:2.1),...SOCKET],[cap(x-X,y-Y,x+X,y+Y,1.05),...EYE]];};
/** Soft and jointed: what is under a shell. */
const belly=(x,y,rx,ry,ramp=IVORY,lo=.02,hi=.62)=>[ell(x,y,rx,ry),ramp,lo,hi,{steps:4,tex:(nx,ny,nz,u)=>Math.abs(((u*2.3+9)%1)-.5)<.12?-2:0}];
/** Legs in the air: k is which of two moments. */
const kick=(xs,y,k,ramp,lo,hi)=>xs.map((x,i)=>{const s=(i+k)&1?1:-1;return [limb([[x,y+3],[x+s*3,y-3.4],[x+s*(k?1:4),y-8]],1.9,1.2),ramp,lo,hi];});

/** The beetle of the garden. Its shell is a lid of old bronze-green, seamed down the middle, and moss and a seedling have settled on it.
 *  k: 0 it walks, 1 it has drawn itself up behind its shell to throw itself, 2 it is thrown. */
export const crawler=(k=0)=>{
  const [sx,sy,rx,ry,a,hx,hy]=[[-3,-13,15,11.5,.06,12,-10.5],[-5,-12,12.6,11.4,-.3,5.4,-12.4],[-4,-9.6,17,8.6,.1,14.6,-7.6]][k];
  const s=ell(sx,sy,rx,ry,a),c=Math.cos(a),q=Math.sin(a),under={b:[-40,-40,40,2],at:(x,y)=>-(x-sx)*q+(y-sy)*c>ry*.42?1:null},rim={b:[-40,-40,40,2],at:(x,y)=>{const v=-(x-sx)*q+(y-sy)*c;return v>ry*.18&&v<=ry*.46?1:null;}};
  const horn=k===1?[[hx+3,hy-5],[hx,hy-10],[hx-5,hy-12]]:k===2?[[hx+3,hy-4],[hx+1,hy-7],[hx-5,hy-8.6]]:[[hx+3,hy-4],[hx+7,hy-8],[hx+11.4,hy-7]];
  return mould([
    [ell(sx,sy+ry*.4,rx*.93,ry*.5,a),HAZE,.12,.35],
    [cutBy(s,under),VERDIGRIS,0,.86,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(u-.12+v*.18)<.05||Math.abs(u+.52+v*.25)<.045&&v>-.7?-2:0}],
    [within(s,rim),BRONZE,.2,.6],
    [s,MOSS,.3,.72,{tex:(nx,ny,nz,u,v,x,y)=>u<.1&&u>-.92&&v<-.42+Math.sin(u*9)*.16?(hash(Math.floor(x/2),Math.floor(y/2),4)<.25?1:0):null}],
    [limb([[sx-4,sy-ry+1],[sx-5+(k===2?-3:0),sy-ry-4]],1.1),MOSS,.6,.8],[ell(sx-5+(k===2?-4:0),sy-ry-5,2.2,2),IVORY,.4,.8],
    [limb(horn,1.4,1.1),BRONZE,.3,.6],
    [ell(hx,hy,7,6),BRONZE,.12,.58,{tex:(nx,ny,nz,u)=>Math.abs(u+.35)<.14?-1:0}],
    [limb(k===1?[[hx+4,hy+3],[hx+7,hy+5]]:k===2?[[hx+4,hy+2.4],[hx+10,hy+2],[hx+12,hy+4]]:[[hx+5,hy+2.5],[hx+9,hy+4],[hx+8.4,hy+6]],1.7,1.2),BRONZE,.3,.72],
    ...slit(hx+3.2,hy-.4,2,.1),
  ]);
};
/** The stoneback: a corner of the wall that got up. Courses on its back, and borne before it a slab the blade glances off.
 *  k: 0 it walks, 1 it has set its slab back against itself, 2 it goes, slab first. */
export const shell=(k=0)=>{
  const d=[0,3,3.5][k],lean=[.06,-.24,.2][k],X=[13,9,15][k],back=ell(-5,-13+d,[16,14.5,17][k],14-d*.6,.05),c=Math.cos(lean),q=Math.sin(lean),B=-1.6,Y0=-20+d*.8;
  // the slab stands on its foot (X, B) and leans
  const loc=(x,y)=>[(x-X)*c+(y-B)*q,-(x-X)*q+(y-B)*c],H=Y0-B,slabAt=(x,y)=>{const [u,v]=loc(x,y);return v<=.4&&(v>H&&Math.abs(u)<7.8||((u/7.8)**2+((v-H)/8)**2)<1&&v<=H)?[u,v]:null;};
  const slab=dx=>({b:[X-22,-34,X+22,0],at(x,y){const p=slabAt(x-dx,y);return p&&[.12-lean*.5,-.3,.9,p[0]/7.8,p[1]/H];}});
  return mould([
    [ell(-4,-8+d*.8,15,5.5),HAZE,.12,.35],
    [cutBy(back,{b:back.b,at:(x,y)=>y>-6+d*.9?1:null}),STONE,.16,.76,{steps:5,tex:courses(12,7,3)}],
    [back,MOSS,.4,.9,{tex:(nx,ny,nz,u,v,x,y)=>u<.35&&v<-.5+Math.sin(u*7+1)*.16?(hash(Math.floor(x/2),Math.floor(y/2),4)<.25?1:0):null}],
    [limb([[X-9,-7+d*.4],[X-3,-6+d*.3]],4.4,3.4),TIMBER,.15,.6],
    [slab(-2.8),STONE,.16,.26],
    [slab(0),BRONZE,.3,.46],
    [slab(0),STONE,.5,.64,{tex:(nx,ny,nz,u,v,x,y)=>{const [a,b]=loc(x,y),r=Math.hypot(a,b-H*.9);if(Math.abs(r-3.6)<.95)return null;if(Math.abs(b-H*.42)<1&&Math.abs(a)<4.6)return -3;return a<-6?1:hash(Math.floor(x/4),Math.floor(y/4),8)<.18?-1:0;}}],
    [[ell(X-4+lean*20,Y0-6,4,2.8),ell(X+lean*22,Y0-7.4,3.8,2.2)],MOSS,.45,.86],
    ...slit(X-4.4,-4.4,2.7),
  ]);
};
/** Thrown on its back: the wall it bears lies in the grass like a bowl, and what is soft in it is up. */
export const shellOver=(k=0)=>mould([
  ...kick([-13,-5,5,12],-14,k,TIMBER,.25,.7),
  [cutBy(ell(0,-12,17,12.4),{b:[-20,-30,20,0],at:(x,y)=>y<-12.4?1:null}),STONE,.1,.62,{steps:5,tex:courses(12,7,3)}],
  [ell(0,-12.6,16.4,3.8),HAZE,.05,.25],belly(0,-14.4,14.8,6,IVORY,.05,.78),
  [poly([15,0,13,-7,25,-5.4,26,0],[-.1,-.8,.5]),STONE,.35,.62,{tex:(nx,ny,nz,u,v)=>v>.6?-2:0}],
  [ell(-9,-1.4,6,2),MOSS,.2,.5],...slit(13.4,-12.4,1.6,0),
]);
/** The water skimmer: a hull with ribs, a wedge for a head, and oars that lift by turns.
 *  k: 0 it goes, 1 arched, its oars set, 2 thrown out flat along the ground. */
export const skim=(f=0,k=0)=>{
  const h=[-9,-9.6,-5.6][k],rx=[19,14.5,22][k],ry=[7,7.6,4.8][k],tip=[20,13,25][k],oar=(x,p)=>limb([[x,h+3],[x-3-p*2,h+(p>0?2:5)],[x-7-p*4,p>0?-4:-1.2]],1.8,1.5),s=ell(-2,h,rx,ry,k===1?-.16:-.05);
  return mould([
    [oar(-9,f?1:0),WATER,.1,.4],[oar(2,f?0:1),WATER,.1,.4],
    [s,WATER,.05,.74,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(((u*2.6+9)%1)-.5)<.13&&v<.2?-2:0}],
    [within(s,{b:s.b,at:(x,y)=>y>h+ry*.36?1:null}),VERDIGRIS,0,.3],[within(s,{b:s.b,at:(x,y)=>y>h+ry*.14&&y<=h+ry*.42?1:null}),BRONZE,.16,.46],
    [poly([-13,h-ry+2,-5,h-ry-([4,6,1][k]),7,h-ry+1.6],[-.5,-.6,.6]),VERDIGRIS,.3,.8],
    [poly([tip-13,h-5.4,tip-6,h-5,tip+3,h+1.4,tip+2,h+3.4,tip-12,h+4.6],[-.3,-.7,.65]),BRONZE,.12,.5,{tex:(nx,ny,nz,u,v)=>v>.62?-2:v<.24?1:0}],
    ...slit(tip-5.4,h-.6,2),
    [oar(-3,f?0:1),WATER,.3,.7],[oar(8,f?1:0),WATER,.3,.7],
  ]);
};
export const skimOver=(k=0)=>mould([
  ...kick([-10,-3,4,10],-8,k,WATER,.3,.8),
  [cutBy(ell(-1,-7.4,19,7.6),{b:[-22,-20,22,0],at:(x,y)=>y<-7.6?1:null}),WATER,.05,.5,{steps:4,tex:(nx,ny,nz,u)=>Math.abs(((u*2.6+9)%1)-.5)<.13?-2:0}],
  belly(-1,-8.4,16.6,4),[poly([13,-10,18,-9.6,24,-4,22,-1.6,13,-2.4],[-.2,-.5,.8]),BRONZE,.12,.44],...slit(17.4,-5.4,1.4),
]);
/** The hung bell. In it, asleep, whatever it is. open: 0 it hangs shut, 1 the crack in it is alight. */
export const hang=(open=0,down=0)=>{
  const T=down?-21:-28,q=y=>(y-T)/(-3-T),R=y=>q(y)<.24?7.4*Math.sqrt(Math.max(0,1-((.24-q(y))/.24)**2)):7.4+Math.max(0,q(y)-.3)**2*13.5;
  const body={b:[-15,T,15,-2],at(x,y){if(y<T+2||y>-3)return null;const u=x/R(y),v=q(y);return Math.abs(u)<1?[u,v<.24?-(.24-v)/.24*.8:.1,Math.sqrt(1-u*u),u,v]:null;}};
  const way=[[3.4,.2],[-.6,.36],[3,.5],[-1.6,.66],[1.4,.84]].map(([x,v])=>[x,T+v*(-3-T)]),split=limb(way,open?1.9:1.3,open?1.3:.9),in_=limb(way.map(([x,y])=>[x+.2,y]),1.05,.8);
  return mould([
    [cutBy(ell(0,T+.5,4.4,4.4),ell(0,T+.5,1.9,1.9)),BRONZE,.2,.62],
    [body,BRONZE,.06,.68,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(v-.31)<.04||Math.abs(v-.78)<.04?-2:0}],
    [body,VERDIGRIS,.2,.8,{tex:(nx,ny,nz,u,v,x)=>v>.4&&v<.72&&hash(Math.floor((x+40)/4),2,7)<.34||v>.86&&hash(Math.floor((x+40)/5),5,2)<.4?0:null}],
    [split,HAZE,0,.04,{flat:1}],open?[in_,...EYE]:[],
    [ell(0,-3,14.4,2.6),BRONZE,.12,.76],[ell(0,-2.6,11,1.5),HAZE,0,0,{flat:1}],[cap(0,-3,0,open?-.8:-1.6,2,2.4),TIMBER,.4,.9],
  ]);
};
/** The mole: earth with a snout and two spades of claws. */
export const mole=()=>mould([
  [ell(-6,-3,17,5),TIMBER,.05,.4,{tex:(a,b,c,d,e,x,y)=>hash(Math.floor(x/3),Math.floor(y/2),3)<.3?1:0}],
  [ell(-2,-11,13,11,.2),TIMBER,.12,.82,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x-y)/3),Math.floor((x+y*2)/6),5)<.22?-1:0}],
  [ell(8,-12,8,6.6,.18),TIMBER,.2,.95,{steps:5}],[cap(12,-11,19,-9.5,3.4,1.8),CLAY,.35,1],[cap(8.5,-14.5,11.4,-14,1.1),HAZE,0,0,{flat:1}],
  [limb([[2,-8],[8,-4],[12,-3]],3.4,3),TIMBER,.2,.7],...claws(12,-3,1),[limb([[-9,-6],[-14,-3]],3.4,3),TIMBER,.1,.5],...claws(-14,-2,-1),
]);
const claws=(x,y,s)=>[-2.6,0,2.4].map(d=>[cap(x+s*(1.4-Math.abs(d)*.3),y+d*.7,x+s*(6.6-Math.abs(d)*.7),y+d*1.05+.4,1.3,.8),IVORY,0,.34]);
export const moleOver=(k=0)=>mould([
  [cap(13,-9,19,-13,3.4,1.8),CLAY,.35,1],
  [ell(-1,-7.6,17,8.6),TIMBER,.08,.7,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x-y)/3),Math.floor((x+y*2)/6),5)<.2?-1:0}],
  belly(-1,-11.2,12,5.4,IVORY,.02,.6),[ell(10.4,-10.4,6.4,5.4),TIMBER,.2,.85],[cap(11,-13,13.6,-12,1.1),HAZE,0,0,{flat:1}],
  ...[[-10,0],[-3,1],[5,0]].map(([x,i])=>{const s=(i+k)&1?1:-1;return [limb([[x,-11],[x+s*2,-18]],3,2.4),TIMBER,.2,.8];}),
  ...[[-10,0],[-3,1],[5,0]].flatMap(([x,i])=>{const s=(i+k)&1?1:-1;return [-1.6,.6].map(d=>[cap(x+s*2+d,-18.6,x+s*3+d*1.8,-22.6,1.3,.9),IVORY,.1,.5]);}),
]);
/** The mound alone, 0 or 1 its two drawings: broken earth, and the end of a nose. dig: its back goes down into it. */
export const mound=(k=0,dig=0)=>mould([
  ...(dig?[[ell(-2,-8.5,12.4,9.4,.1),TIMBER,.12,.82,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x-y)/3),Math.floor((x+y*2)/6),5)<.22?-1:0}],[limb([[7,-7],[13,-9],[16,-5]],3.2,2.6),TIMBER,.2,.7]]:[[cap(11,-4.6,16.4,-4.4,2.6,1.7),CLAY,.5,1]]),
  [ell(-1,-1,16,8-k),TIMBER,.1,.75,{steps:5,tex:(a,b,c,d,e,x,y)=>{const h=hash(Math.floor((x+k*3)/3),Math.floor(y/2),6);return h<.22?-1:h>.86?1:0;}}],
  [[ell(-9+k*2,-5,3,2.2),ell(5-k,-7+k,3.4,2.4)],TIMBER,.35,.9],[ell(10,-3,2.6,1.8),STONE,.3,.6],
  [[ell(-3+k,-8.6+k,3,2.2),ell(-12+k,-3.4,2.4,1.8),ell(9-k*2,-6,2.2,1.7)],TIMBER,.6,1],
]);
/** The seed pod: a bulb of dry husks standing in the earth, a muzzle at its top, and the seed alight in the split of its side.
 *  s: 0 it stands, 1 swollen, -1 spent, its muzzle down. */
export const pod=(s=0)=>{
  const H=[20,23,15][s<0?2:s],w=[9.4,12,8.8][s<0?2:s],bulb=lathe(-1,-H,1,q=>2.6+(w-2.6)*Math.sin(Math.min(1,q/.7)*Math.PI/2)**1.6-(q>.7?(q-.7)*9:0),s<0?-.1:.04),
    neck=s<0?[[0,-13],[4,-18],[10,-15],[12,-10]]:s?[[0,-20],[2,-25],[7,-28]]:[[0,-17],[1.6,-22],[6,-25]],[ex,ey]=neck.at(-1),[px,py]=neck.at(-2),a=Math.atan2(ey-py,ex-px);
  const husk=(x0,x1,y1,l,h)=>[poly([x0-3,0,x0+3,0,x1+1.4,y1+3,x1,y1],[x1<x0?-.5:.3,-.5,.7]),CLAY,l,h];
  return mould([
    [[...Array(4).keys()].map(i=>ell(-10+i*6.6,.4,4.4,2.4)),TIMBER,.15,.55],
    husk(-7,-14,-13,.1,.6),husk(7,13,-11,.05,.45),
    [limb(neck,4,3.2),MOSS,.12,.6],
    [bulb,CLAY,.02,.95,{steps:5,tex:(nx,ny,nz,u,q)=>Math.abs(((Math.asin(Math.max(-1,Math.min(1,u)))*1.9+9)%1)-.5)<.13?-2:0}],
    [bulb,MOSS,.2,.62,{tex:(nx,ny,nz,u,q)=>q<.3+Math.sin(u*7)*.09?0:null}],
    [ell(ex+Math.cos(a)*1.6,ey+Math.sin(a)*1.6,2.8,5.6,a),RUST,.05,.55],[ell(ex+Math.cos(a)*2.6,ey+Math.sin(a)*2.6,1.7,3.7,a),...SOCKET],
    s<0?[ell(3.6,-7,1.5,3.6),HAZE,0,.05,{flat:1}]:[ell(3.6,-H*.46,s?3.8:2.8,s?6.6:5),HAZE,0,.05,{flat:1}],s<0?[]:[ell(3.8,-H*.44,s?2.5:1.6,s?4.4:3),...EYE],
    husk(-4,-9,-9,.25,.85),husk(4,8,-7,.2,.7),
  ]);
};
/** The moth of the air: wings of worn velvet with a ring of gold in each. a: how high the wings stand, -1..1; c: folded back for the throw. */
export const moth=(a=0,c=0)=>{
  const by=-11;if(c)return mould([
    [poly([5,by+1,-2,by+4,-19,by+11,-14,by+4,-16,by+1,-4,by-1],[-.1,.3,.8]),STONE,.08,.4],
    [cap(-1,by+2,-12,by+5,3,1.2),TIMBER,.2,.6],
    [poly([7,by,0,by-7,-11,by-15,-22,by-19,-19,by-11,-21,by-6,-13,by-3,-11,by+2,2,by+3],[-.4,-.7,.55]),STONE,.3,.76,{tex:(nx,ny,nz,u,v,x,y)=>y<by-6.6+(x-1)*.68+2?1:Math.abs(((x+y*.35)/6.4%1+1)%1-.5)<.1?-2:0}],
    [ell(-9.6,by-6,3.4,3),GOLD,.1,.5],[ell(-9.6,by-6,1.7,1.6),HAZE,0,.1,{flat:1}],
    [ell(4,by,4.6,4.4),IVORY,.02,.5],[limb([[7,by-3],[4,by-9],[-1,by-12]],1.2,1),BRONZE,.4,.7],[ell(8.4,by+.6,3.6,3.2),TIMBER,.25,.75],...slit(9.6,by+.5,1),
  ]);
  const wing=(s,k)=>{const y=by-2-a*8*k,x=s*13*k;return [ell(x*.78,y,9.6*k,6.2*k,s*(-a*.55)),ell(s*8*k,by+4-a*1.5,6.2*k,4.6*k,s*(.5-a*.3))];};
  const eyeAt=s=>[s*13*.78,by-2-a*8];
  return mould([
    ...[-1,1].map(s=>[wing(s,1)[1],STONE,.14,.5,{tex:(nx,ny,nz,u,v)=>u*u+v*v>.72?-2:0}]),
    ...[-1,1].map(s=>[wing(s,1)[0],STONE,.3,.82,{steps:5,tex:(nx,ny,nz,u,v)=>u*u+v*v>.8?-4:Math.abs(u*u+v*v-.5)<.06?-1:0}]),
    ...[-1,1].map(s=>[ell(...eyeAt(s),3.2,2.8),GOLD,.1,.5]),...[-1,1].map(s=>[ell(...eyeAt(s),1.6,1.5),HAZE,0,.1,{flat:1}]),
    [ell(0,by+5,3,5.5),TIMBER,.25,.75,{tex:(a1,b,c1,u,v)=>Math.abs((v*3)%1)<.3?-1:0}],
    [[...limb([[-1,by-7],[-3,by-10],[-6,by-11]],1.1,1),...limb([[1,by-7],[3,by-10],[6,by-11]],1.1,1)],BRONZE,.4,.7],
    [ell(0,by-1,4.6,4.4),IVORY,.02,.5],[ell(0,by-5,3.8,3),TIMBER,.25,.75],[cap(-1.4,by-4.8,1.4,by-4.8,1.7),...SOCKET],[cap(-1.2,by-4.8,1.2,by-4.8,1),...EYE],
  ]);
};
/** The glasswing: a heron's beak, and wings one sees the sky through. a: the wings' height; dive: nose first (drawn pointing right and down). */
export const glass=(a=0,dive=0)=>{
  const vein=(p,q,r,u,v)=>Math.abs(((u*1.7+v*.5)%1)-.5)<.09?-2:0,edge=[-.3,-.7,.6];
  if(dive)return mould([
    [poly([-18,-18,-11,-19,2,-10,-3,-6],[.2,.3,.8]),FROST,0,.3],
    [cap(-4,-15,6,-6,3.2,3.4),FROST,.04,.6],[within(cap(-4,-15,6,-6,3.2,3.4),{b:[-20,-30,20,0],at:(x,y)=>y-x*.9>-10?1:null}),VERDIGRIS,.05,.4],
    [poly([-14,-29,-6,-27,4,-13,-3,-10],edge),FROST,.1,.62,{tex:vein}],[limb([[3,-13],[-6,-27],[-14,-29]],1.5,1.1),FROST,.36,.72],
    [cap(6,-6,12.4,-1,2.2,1.2),BRIAR,.35,.85],...slit(4.4,-8.6,1)]);
  const y=-11,W=(k,lo,hi)=>poly([k,y-1,k-6,y-3-a*9,k-14,y-2-a*13,k-12,y+1-a*7,k-7,y+2-a*4,k-2,y+3],[lo,-.6,.6]);
  return mould([
    [poly([5,y-2,4,y-5-a*8,-2,y-3-a*13,-3,y-a*5,0,y+2],[.3,.2,.8]),FROST,0,.34],
    [cap(-16,y+3,-4,y+1.4,1.4,2.6),FROST,.02,.4],[cap(-5,y+.5,6,y-.5,3.8,3.6),FROST,.04,.62],[ell(9,y-2.4,4,3.6),FROST,.1,.66],
    [within(cap(-5,y+.5,6,y-.5,3.8,3.6),{b:[-20,-30,20,0],at:(x,Y)=>Y>y+1.4?1:null}),VERDIGRIS,.05,.36],
    [W(-3,-.4),FROST,.1,.64,{tex:vein}],[limb([[-3,y-1],[-9,y-3-a*9],[-17,y-2-a*13]],1.6,1.1),FROST,.36,.72],
    [cap(12,y-2,20,y-.6,2.1,1.1),BRIAR,.35,.85],...slit(9.6,y-3,1),[limb([[6,y-5],[2,y-8]],1.4,1),FROST,.35,.8],
  ]);
};
/** The bellowbloom: a wide pleated bag that lies along the ground and opens in a horn; the wind lives in it. s: 0 it breathes, 1 full, -1 blown out. */
export const bellow=(s=0)=>{
  const [bx,by,rx,ry]=s<0?[-5,-5,14,5]:s?[-6,-12,15,12.4]:[-5,-9,14,9],my=s<0?-10:-17,mr=s<0?5:s?8:7,mx=s<0?15:16,leaf=(x0,x1,y1,l,h)=>[limb([[x0,0],[(x0+x1)/2,y1-3],[x1,y1]],3,1.1),MOSS,l,h];
  const horn={b:[2,my-mr-1,mx+1,my+mr+8],at(x,y){const q=(x-3)/(mx-3);if(q<0||q>1)return null;const c=by+(my-by)*Math.sin(q*Math.PI/2),r=3.6+(mr-3.6)*q**2.2,v=(y-c)/r;return Math.abs(v)<1?[-.35*q,v,Math.sqrt(1-v*v),q,v]:null;}};
  return mould([
    leaf(-8,-22,-4,.1,.5),leaf(8,19,-4,.1,.45),
    [ell(bx,by,rx,ry),VERDIGRIS,.02,.8,{steps:5,tex:(nx,ny,nz,u,v)=>{const p=((Math.asin(Math.max(-1,Math.min(1,u)))*2.4+.2+9)%1);return p<.2?-3:p<.4?1:0;}}],
    [horn,FROST,.06,.6,{steps:4,tex:(nx,ny,nz,q)=>Math.abs(((q*3.2)%1)-.5)<.12?-1:0}],
    [ell(mx,my,3.4,mr+1.4,.06),FROST,.3,.74],[ell(mx+.9,my,2,mr-.7,.06),HAZE,.02,.2,{flat:1}],
    leaf(-3,-15,-2.6,.3,.8),leaf(4,14,-2.6,.25,.7),[[...Array(3).keys()].map(i=>ell(-9+i*7,-1,4.6,2.4)),MOSS,.25,.65],
  ]);
};
/** The gloom moth of the night: a hood with nobody in it, and what is left of a cloak for wings; one cold eye.
 *  a: how high it holds them, -1..1; c: folded to strike; s: at rest. */
export const gloom=(a=0,c=0,s=0)=>{
  const by=-13,B=[0xa5d7bd,0xe6fff0];
  const hood=[
    [limb([[-2,by-5],[-5,by-9],[-9,by-10]],1.2,1),HAZE,.55,.95],[limb([[4,by-5],[7,by-9],[11,by-10]],1.2,1),HAZE,.5,.85],
    [[ell(1,by,6.2,6.6),poly([-3,by-4,2,by-9,6,by-3],[-.5,-.6,.6])],HAZE,.2,.9,{steps:5}],[ell(1.8,by+.8,4.2,4.8),HAZE,0,.04,{flat:1}],[ell(2,by+.6,1.9,2.3),B,0,1,{glow:1,steps:1}]];
  const plume=(x0,y0,x1,y1,r,lo,hi)=>[limb([[x0,y0],[(x0+x1)/2+(x1-x0)*.06,(y0+y1)/2-2],[x1,y1]],r,1.7),HAZE,lo,hi,{steps:4}];
  if(c||s)return mould([
    ...[-7,-3.5,0,3.5,7.5].map((x,i)=>plume(x*.6,by+1,x*(c?.9:1.15),by+(c?13:11)+(i%2?-3:0),3.4,.08+.03*(i%2),.54-.03*i)),
    [ell(0,by+3,8,5.5),HAZE,.14,.74,{steps:4}],...hood]);
  const wing=k=>{
    const n=[-.35*k,-.45,.8],up=poly([k*2,by-2,k*8,by-6-a*6,k*20,by-9-a*9,k*21,by-3-a*8,k*16,by-2-a*5,k*18,by+3-a*4,k*12,by+2-a*2,k*11,by+7-a,k*3,by+5],n),low=poly([k*2,by+2,k*11,by+5-a,k*14,by+11-a*2,k*9,by+9,k*8,by+14,k*4,by+10,k,by+12],n);
    const fold=(nx,ny,nz,u,v,x,y)=>Math.abs(((Math.atan2(y-by+3,k*x+2)*3.1+9)%1)-.5)<.1?-2:0;
    return [[low,HAZE,.06,k<0?.4:.28,{tex:fold}],[up,HAZE,.12,k<0?.62:.42,{tex:fold}],[limb([[k*2,by-2],[k*8,by-6-a*6],[k*20,by-9-a*9]],1.7,1.1),HAZE,.45,k<0?.92:.72]];};
  return mould([...wing(1),...wing(-1),...[-2.4,2.6].map((x,i)=>plume(x*.8,by+3,x*1.4,by+12-i*3,3,.08,.46)),...hood]);
};
/** Every drawing of every creature, by the names the game calls them (art.js). */
const DRAW={
  CRAWLER_T:()=>crawler(0),CRAWLER_C:()=>crawler(1),CRAWLER_L:()=>crawler(2),SHELL_T:()=>shell(0),SHELL_C:()=>shell(1),SHELL_L:()=>shell(2),SHELL_F:()=>shellOver(0),SHELL_G:()=>shellOver(1),
  SKIM_A:()=>skim(0),SKIM_B:()=>skim(1),SKIM_C:()=>skim(0,1),SKIM_L:()=>skim(0,2),SKIM_F:()=>skimOver(0),SKIM_G:()=>skimOver(1),
  HANG_A:()=>hang(0),HANG_B:()=>hang(1),HANG_C:()=>hang(1,1),
  MOLE_M:()=>mound(0),MOLE_N:()=>mound(1),MOLE_D:()=>mound(0,1),MOLE_A:()=>mole(),MOLE_F:()=>moleOver(0),MOLE_G:()=>moleOver(1),
  POD_A:()=>pod(0),POD_B:()=>pod(1),POD_C:()=>pod(-1),BELLOW_A:()=>bellow(0),BELLOW_B:()=>bellow(1),BELLOW_C:()=>bellow(-1),
  MOTH_A:()=>moth(.7),MOTH_M:()=>moth(0),MOTH_B:()=>moth(-.7),MOTH_C:()=>moth(0,1),
  GLASS_A:()=>glass(.7),GLASS_M:()=>glass(0),GLASS_B:()=>glass(-.7),GLASS_C:()=>glass(0,1),
  GLOOM_A:()=>gloom(.8),GLOOM_M:()=>gloom(.1),GLOOM_B:()=>gloom(-.6),GLOOM_C:()=>gloom(0,1),GLOOM_S:()=>gloom(0,0,1),
};
export const CREATURE_NAMES=Object.keys(DRAW);
const MADE=new Map(),EYES=new WeakMap();
/** One drawing, moulded the first time it is asked for. */
export function creature(name){let m=MADE.get(name);if(!m&&DRAW[name])MADE.set(name,m=DRAW[name]());return m;}
/** Where its light is, in units from its foot (facing right). */
export function eyeOf(m){
  let e=EYES.get(m);if(e)return e;let n=0,x=0,y=0;const R=m.runs;
  for(let k=0;k<R.length;k+=5)if(R[k+4]){n+=R[k+2];x+=(R[k]+R[k+2]/2)*R[k+2];y+=(R[k+1]+.5)*R[k+2];}
  EYES.set(m,e=n?[Math.round((x/n-m.w/2)*.75),Math.round((y/n-m.h)*.75)]:[0,-8]);return e;
}
