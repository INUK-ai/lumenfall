// What the works of the garden are made of (v5.13, docs/decisions/0057), moulded and lit like the creatures and the things that stand about:
// pinwheels of verdigris, water wheels, grilles, a raft, the dawn flowers. works-art.js puts them in their places and adds what gives light.
// Sizes are px of the picture. A thing that turns is drawn once for each of its poses and lit in each: it is never one drawing turned round.
import { ell, cap, limb, poly, cutBy, within, lathe, mould, hash } from './mould.js';
import { STONE, MOSS, HAZE, BRONZE, VERDIGRIS, TIMBER, IVORY, TOLL, WOOD } from './ramps.js';
import { rampFrom } from './engine/pixelcore.js';
const TAU=Math.PI*2,mod=(a,m)=>((a%m)+m)%m,rnd=s=>{let k=0;return (a=0,b=1)=>a+(b-a)*hash(++k*7+3,s*31+11,s+5);};
/** The bronze that works: browner and duller than the lanterns'. */
const CAST=rampFrom([0x17110d,0x2b2019,0x523c2a,0x7a5b3e,0x9c8160],9);
const SAIL=rampFrom([0x12302e,0x285850,0x3d7166,0x6ea692,0xa5d7bd],9);
const LEAF=rampFrom([0x0e2527,0x1f4a44,0x3f6f5a,0x6ca676],8),PETAL=rampFrom([0x1b3f42,0x2f625f,0x47847c,0x8eaa8a,0xc9ecd6],10),CLOTH=rampFrom([0x2f3f3b,0x55655e,0x808b79,0xa6a58f,0xc3bd9f],8);
const worn=(s,q=.13)=>(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x+200)/3),Math.floor((y+200)/2),s)<q?-1:0,both=(...f)=>(...a)=>f.reduce((n,g)=>n+(g(...a)||0),0);
const stud=(x,y,r=1.5)=>[ell(x,y,r,r),CAST,.55,1,{steps:2}];
/** A flat thing with a turned edge. */
const plate=(x0,y0,x1,y1,e=2)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const l=x-x0,r=x1-x,t=y-y0,b=y1-y,m=Math.min(l,r,t,b),n=m<e?(m===t?[-.1,-.95,.3]:m===b?[.1,.9,.3]:m===l?[-.9,-.2,.4]:[.9,.2,.4]):[-.15,-.25,.95];return [...n,(x-x0)/(x1-x0),(y-y0)/(y1-y0)];}});
const rod=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const u=(x-x0)/(x1-x0)*2-1;return [u,0,Math.sqrt(Math.max(0,1-u*u)),u,(y-y0)/(y1-y0)];}});
const beam=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const v=(y-y0)/(y1-y0)*2-1;return [0,v,Math.sqrt(Math.max(0,1-v*v)),(x-x0)/(x1-x0),v];}});
const KEEP=new Map(),kept=(name,fn)=>(...a)=>{const k=name+a.join();let m=KEEP.get(k);if(!m)KEEP.set(k,m=fn(...a));return m;};

