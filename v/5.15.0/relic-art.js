// What is given (v5.14, docs/decisions/0058): the relics that change how one moves, the seals, what the far keepers sent, the shards of light and the
// stone lanterns one rests at. Moulded like all else, but of the brightest tones of their stuffs: nothing that only stands about is as bright.
import { ell, cap, limb, poly, cutBy, within, lathe, mould, hash } from './mould.js';
import { STONE, MOSS, GOLD, WATER, HAZE, BRONZE, VERDIGRIS, RUST, TIMBER, FROST, IVORY, TOLL } from './ramps.js';
const mod=(a,m)=>((a%m)+m)%m,EMBER=[0x8e4b2c,0xb86b42,0xd88c4a,0xf2c680,0xffe6ad,0xfff4d2],DEW=[0x3b6664,0x6ea692,0xa5d7bd,0xc9ecd6,0xe6fff0];
const petal=(x0,y0,x1,y1,w,bend=0)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),c=dx/l,s=dy/l,m=w+Math.abs(bend)+1;return {b:[Math.min(x0,x1)-m,Math.min(y0,y1)-m,Math.max(x0,x1)+m,Math.max(y0,y1)+m],at(x,y){const X=x-x0,Y=y-y0,t=(X*c+Y*s)/l;if(t<0||t>1)return null;const n=-X*s+Y*c-Math.sin(t*Math.PI)*bend,R=w*Math.sin(Math.min(1,t*1.02)**.8*Math.PI*.96+.09);if(Math.abs(n)>=R)return null;const v=n/R;return [-s*v,c*v,Math.sqrt(1-v*v),t,v];}};};
const ring=(cx,cy,R,r,k=1)=>({b:[cx-R-r,cy-(R+r)*k-1,cx+R+r,cy+(R+r)*k+1],at(x,y){const X=x-cx,Y=(y-cy)/k,d=Math.hypot(X,Y),q=(d-R)/r;if(Math.abs(q)>=1)return null;return [X/d*q,Y/d*q,Math.sqrt(1-q*q),Math.atan2(Y,X),q];}});
const vane=(nx,ny,nz,u,v)=>Math.abs(v)<.16?1:Math.abs(mod(u*7+Math.abs(v)*1.6,1)-.5)<.14?-1:0;
/** A seal: a frame of old gold, cut to a point above and below, and a stone let into it. */
const seal=sign=>[[poly([0,-26,8.6,-19,8.6,-9,0,-2,-8.6,-9,-8.6,-19],[-.2,-.2,.9]),BRONZE,.3,.92,{tex:(nx,ny,nz,u,v)=>u+v<.62?1:u+v>1.4?-2:0}],[poly([-2.6,-20.6,2.6,-20.6,6,-17,6,-11,2.6,-7.4,-2.6,-7.4,-6,-11,-6,-17]),HAZE,.04,.04,{flat:1}],
  ...sign,[[ell(0,-25.4,1.8,1.6),ell(-8,-14,1.5,1.5),ell(8,-14,1.5,1.5)],GOLD,.4,1],[limb([[0,-3.4],[0,0]],1.7,1.1),BRONZE,.3,.8]];