// ---- what turns. The hub lies `mid` px over the foot of the drawing
export const VANE={n:6,mid:18},MILL={n:6,mid:25};
/** Four sails of beaten verdigris, each a scoop bent the same way: the hollow of it dark, its lip bright. In the wind (`on`) they shine. */
export const vane=kept('vane',(k,on)=>{
  const a0=k/VANE.n*Math.PI/2,cy=-VANE.mid,R=15.4;
  const sail=j=>({b:[-R,cy-R,R,cy+R],at(x,y){
    const Y=y-cy,d=Math.hypot(x,Y);if(d<3||d>R)return null;
    const q=mod(Math.atan2(Y,x)-a0-j*Math.PI/2+d*.075,TAU),w=(d<6?3.6+(d-3)*1.1:d>12.5?7-(d-12.5)*1.3:7)/d;if(q>w)return null;
    const u=q/w,t=Math.atan2(Y,x)+Math.PI/2,s=(u-.35)*1.7;return [Math.cos(t)*s,Math.sin(t)*s,.75,u,d/R];
  }});
  return mould([...[0,1,2,3].map(j=>[sail(j),SAIL,on?.2:.04,on?1:.56,{steps:5,tex:(nx,ny,nz,u,v)=>u<.17?on?2:1:u>.84?-2:v>.9?-1:0}]),
    ...[0,1,2,3].map(j=>{const a=a0+j*Math.PI/2+.12;return [cap(0,cy,Math.cos(a)*8,cy+Math.sin(a)*8,1.1,.8),CAST,.3,.8];}),[ell(0,cy,4,4),CAST,.1,.95,{steps:4}],[ell(-.8,cy-.8,1.2,1.2),CAST,.95,1]]);
});
/** What it stands on: a rod in a turned foot; or, on a wall, a rose of bronze behind it. */
export const vaneFoot=kept('vaneFoot',h=>mould([[rod(-1.5,-h,1.5,0),CAST,.1,.62],[lathe(0,-9,0,q=>q<.25?3:q<.5?2.2:2.2+(q-.5)*9),CAST,.08,.8],[ell(0,-10,2.6,1.6),CAST,.3,.9]]));
export const vaneRose=kept('vaneRose',()=>mould([[ell(0,-VANE.mid,6.6,6.6),CAST,.02,.4,{tex:(nx,ny,nz,u,v)=>Math.hypot(u,v)>.72?1:Math.abs(mod(Math.atan2(v,u)*8/TAU,1)-.5)<.2?-1:0}]]));
/** A water wheel: a rim of two hoops, six spokes, six cups that hold. */
export const mill=kept('mill',(k,on)=>{
  const a0=k/MILL.n*Math.PI/3,cy=-MILL.mid,ring=(R,r)=>({b:[-R-r,cy-R-r,R+r,cy+R+r],at(x,y){const Y=y-cy,d=Math.hypot(x,Y),q=(d-R)/r;if(Math.abs(q)>=1)return null;return [x/d*q,Y/d*q,Math.sqrt(1-q*q),Math.atan2(Y,x),q];}});
  const A=[...Array(6).keys()].map(i=>a0+i*Math.PI/3);
  return mould([...A.map(a=>[cap(Math.cos(a)*4,cy+Math.sin(a)*4,Math.cos(a)*18,cy+Math.sin(a)*18,1.7,1.4),CAST,.08,.74]),
    [ring(17.6,2.5),CAST,.08,.86,{steps:5,tex:worn(k,.1)}],[ring(10.4,1.1),CAST,.05,.5],
    ...A.map(a=>{const b=a+.27,c=Math.cos(b),s=Math.sin(b),x=c*20.4,y=cy+s*20.4;return [cutBy(ell(x,y,4.3,3.4,b+Math.PI/2),ell(x+s*2.8,y-c*2.8,2.2,2)),SAIL,on?.2:.04,on?1:.54,{steps:4}];}),
    ...A.map(a=>stud(Math.cos(a)*17.6,cy+Math.sin(a)*17.6,1.2)),[ell(0,cy,5,5),CAST,.08,.9,{steps:4}],[ell(0,cy,2.1,2.1),VERDIGRIS,.1,.5]]);
});
/** Its trestle: two legs that lean together, a tie, two feet. h: from the hub to the ground. */
export const trestle=kept('trestle',h=>mould([[cap(-8,-1,-3,-h,2,1.6),CAST,.06,.6],[cap(8,-1,3,-h,2,1.6),CAST,.04,.4],[beam(-7,-9,7,-6.4),CAST,.08,.6],[[ell(-8.5,-1,4,2.2),ell(8.5,-1,4,2.2)],CAST,.1,.7]]));

/** What each wheel does is told by its pipe: one brings water up, one lets it down, one leads it away. h: from the hub to the ground. */
export const pipe=kept('pipe',(kind,h)=>{
  const fl=(x,y,w=9)=>[beam(x-w/2,y-1.6,x+w/2,y+1.6),CAST,.16,.86];
  if(kind==='fill')return mould([[rod(-24,-h-4,-18.6,0),VERDIGRIS,.02,.7,{steps:4,tex:worn(3,.15)}],[cutBy(limb([[-21.3,-h-3],[-21.3,-h-7],[-15,-h-8]],2.8,3.2)[1],{b:[0,0,1,1],at:()=>false}),VERDIGRIS,.05,.8],[ell(-13,-h-8,1.6,3),HAZE,0,.1,{flat:1}],fl(-21.3,-h+2),fl(-21.3,-3,11)]);
  if(kind==='drain')return mould([[beam(9,-9,26,-4),VERDIGRIS,.02,.7,{steps:4,tex:worn(3,.15)}],[ell(25,-6,4.6,4.4),VERDIGRIS,.08,.8],[rod(22,-4,28,0),VERDIGRIS,.02,.6],[beam(11,-10,14,-3),CAST,.16,.86]]);
  return mould([[beam(9,-9,62,-3.6),VERDIGRIS,.02,.7,{steps:4,tex:worn(3,.15)}],[ell(62,-6.3,2.4,4.6),CAST,.2,.9],[ell(62.6,-6.3,1.2,2.8),HAZE,0,.1,{flat:1}],...[12,34,54].map(x=>[beam(x,-10,x+3.6,-2.6),CAST,.16,.86])]);
});

// ---- what is shut
/** The grille of a shutter, h px high, that goes up into its hood: rods of verdigris, bands of bronze riveted over them, a flat bar at its foot: what is pointed hurts in this garden, and this does not. */
export const grille=kept('grille',(w,h)=>{
  const x0=-w/2,n=3,step=(w-2)/n,bars=[...Array(n).keys()].map(i=>x0+1+step*(i+.5)),bands=[];for(let y=-h+13;y<-13;y+=21)bands.push(y);
  return mould([...bars.map((b,i)=>[rod(b-1.9,-h,b+1.9,-2),VERDIGRIS,.02,.86,{steps:4,tex:worn(i+3,.16)}]),
    ...bands.flatMap(y=>[[plate(x0,y,x0+w,y+5,1.2),CAST,.1,.72,{tex:worn(y,.12)}],...bars.map(b=>stud(b,y+2.5,1.1))]),[plate(x0,-7,x0+w,0,1.4),CAST,.1,.8,{tex:worn(5,.12)}],...bars.map(b=>stud(b,-3.5,1.2))]);
});
/** The hood it goes into: a cast box under a lip, two brackets; its sockets are made where the studs are. */
export const hood=kept('hood',(w,sockets)=>{
  const x0=-w/2,n=sockets,at=[...Array(n).keys()].map(k=>(-n*3+1+k*6+2)*4/3);
  return mould([[[poly([x0,-4,x0+5,-4,x0+4,0,x0+1,0]),poly([-x0-5,-4,-x0,-4,-x0-1,0,-x0-4,0])],CAST,.05,.45],[plate(x0,-14,x0+w,-1.6),CAST,.12,.62,{tex:worn(2)}],[beam(x0-1.6,-17,x0+w+1.6,-12.6),CAST,.12,.96],[beam(x0,-3,x0+w,-.8),CAST,.05,.5],
    ...at.flatMap(x=>[[ell(x,-8,4.3,4.3),VERDIGRIS,.1,.8,{steps:3}],[ell(x,-8,2.7,2.7),HAZE,0,.1,{flat:1}]])]);
});
/** A grate in the ground over a shaft, w px between its cheeks. Shut, its slats lie over one another; open, they stand on edge. */
export const grate=kept('grate',(w,open)=>{
  const x0=-w/2,n=Math.round(w/8),s=w/n;
  return mould([[plate(x0-5,-16,-x0+5,0),CAST,.08,.6,{tex:worn(4)}],[plate(x0,-13,-x0,-2),HAZE,0,.05,{flat:1}],
    ...[...Array(n).keys()].map(i=>{const x=x0+s*i;return open?[poly([x+s*.5-.9,-13,x+s*.5+1.3,-13,x+s*.5+1.3,-2.6,x+s*.5-.9,-2.6],[-.4,-.4,.8]),VERDIGRIS,.1,.6,{tex:(nx,ny,nz,u,v)=>v<.2?1:0}]:[poly([x,-13,x+s+1.6,-13,x+s-.6,-2.4,x-2,-2.4],[-.25,-.6,.7]),VERDIGRIS,.02,.78,{tex:(nx,ny,nz,u,v)=>u<.16?1:u>.78?-2:v>.72?-1:0}];}),
    [beam(x0-5.6,-16.6,-x0+5.6,-12.4),CAST,.14,1,{tex:open?(nx,ny,nz,u,v,x)=>Math.abs(x)<w/2?null:0:(nx,ny,nz,u,v,x)=>Math.abs(x)<w/2-1?null:0}],[beam(x0-5,-3,-x0+5,0),CAST,.05,.5]]);
});
/** (v6.0) Where the wind comes out in the air: the mouth of a pipe, which nobody would take for a ledge. Its lip is round and dark, and
 *  its lid of two leaves lies shut or stands open. */