const DRAW={
  // the splinter of a bell that still rings: cut to a hand bell, a band of signs round it
  RELIC_BELL:()=>[[cutBy(ell(0,-22,3.4,3.2),ell(0,-22,1.5,1.4)),GOLD,.2,.9],[lathe(0,-20,-3,q=>q<.14?2+q*24:q<.72?5.4+(q-.14)*4.6:8+(q-.72)*11),BRONZE,.22,1,{steps:6,tex:(nx,ny,nz,u,q)=>q>.44&&q<.56?-3:q>.56&&q<.7?1.5:q>.9?1:0}],[ell(0,-2.8,8.4,1.6),HAZE,0,.05,{flat:1}],[ell(0,-1.8,2.2,2),EMBER,.4,1,{glow:1}]],
  // the heart of a root: roots that closed about an ember
  RELIC_HEART:()=>[[limb([[.6,-6],[.4,-2.6],[-1.2,0]],1.7,.8),TIMBER,.2,.7],
    [[ell(-5,-16,5.2,5.4),ell(5,-16,5.2,5.4),poly([-10,-14.6,-4,-17.4,0,-15.6,4,-17.4,10,-14.6,5.4,-7.6,0,-2.8,-5.4,-7.6])],EMBER,.4,.4,{glow:1,flat:1,tex:(nx,ny,nz,u,v,x,y)=>{const d=Math.hypot(x+1.4,(y+13)*.9);return d<3?3:d<5.4?2:d<7.6?.6:-1;}}],
    ...[[[[-10,-12.6],[-4,-9.6],[1.6,-5.4]],1.15,1.15,.8],[[[8.6,-10],[5,-6.6],[0,-2.6]],1.3,1.3,.5],[[[0,-17.6],[1.8,-14.6],[5.6,-12.6],[10,-14]],1.15,1.15,.7]].map(([P,a,b,h])=>[limb(P,a,b),TIMBER,h*.6,h*.6,{flat:1}]),
    [limb([[0,-16],[.6,-19],[0,-22]],1.4,1.2),TIMBER,.3,.8],[petal(-.2,-21,6,-24.6,2.4,-.8),MOSS,.4,.9]],
  // a leaf of the oldest tree, wide enough to hang from
  RELIC_LEAF:()=>[[petal(-10,-3,12,-23,8.4,-2.4),MOSS,.16,.8,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(v)<.17?3:Math.abs(mod(u*4.4-Math.abs(v)*1.5,1)-.5)<.2?(v<0?-1.7:1.7):0}],[limb([[-13,0],[-10,-3],[-5,-7.6]],1.4,1),BRONZE,.3,.8],[[ell(4,-15.6,1.4,1.4),ell(-2,-11,1.1,1.1)],DEW,.9,1,{glow:1}]],
  // an anklet with two feathers laid back by the wind
  RELIC_WIND:()=>[[petal(1,-10,-15,-22,3.8,2.6),IVORY,.12,.6,{steps:4,tex:vane}],[petal(2,-8,-16,-14,3.6,2),IVORY,.2,.82,{steps:4,tex:vane}],[petal(2,-6,-13,-6.6,2.9,1.4),IVORY,.08,.5,{steps:4,tex:vane}],[ring(5,-7.4,6.2,2.3,.86),BRONZE,.06,.9,{steps:5,tex:(nx,ny,nz,a)=>Math.abs(mod(a*5/Math.PI,1)-.5)<.16?-3:0}],[ell(1.4,-10.6,2.4,2.4),DEW,.5,1,{glow:1}]],
  // two wings of dawn on one clasp
  RELIC_WINGS:()=>[...[-1,1].flatMap(k=>[[petal(k*3,-6,k*15,-24,4,-k*3),GOLD,k<0?.1:.02,k<0?.9:.7,{steps:5,tex:(nx,ny,nz,u,v)=>u>.62?1.6:u<.3?-2:-.6}],[petal(k*3,-5,k*16,-15.4,3.8,-k*2.4),IVORY,k<0?.06:0,k<0?.66:.5,{steps:4,tex:(nx,ny,nz,u,v)=>u>.62?2:u<.34?-2:0}],[petal(k*2.6,-4,k*12.6,-7.4,3.2,-k*1.6),STONE,k<0?.26:.14,k<0?.72:.56,{steps:4,tex:(nx,ny,nz,u)=>u>.66?1.4:-1}]]),[poly([-4.4,-8.6,0,-6.4,4.4,-8.6,3.4,-2.6,0,0,-3.4,-2.6],[-.2,-.2,.9]),BRONZE,.1,.7,{steps:4}],[ell(0,-5,1.7,1.7),DEW,.7,1,{glow:1}]],
  // a pipe of salt reed, bound with thread
  GIFT_REED:()=>[[cap(-11.4,-3.4,11.4,-13.4,3.1,2.7),GOLD,.1,.86,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(u-.3)<.03?-3:u>.93?-1:0}],[[.42,.62,.82].map(q=>{const X=Math.round(-11.4+22.8*q),Y=Math.round(-3.4-10*q);return beam(X-1,Y-1,X+1,Y+1);}),HAZE,0,.05,{flat:1,tex:()=>0}],[ell(-11.8,-3.2,1.3,2.3,-.43),HAZE,.02,.1,{flat:1}],[[cap(-7.2,-8.2,-5.2,-2.8,1),cap(-9.6,-7.2,-7.6,-1.8,1)],RUST,.4,1]],
  // a flask in which the first thaw is kept
  GIFT_DEW:()=>[[ell(0,-7,7.4,7),FROST,.3,.86,{steps:5,tex:(nx,ny,nz,u,v)=>Math.hypot(u,v)<.8&&v<-.16?-3:0}],[within(ell(0,-7,6,5.6),{b:[-7,-8.4,7,0],at:(x,y)=>y>-8+Math.sin(x*.8)*.7?1:null}),DEW,.3,1,{glow:1,steps:4}],[lathe(0,-17,-12.6,q=>q<.24?3.4:2.4),FROST,.36,.95],[lathe(0,-21,-16.4,q=>2.8-q*.5),TIMBER,.4,1],[limb([[-4.6,-10.4],[-5,-7]],.9),[0xeae3c5,0xffffff],0,1,{flat:1}],[limb([[-3,-15],[0,-14],[3,-15]],.8),RUST,.3,.8]],
  // a pouch of mint seed, one of them already awake
  GIFT_SEEDS:()=>[[ell(0,-6.6,8,6.6),MOSS,.16,.72,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(mod(u*2.6+v*.5,1)-.5)<.1?-1.6:0}],[poly([-4,-12,-6,-17,-2,-15,0,-17.6,3,-15,6,-16.8,4,-12]),MOSS,.2,.7],[beam(-5,-14,5,-11),GOLD,.8,.8,{flat:1}],[limb([[0,-15],[1,-19],[0,-21]],1,.8),MOSS,.6,.9],[petal(0,-20,6,-24.6,2.5,-1),MOSS,.6,1],[petal(0,-20,-5,-24,2.2,1),MOSS,.5,.9],[[ell(-2,-6,1.2,1.5),ell(2.4,-4.6,1.1,1.3)],DEW,.8,1]],
  SEAL_LEAF:()=>seal([[petal(-2.4,-8.6,2.6,-19.6,3,-.6),MOSS,.5,.5,{flat:1,tex:(nx,ny,nz,u,v)=>v<0?3:0}]]),
  SEAL_TIDE:()=>seal([[[-16,-10.6].flatMap(y=>[beam(-5,y,0,y+2),beam(0,y-2,5,y)]),DEW,.75,.75,{flat:1}]]),
  // a shard of light: cut in planes, the one to the left brightest
  SHARD:()=>[[poly([-.6,-13,-4.6,-6.4,-.8,0,.2,-5.6]),EMBER,.85,.85,{flat:1,glow:1}],[poly([-.6,-13,.2,-5.6,-.8,0,4.6,-4.6,3.4,-9.4]),EMBER,.62,.62,{flat:1,glow:1}],[poly([-.6,-13,-2.6,-7.8,.2,-5.6,3.4,-9.4]),EMBER,1,1,{flat:1,glow:1}],[poly([.2,-5.6,-.8,0,4.6,-4.6]),EMBER,.42,.42,{flat:1,glow:1}]],
  // the splinters that ring under a tread
  CHIME:()=>{const wall=q=>[-7-q*2.4,1+q*4+Math.max(0,q-.62)**1.4*17],crack=[[-3.4,-17],[-1.2,-13.4],[-4,-9.6],[-.6,-5.4],[-2.4,-.6]];return [[poly([7,0,9.4,-5.4,12.4,-3.4,13,0],[.3,-.4,.8]),TOLL,.1,.6],
    [{b:[-10,-23,13,0],at(x,y){const q=(y+22)/22;if(q<0||q>1)return null;const [l,r]=wall(q);if(x<l||x>r||y<-21.4+(x+7)*.9+(hash(Math.floor(x/3),1,4)-.5)*3)return null;const u=(x-l)/(r-l)*2-1,flare=q>.7?-.5:0;return [u*.85-.1,flare,.7,u,q];}},TOLL,.16,1,{steps:5,tex:(nx,ny,nz,u,q)=>Math.abs(q-.5)<.035||Math.abs(q-.74)<.035?1.4:Math.abs(q-.57)<.035||Math.abs(q-.81)<.035?-1.4:q>.94?-1:0}],
    [limb(crack,1.9,1.3),EMBER,.1,.2,{flat:1}],[limb(crack,1.05,.95),EMBER,.8,1,{flat:1,glow:1}]];},
  MEMORY:()=>[[ring(0,-8,6.4,1.75),DEW,.2,.8,{steps:4,tex:(nx,ny,nz,a)=>Math.abs(a+.85)<.5?null:0}]],
  // the stone lantern one rests at
  REST_LANTERN:()=>[[lathe(0,-6,0,q=>7.6+q*3.6),STONE,.1,.52,{steps:4}],[lathe(0,-22,-5,q=>q<.12?5.4:q>.86?5.4:3.4+Math.sin(q*Math.PI)*-.5),STONE,.1,.52,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor(x/2),Math.floor(y/3),6)<.12?-1:0}],[plate(-9,-25,9,-21,1.4),STONE,.14,.6],
    [plate(-7,-40,7,-25,1.2),STONE,.1,.46],[plate(-4.4,-38,4.4,-26.6,0),EMBER,.5,.5,{flat:1,glow:1,tex:(nx,ny,nz,u,v)=>{const d=Math.hypot((u-.5)*1.7,v-.6);return d<.24?2.4:d<.46?1.6:0;}}],[[beam(-.8,-38,.8,-26)],STONE,.1,.3,{tex:()=>null}],
    [poly([-12.6,-39,-9.4,-43,-3.6,-47.6,3.6,-47.6,9.4,-43,12.6,-39,11,-38,-11,-38],[-.3,-.6,.75]),STONE,.14,.6,{tex:(nx,ny,nz,u,v,x)=>v>.8?-3:x>3+v*5?-3:Math.abs(mod(x+(x<0?1:-1)*v*4+50,5)-2.5)<.5?-1:0}],[lathe(0,-52,-47,q=>1.2+Math.sin(q*Math.PI)*2),STONE,.16,.6],[[ell(-6,-44.6,3.4,1.5),ell(-8,-24.6,3,1.2)],MOSS,.4,.8]],
};
function plate(x0,y0,x1,y1,e=2){return {b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const l=x-x0,r=x1-x,t=y-y0,b=y1-y,m=Math.min(l,r,t,b),n=m<e?(m===t?[-.1,-.95,.3]:m===b?[.1,.9,.3]:m===l?[-.9,-.2,.4]:[.9,.2,.4]):[-.15,-.25,.95];return [...n,(x-x0)/(x1-x0),(y-y0)/(y1-y0)];}};}
function beam(x0,y0,x1,y1){return {b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const v=(y-y0)/(y1-y0)*2-1;return [0,v,Math.sqrt(Math.max(0,1-v*v)),(x-x0)/(x1-x0),v];}};}
export const RELIC_NAMES=Object.keys(DRAW);
const MADE=new Map();
/** One thing by its name, cut to what is seen of it: it hangs and stands by its middle, in the world as in the page. @returns {w,h,runs} px */
export function relic(name){let m=MADE.get(name);if(!m&&DRAW[name])MADE.set(name,m=trimmed(coarse(mould(DRAW[name]()))));return m;}
/** The grain of the garden: every tone lies in patches of two px by two and more, at any place. What is finer takes the tone beside it;
 *  what sticks out by a single px is cut (three reviews saw a finer picture than the stone under it). */