export const mouth=kept('mouth',open=>mould([
  [poly([-9,-9,9,-9,6,4,-6,4]),VERDIGRIS,.02,.6,{steps:4,tex:worn(5,.2)}],[ell(0,-9,12,4.4),CAST,.08,.72],[ell(0,-10,8.6,2.4),HAZE,0,.04,{flat:1}],
  ...(open?[[poly([-12,-11,-8.5,-11,-13.5,-20,-16,-18]),VERDIGRIS,.2,.8],[poly([12,-11,8.5,-11,13.5,-20,16,-18]),VERDIGRIS,.1,.6]]:[[poly([-9,-10.5,-.6,-13.5,-.6,-11,-8,-9]),VERDIGRIS,.2,.8],[poly([9,-10.5,.6,-13.5,.6,-11,8,-9]),VERDIGRIS,.1,.6]])]));
/** The pipe that carries it, from the ground up. */
export const riserPipe=kept('riser',h=>mould([[rod(-4,-h,4,0),VERDIGRIS,.0,.42,{steps:4,tex:worn(7,.25)}],...[...Array(Math.max(1,Math.floor(h/44))).keys()].map(i=>[beam(-7,-h+22+i*44,7,-h+27+i*44),CAST,.04,.5])]));
/** A niche for a wheel that no hand should reach: a hollow with an arch of cut stone about it. Its bars are of the grilles'. */
export const niche=kept('niche',(w,h)=>{
  const a=-w/2,b=w/2,arch=e=>({b:[a-e,-h-e,b+e,0],at(x,y){const R=w/2+e,cy=-h-e+R;if(Math.abs(x)>R||y<-h-e||y<cy&&Math.hypot(x,y-cy)>R)return null;const t=y<cy?Math.atan2(y-cy,x):0;return [y<cy?Math.cos(t)*.5:x/R*.5,y<cy?Math.sin(t)*.5:0,.75,y<cy?t:9,y];}});
  return mould([[arch(6),STONE,.12,.52,{steps:4,tex:both((nx,ny,nz,u,v)=>{if(u<9){const k=(-u)/Math.PI*7,f=mod(k,1);return f<.09?-3:hash(Math.floor(k),2,6)<.35?1:0;}return mod(v+190,9)<1.05?-3:hash(Math.floor((v+190)/9),nx>0?3:4,6)<.35?1:0;},worn(3,.1))}],[arch(0),HAZE,.02,.1,{flat:1}],[cutBy(arch(0),{b:[0,0,1,1],at:(x,y)=>arch(0).at(x-4,y-3)}),HAZE,0,0,{flat:1}],[plate(a-8,-5,b+8,0),STONE,.18,.62,{tex:worn(8)}]]);
});
export const bars=kept('bars',(w,h)=>mould([...[...Array(Math.max(2,Math.round(w/11))).keys()].map((i,_,l)=>[rod(-w/2+w*(i+.5)/l.length-1.6,-h+2,-w/2+w*(i+.5)/l.length+1.6,-3),VERDIGRIS,.02,.8,{steps:4,tex:worn(i,.15)}]),[beam(-w/2,-h*.52-2,w/2,-h*.52+2),CAST,.08,.72]]));
/** The foot, the ribs and the knob of a bell of glass; what is between them is drawn as light (works-art.js). */
export const jar=kept('jar',(w,h,broken)=>{
  const G=rampFrom([0x20444c,0x3a5a62,0x5b8ea0,0xbcd6d4,0xe6fff0],9),r=w/2,top=-h,wall=(e)=>({b:[-r,top,r,-4],at(x,y){const q=(y-top)/(h-4),R=q<.42?r*Math.sqrt(Math.max(0,1-(1-q/.42)**2)):r;if(Math.abs(x)>R)return null;const d=Math.min(R-Math.abs(x),(y-top)*(q<.42?1:9));return d<e?[x/R,-.5+q,.5,x/R,q]:null;}});
  const foot=[[beam(-r-3.4,-4.6,r+3.4,0),CAST,.08,.9],[beam(-r-1.4,-7,r+1.4,-3.6),CAST,.12,.72]];
  if(broken){const T=[[-r,-r+7,-r+1,20],[-r+6,-r+13,-r+8,9],[-r+11,-1,-r+15,5],[2,r-9,r-13,7],[r-11,r-4,r-6,6],[r-6,r,r-1,14]];return mould([...T.map(([a,b,t,l],i)=>[poly([a,-6,a+(i===0?0:1),-6-l*.55,t,-6-l,t+1.6,-6-l+1.5,b-(i===5?0:1),-6-l*.4,b,-6]),G,.12,i<3?.62:.46,{tex:(nx,ny,nz,u,v,x)=>v<.16||i===0&&u<.24||i===5&&u>.72?3:Math.abs(u+v-.9)<.12?1:0}]),...foot]);}
  return mould([[wall(2),G,.2,.92,{steps:4}],...[-.42,.42].map(k=>[within({b:[-r,top,r,-4],at(x,y){const q=(y-top)/(h-4),R=q<.42?r*Math.sqrt(Math.max(0,1-(1-q/.42)**2)):r;return Math.abs(x-k*R)<.9?[k,-.3,.8,k,q]:null;}},plate(-r,top+2,r,-4)),CAST,.3,.62]),...foot,[ell(0,top-1.4,3.2,2.2),CAST,.2,.8],[ell(0,top-4.4,2.4,2.4),CAST,.2,1]]);
});

// ---- the raft: `deck` px of it lie over the foot of the drawing
export const RAFT_DECK=11;
export const raft=kept('raft',()=>{
  const W=75,x0=-W/2,cut=[0,.2,.41,.6,.81,1].map(q=>x0+q*W),out=[];
  out.push([[cap(x0+5,-3,-x0-5,-3,2.6)],TIMBER,.02,.34]);
  for(let i=0;i<5;i++)out.push([plate(cut[i]+(i?.6:0),-RAFT_DECK,cut[i+1]-(i<4?.6:0),-3.4+(i&1)*.8,2),TIMBER,.2,1,{tex:both((nx,ny,nz,u,v,x,y)=>Math.abs(mod(y*.5+Math.sin(x*.12+i*2)*.5,1)-.5)<.13?-1:0,worn(i,.1))}]);
  for(const x of [x0+9,-x0-14])out.push([[...[0,1,2].map(i=>cap(x+i*1.9,-RAFT_DECK+.6,x+i*1.9+.6,-1.8,1.05))],CLOTH,.1,.7]);
  out.push([plate(x0+1,-RAFT_DECK,-x0-1,-RAFT_DECK+2,0),STONE,.86,.86,{flat:1,tex:(nx,ny,nz,u,v,x)=>hash(Math.floor((x+60)/6),1,4)<.2?-1:0}]);
  for(const k of [-1,1])out.push([ell(k*(W/2-1.8),-6.8,2,3.4),TIMBER,.4,.8,{tex:(nx,ny,nz,u,v)=>Math.hypot(u,v)>.55?0:-2}]);
  return mould(out);
});
/** Its mast and the sail: full of wind, or hanging from the yard. The mast is at x = 0, the wind goes to the right. */
export const mast=kept('mast',full=>{
  const sail=full?{b:[1,-24,17,-5],at(x,y){const q=(y+23)/18;if(q<0||q>1||x<1.4)return null;const e=4+Math.sin(q*Math.PI*.86+.35)*11.4;if(x>e)return null;const u=(x-1.4)/(e-1.4);return [-.9+u*1.5,-.2+(q-.5)*1.1,.6,u,q];}}
    :{b:[1,-24,11,-7],at(x,y){const q=(y+23)/15;if(q<0||q>1||x<1.4)return null;const e=9-q*3.4+Math.sin(q*9)*.7;if(x>e)return null;const u=(x-1.4)/(e-1.4);return [Math.sin(u*9+q*2)*.9,-.2,.6,u,q];}};
  return mould([[cap(0,0,0,-26,1.5,1.2),TIMBER,.2,.8],[sail,CLOTH,.1,1,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(v-.36)<.05||Math.abs(v-.7)<.05?-1:u>.9?1:0}],[cap(-2.4,-23.6,full?12:9.6,-24.4,1.1),TIMBER,.3,.8],[ell(0,-27,1.9,1.9),CAST,.3,1]]);
});