function coarse({w,h,runs:R}){
  let G=new Array(w*h).fill(null);for(let k=0;k<R.length;k+=5)for(let i=0;i<R[k+2];i++)G[R[k+1]*w+R[k]+i]=R[k+3]*2+R[k+4];
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?null:G[y*w+x],firm=(x,y,same)=>[[0,0],[-1,0],[0,-1],[-1,-1]].some(([a,b])=>[[0,0],[1,0],[0,1],[1,1]].every(([c,d])=>same(at(x+a+c,y+b+d))));
  for(let n=0;n<2;n++)G=G.map((c,i)=>c!==null&&firm(i%w,Math.floor(i/w),v=>v!==null)?c:null);
  for(let n=0;n<4;n++)G=G.map((c,i)=>{
    const x=i%w,y=Math.floor(i/w);if(c===null||firm(x,y,v=>v===c))return c;
    const votes=new Map();for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const v=at(x+a,y+b);if(v===null||!a&&!b)continue;const k=(a&&b?1:2)*(firm(x+a,y+b,q=>q===v)?2:1);votes.set(v,(votes.get(v)||0)+k);}
    return [...votes].sort((p,q)=>q[1]-p[1]||p[0]-q[0])[0]?.[0]??c;
  });
  const runs=[];for(let j=0;j<h;j++)for(let i=0;i<w;){const c=G[j*w+i];if(c===null){i++;continue;}let n=1;while(i+n<w&&G[j*w+i+n]===c)n++;runs.push(i,j,n,Math.floor(c/2),c%2);i+=n;}
  return {w,h,runs};
}
function trimmed({w,h,runs:R}){
  let x0=w,x1=0,y0=h;for(let k=0;k<R.length;k+=5){x0=Math.min(x0,R[k]);x1=Math.max(x1,R[k]+R[k+2]);y0=Math.min(y0,R[k+1]);}
  if((x1-x0)%2)x1++;const runs=R.slice();for(let k=0;k<runs.length;k+=5){runs[k]-=x0;runs[k+1]-=y0;}
  return {w:x1-x0,h:h-y0,runs};
}