// ---- the dawn flowers. FLOWER_FOOT px of stalk lie under the line one stands on
export const FLOWER_FOOT=24;
const petal=(x0,y0,x1,y1,w,bend=0)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),c=dx/l,s=dy/l;return {b:[Math.min(x0,x1)-w-Math.abs(bend)-1,Math.min(y0,y1)-w-Math.abs(bend)-1,Math.max(x0,x1)+w+Math.abs(bend)+1,Math.max(y0,y1)+w+Math.abs(bend)+1],at(x,y){const X=x-x0,Y=y-y0,t=(X*c+Y*s)/l;if(t<0||t>1)return null;const b=Math.sin(t*Math.PI)*bend,n=(-X*s+Y*c-b),R=w*Math.sin(Math.min(1,t*1.02)**.8*Math.PI*.96+.09);if(Math.abs(n)>=R)return null;const v=n/R;return [-s*v,c*v,Math.sqrt(1-v*v),t,v];}};};
const vein=(nx,ny,nz,u,v)=>Math.abs(v)<.13&&u<.8?1:u>.93?1:0;
/** open: 0 shut, 1 shut with a crack of light in it, 2 half out, 3 a leaf to stand on. dim: the stroke is about to shut it. */
export const flower=kept('flower',(open,dim)=>{
  const F=-FLOWER_FOOT,P=dim?rampFrom([0x14302f,0x244744,0x2f4f4a,0x47847c,0x8eaa8a],10):PETAL,
    stalk=[[limb([[0,0],[-1,-5],[0,-10]],2.2,2.8),LEAF,.15,.7],[petal(-1,-3,-11,-8,2.6,-1),LEAF,.15,.75,{tex:vein}],[petal(1,-4,10,-10,2.4,1),LEAF,.1,.6,{tex:vein}]];
  if(open<2){
    const g=open?2.4:0,y=F+15,T=F-10,h=open?.12:0;                                                  // (shut it sleeps: a step darker, smaller; its tip alone has dew)
    return mould([...stalk,[petal(-1,y,-5-g,T+6,4.4,-2.4),P,.06,.46+h,{tex:vein}],[petal(1,y,5+g,T+6,4.4,2.4),P,.03,.34+h,{tex:vein}],...(open?[[petal(0,y-3,0,T+2,3.2),[0xc9ecd6,0xe6fff0],0,1,{glow:1}]]:[]),
      [petal(-1-g*.8,y+1,-1.2-g,T+(open?3:0),5),P,.12,.64+h*1.6,{steps:5,tex:vein}],[petal(2.2+g*.6,y+1,1.8+g,T+3,3.7,1),P,.08,.46+h,{steps:4,tex:vein}],
      [petal(-2,y+3,-7.6,y-7,2.8,-2),LEAF,.16,.72,{tex:vein}],[petal(2,y+3,7.6,y-7,2.8,2),LEAF,.08,.5,{tex:vein}],[petal(0,y+4,0,y-5,3.3),LEAF,.16,.68,{tex:vein}]]);
  }
  if(open===2)return mould([...stalk,...[[-1,-19,-4],[1,19,-4]].map(([k,x,y])=>[petal(k*2,F+13,x,F+4+y*0,5.6,-k*3),P,k<0?.14:.08,k<0?.8:.6,{steps:5,tex:vein}]),[petal(-1,F+13,-10,F-2,5,-2),P,.16,.9,{steps:5,tex:vein}],[petal(1,F+13,10,F-2,5,2),P,.1,.7,{steps:5,tex:vein}],[petal(0,F+14,0,F-1,5.4),P,.2,.95,{steps:5,tex:vein}],[ell(0,F+13,7,4),LEAF,.14,.75]]);
  // a dish of petals: their tips turned down, all of them under the line one stands on
  const flat={b:[-32,F,32,F+13],at(x,y){const X=Math.abs(x),q=X/32;if(q>=1)return null;const lob=Math.abs(mod(X+5.3,10.6)/10.6-.5)*2,d=(12.5-q*q*7.5)*(1-.42*lob**3),v=(y-F)/d;if(v<0||v>1)return null;return [x/40+(mod(x+5.3,10.6)/10.6-.5)*1.5,v*1.3-.7,.7,x/32,v];}};
  return mould([...stalk,[flat,P,.06,.8,{steps:5,tex:(nx,ny,nz,u,v,x)=>v<.14?2:Math.abs(mod(x+5.3,10.6)-5.3)>4.7?-2:Math.abs(mod(x+5.3,10.6)-5.3)<.7&&v<.7?1:0}],[ell(0,F+11.5,9,4.4),LEAF,.12,.8,{steps:4}],[petal(-3,F+14,-14,F+11,2.6,2),LEAF,.2,.8,{tex:vein}],[petal(3,F+14,14,F+11,2.6,-2),LEAF,.1,.6,{tex:vein}]]);
});
/** The great flower of the mint hill, 0 shut, 1 opening, 2 open. */
export const bloom=kept('bloom',k=>{
  const base=[[limb([[0,0],[0,-14]],3.2,3.6),LEAF,.12,.7],...[[-1,-26,-7,4.4,-3,.8],[1,26,-7,4.4,3,.55],[-1,-19,-15,3.6,-3,.7],[1,18,-16,3.6,3,.5]].map(([s,x,y,w,b,h])=>[petal(s*2,-2,x,y,w,b),LEAF,.12,h,{tex:vein}])];
  if(k===0)return mould([...base,[petal(-2,-10,-11,-42,8.5,-6),PETAL,.04,.42,{steps:4,tex:vein}],[petal(2,-10,11,-42,8.5,6),PETAL,.02,.3,{steps:4,tex:vein}],[petal(3,-10,5,-50,9.5,5),PETAL,.06,.5,{steps:5,tex:vein}],[petal(-3,-10,-3,-54,10.5,-3),PETAL,.08,.74,{steps:6,tex:vein}],[petal(1,-9,8,-37,6.4,3),PETAL,.06,.46,{steps:4,tex:vein}],
    ...[[-11,-25,.8],[11,-24,.5],[-3,-22,.75],[5,-21,.6]].map(([x,y,h])=>[petal(x*.3,-9,x,y,4.2,x*.2),LEAF,.14,h,{tex:vein}])]);
  const g=k===1?.62:1,S=[[-13,-46,8,-3,.05,.4],[13,-45,8,3,.03,.32],[0,-49,8.4,0,.06,.44],[-27,-36,8,-5,.1,.66],[27,-35,8,5,.05,.44],[-35,-20,6.6,-5,.14,.86],[35,-20,6.6,5,.06,.54]];
  return mould([...base,...S.map(([x,y,w,b,lo,hi])=>[petal(x*.12,-12,x*g,y-(1-g)*6,w,b),PETAL,lo,hi,{steps:5,tex:vein}]),[ell(0,-16,9,7),HAZE,.02,.16,{flat:1}],...[[-17,-26,6.4,-3,.16,.94],[17,-25,6.4,3,.08,.64],[0,-24,6.8,0,.14,.84]].map(([x,y,w,b,lo,hi])=>[petal(x*.2,-9,x*g,y,w,b),PETAL,lo,hi,{steps:5,tex:vein}]),[[...Array(5).keys()].map(i=>cap(-6+i*3,-15,-9+i*4.5,-23-(i%2)*4,.8)),[0x8eaa8a,0xc9ecd6],0,1],[ell(0,-10,8,4),LEAF,.14,.8]]);
});

/** A stretch of what grows, from (x0, y0) to (x1, y1), px: a vine that feeds the flowers, or a root of the bell's. It wanders a little,
 *  but its two ends are where they are asked to be. */
export const growth=(kind,x0,y0,x1,y1,sag,s)=>{
  const l=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(l/9)),nx=-(y1-y0)/l,ny=(x1-x0)/l,r=rnd(s),P=[...Array(n+1).keys()].map(i=>{const u=i/n,w=Math.sin(u*Math.PI)*(kind==='root'?Math.sin(u*l*.05+s)*3.4:Math.sin(u*l*.09+s)*1.8);return [x0+(x1-x0)*u+nx*w,y0+(y1-y0)*u+Math.sin(u*Math.PI)*sag+ny*w];}),out=[];
  if(kind==='vine'){                                                    // round leaves: what is pointed hurts in this garden
    for(let i=1;i<n;i++){const [x,y]=P[i],k=i&1?1:-1,a=Math.atan2(P[i+1][1]-P[i-1][1],P[i+1][0]-P[i-1][0])+k*r(.8,1.2),q=r(3.6,4.6),c=Math.cos(a),e=Math.sin(a);if(r()<.72)out.push([ell(x+c*(q+1.6),y+e*(q+1.6),q,q*.72,a),LEAF,.2,k<0?.95:.7,{steps:4,tex:(nx,ny,nz,u,v)=>Math.abs(v)<.2&&u<.6?-1:0}]);}
    return mould([[limb(P,2.1,1.7),LEAF,.1,.6,{steps:4}],...out]);
  }
  const B=rampFrom([0x0b1616,0x16211f,0x24332e,0x36483f,0x50604f],9);
  for(let i=1;i<n;i++)if(r()<.24){const [x,y]=P[i],k=r()<.5?-1:1,q=r(14,26);out.push([limb([[x,y],[x+k*4,y+q*.3],[x+k*r(4,7),y+q*.7],[x+k*r(1,6),y+q]],1.7,.9),B,.1,.6]);}
  return mould([...out,[limb(P.map(([x,y])=>[x+nx*2,y+ny*2]),2.6),B,.02,.4],[limb(P,3.9,3.5),B,.08,.9,{steps:5,tex:(a,b,c,t,q)=>Math.abs(q)<.16?-1:0}],...P.slice(1,-1).filter(()=>r()<.3).map(([x,y])=>[ell(x,y,4.8,4.3),B,.12,1,{steps:4}])]);
};

// ---- what rings
export const GONG_DEEP=11;
/** A plate of bronze let into the floor, worn bright in the middle, a bead to the side its ring goes out by. Its top is 11 px over the foot. */
export const gong=kept('gong',()=>mould([[beam(-27,-11,27,-1),CAST,.04,.72,{steps:5,tex:(nx,ny,nz,u,v,x)=>(Math.abs(x)<13?1:0)+(v>-.5&&v<-.2&&Math.abs(x)>15?-1:0)}],[within(ell(0,-6,21,3.4),plate(-21,-6.5,21,0,0)),VERDIGRIS,.05,.6,{tex:(nx,ny,nz,u,v,x)=>Math.abs(mod(x+40,7)-3.5)<.7?-1:0}],[ell(0,-10,12,1.6),CAST,.8,1],...[-26,26].map(x=>stud(x,-7,1.7))]));
export const gongBed=kept('gongBed',()=>mould([[[plate(-32,-11,-25,0),plate(25,-11,32,0)],STONE,.2,.62,{tex:worn(4)}]]));
/** A stone of the chime, as high as it can stand: the ground hides what has not come up. */
export const chimeStone=kept('chimeStone',(h,s)=>mould([[rod(-13.5,-h+5,13.5,0),STONE,.1,.56,{steps:5,tex:both((nx,ny,nz,u,v,x,y)=>{const Y=y+h,r=Math.floor(Y/17);return mod(Y,17)<1.05?-3:mod(Y,17)<2.1?1:Math.abs(x)<2.2?-4:Math.abs(x)<3.3&&x<0?-1:hash(Math.floor((x+40)/4),Math.floor(Y/3),s)<.12?-1:0;},worn(s,.08))}],[plate(-16,-h,16,-h+6.5,2),STONE,.24,.84,{tex:both((nx,ny,nz,u,v)=>v>.72?-2:0,worn(s+3,.1))}],...[-14,14].map(x=>[plate(x-2,-h+1,x+2,-h+6,1),CAST,.1,.7]),[plate(-16,-h,16,-h+2,0),STONE,1,1,{flat:1}]]));
/** A splinter of the great bell, held by two roots. */
export const splinter=kept('splinter',on=>{
  const d=on?0:5,R=rampFrom([0x0b1616,0x1c2d2a,0x2f473f,0x4a665a],7),b={b:[-15,-24+d,15,-3],at(x,y){const q=(y+22-d)/(19-d);if(q<-.1||q>1)return null;const lo=-12.5+Math.max(0,.3-q)*22+Math.sin(q*9)*.8,hi=6+q*5.6-Math.max(0,.25-q)*30+Math.sin(q*7+1)*1.1;if(x<lo||x>hi)return null;const u=(x-lo)/(hi-lo)*2-1;return [u*.9,-.25+q*.2,.7,u,q];}};
  const root=k=>on?limb([[k*19,0],[k*18,-9],[k*13,-17],[k*6,-19]],3,1.4):limb([[k*30,0],[k*21,-2.4],[k*13,-1.4]],2.4,1.4);
  return mould([[b,TOLL,on?.2:0,on?1:.55,{steps:5,tex:both((nx,ny,nz,u,v)=>Math.abs(v-.78)<.06?-1:Math.abs(v-.88)<.05?1:0,worn(5,.16))}],[[ell(-6,-9+d*.4,3,1.6),ell(5,-6,2.4,1.4)],VERDIGRIS,.1,.7],...(on?[[limb([[-5,-21],[-1.5,-17],[-4,-13],[1,-9],[-.5,-4]],2.1,1.7),[0x8e4b2c,0xb86b42],.2,.9,{flat:1}],[limb([[-5,-21],[-1.5,-17],[-4,-13],[1,-9],[-.5,-4]],1.1,.9),[0xd88c4a,0xf2c680],1,1,{flat:1,glow:1}]]:[[limb([[-5,-16],[-1.5,-13],[-4,-10],[1,-7],[-.5,-4]],1.2,1),HAZE,.02,.08,{flat:1}]]),...[-1,1].map(k=>[root(k),R,.1,k<0?.95:.7,{steps:4}])]);
});
