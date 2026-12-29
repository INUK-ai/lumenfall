// The led light as it is seen (v6.7, docs/decisions/0068): the ray, the mirrors that hand it on, the leaves that grow along it, the bowl it
// warms, the eyes and night flowers it wakes or puts to sleep, and what eats it. Everything solid is moulded in the grain of the other
// works (works-mould.js); only the light is light. rays.js has the rules and knows nothing of this.
import { styles } from './art.js';
import { S, RX, RY } from './grow.js';
import { RAY } from './rays.js';
import { ell, cap, limb, poly, cutBy, lathe, mould, hash } from './mould.js';
import { HAZE, STONE, VERDIGRIS, FROST } from './ramps.js';
import { rampFrom } from './engine/pixelcore.js';

const CAST=rampFrom([0x17110d,0x2b2019,0x523c2a,0x7a5b3e,0x9c8160],9),SILVER=rampFrom([0x07111a,0x16323c,0x3b6664,0x829b91,0xeae3c5],10);
const LEAF=rampFrom([0x0e2527,0x1f4a44,0x3f6f5a,0x6ca676,0xb7d48e],10),DRY=rampFrom([0x1e2a26,0x3c4a3c,0x6a6d52,0x929975],8),SHELL=rampFrom([0x07111a,0x0d202c,0x16323c,0x3b4b4e,0x5c7b7d],9),PETAL=rampFrom([0x16323c,0x2f4f5e,0x5b8ea0,0x829b91,0xa9c6c0],9);
const CORE=0xfff6dc,GOLDEN=0xffe6ad,WARM=0xe8c788,DEW=0xc9ecd6;
const ADD={blend:'add',lit:false,z:0},BEHIND={blend:'add',lit:false,z:.36};
const KEEP=new Map(),kept=(name,fn)=>(...a)=>{const k=name+a.join();let m=KEEP.get(k);if(!m)KEEP.set(k,m=fn(...a));return m;};
/** A moulded thing with its middle at x and its foot at y (units), dx and dy px from there; of its rows only `from` to `to`. */
function put(b,m,x,y,{dx=0,dy=0,flip=false,from=0,to=m.h}={}){
  const B=b.raw,R=m.runs,left=RX(x)+dx-m.w/2,top=RY(y)+dy-m.h;let glow=false;
  for(let k=0;k<R.length;k+=5){const j=R[k+1];if(j<from||j>=to)continue;if(R[k+4]){glow=true;continue;}B.rect(flip?left+m.w-R[k]-R[k+2]:left+R[k],top+j,R[k+2],1,R[k+3]);}
  if(!glow)return;b.style(styles.spriteGlow);
  for(let k=0;k<R.length;k+=5)if(R[k+4]&&R[k+1]>=from&&R[k+1]<to)B.rect(flip?left+m.w-R[k]-R[k+2]:left+R[k],top+R[k+1],R[k+2],1,R[k+3]);
}
const rod=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const u=(x-x0)/(x1-x0)*2-1;return [u,0,Math.sqrt(Math.max(0,1-u*u)),u,(y-y0)/(y1-y0)];}});
const beam=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const v=(y-y0)/(y1-y0)*2-1;return [0,v,Math.sqrt(Math.max(0,1-v*v)),(x-x0)/(x1-x0),v];}});

// ---- what hands it on. The pivot lies MID px over the foot of the drawing
const MID=20;
/** The glass seen from its edge, laid over by `k` of eight steps from '/' (0) to '\' (8), by way of upright. On its bright side it takes the light. */
export const glass=kept('glass',(k,lit)=>{
  const a=-Math.PI/4-k/8*Math.PI/2,c=Math.cos(a),s=Math.sin(a),L=16,cy=-MID,at=(u,v)=>[c*u-s*v,cy+s*u+c*v];
  const P=(u0,v0,u1,v1)=>{const q=[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)].flat();return poly(q,[-.3,-.6,.75]);};
  return mould([[cap(...at(-L,1.4),...at(L,1.4),3.6),CAST,.12,.9,{steps:5}],[P(-L+1,-2.6,L-1,.6),SILVER,lit?.6:.45,lit?1:.85,{steps:3,tex:(nx,ny,nz,u,v,x,y)=>{const q=(x*c+(y-cy)*s);return Math.abs(q-4)<2.2||Math.abs(q+7)<1.2?2:0;}}],
    [ell(...at(-L,.6),3.7,3.7),CAST,.2,1],[ell(...at(L,.6),3.7,3.7),CAST,.2,1],[ell(0,cy,3.6,3.6),CAST,.1,.8],[ell(-.6,cy-.6,1.4,1.4),CAST,.9,1]]);
});
/** What it turns in: a fork on a turned foot (h px from the pivot to the ground), or the same from the ceiling. */
export const fork=kept('fork',h=>mould([[limb([[-12.5,-h-1],[-12.5,-h+7],[-6,-h+13],[0,-h+14]],1.7,2.2),CAST,.08,.7],[limb([[12.5,-h-1],[12.5,-h+7],[6,-h+13],[0,-h+14]],1.7,2.2),CAST,.04,.5],[rod(-2,-h+13,2,-3),CAST,.1,.7],[lathe(0,-8,0,q=>3+q*q*7),CAST,.1,.85,{steps:4}],[[ell(-12.5,-h-2,2.4,2.4),ell(12.5,-h-2,2.4,2.4)],CAST,.3,.95]]));
export const hook=kept('hook',h=>mould([[rod(-1.8,-h,1.8,-14),CAST,.08,.66],[limb([[0,-14],[-6,-13],[-12.5,-7],[-12.5,1]],2.2,1.7),CAST,.1,.7],[limb([[0,-14],[6,-13],[12.5,-7],[12.5,1]],2.2,1.7),CAST,.05,.5],[ell(0,-14,3,3),CAST,.3,.9]]));
// ---- where it comes from: what was once the end of a crystal pipe, broken off
export const crystal=kept('crystal',(d,h)=>{
  const G=[0x5f8c80,0xa5d7bd,0xeae3c5,0xfff6dc],lump=(x,y)=>[[poly([x-5,y-6,x+1,y-9,x+6,y-3,x+4,y+5,x-2,y+8,x-6,y+2]),G,.3,1,{steps:3,glow:1}],[poly([x-5,y-6,x+1,y-9,x-1,y-1,x-6,y+2]),G,.7,1,{steps:2,glow:1}]];
  if(d==='D')return mould([[beam(-13,-20,13,-14.6),CAST,.12,.9],[lathe(0,-15,-6,q=>10-q*4),VERDIGRIS,.05,.8],...lump(0,-5).map(p=>p)]);
  if(h)return mould([[rod(-2,-h+4,2,-3),CAST,.1,.7],[lathe(0,-8,0,q=>3+q*q*7),CAST,.1,.85],[cutBy(ell(0,-h,9,9),ell(-5,-h,7,7)),CAST,.1,.85],...lump(-2,-h)]);
  return mould([[cutBy(ell(4,-10,10,10),{b:[0,0,1,1],at:x=>x>5?[0,0,1]:null}),VERDIGRIS,.05,.7],[rod(4,-22,9,0),CAST,.1,.8],...lump(-3,-10)]);
});
/** A flat bowl on a foot; dew lies in it to the brim. */
export const bowl=kept('bowl',()=>mould([[lathe(0,-13,0,q=>q<.5?22-q*18:q<.7?6:6+(q-.7)*24),STONE,.1,.74,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x+40)/3),Math.floor((y+40)/2),4)<.13?-1:0}],[beam(-23,-16,23,-12),CAST,.1,.95,{steps:4}],[ell(0,-15,19,1.8),[0x47847c,0x8eaa8a,0xc9ecd6],.2,1]]));
// ---- what it does
/** A tuft of what grows along it, a cell and a half wide: round leaves, their tips turned to where the light goes. kind: 0 young, 1 full, 2 dry */
export const tuft=kept('tuft',(kind,s)=>{
  const R=kind===2?DRY:LEAF,h=k=>hash(k,s*7+3,kind+2),o=[];
  for(let k=0;k<(kind?6:3);k++){const x=-7+k*2.8+h(k)*2,y=-7.5+h(k+9)*4.6,q=kind===2?2.6:kind?3.6+h(k+20)*1.6:2.7;o.push([ell(x,y,q,q*.66,.5+h(k+30)*.9),R,kind===2?.1:.14,kind===2?.7:.62+h(k+40)*.26,{steps:4,tex:(nx,ny,nz,u,v)=>Math.abs(v)<.2&&u<.5?-1:0}]);}
  for(let k=0;k<(kind===1?2:1);k++){const x=-4+k*8+h(k+50)*3;o.push([limb([[x,-5],[x+1.4,-2.4],[x+.4,h(k+51)*1.6]],1.1,.8),R,.1,.45]);}
  return mould([[beam(-7,-10,7,-6),R,.12,.6],...o]);
});
/** The eye of a gate: a lens in a ring of brass. */
export const lens=kept('lens',lit=>mould([[ell(0,-10,9.4,9.4),CAST,.08,.95,{steps:5}],[ell(0,-10,6,6),HAZE,0,.1,{flat:1}],[ell(0,-10,5.2,5.2),lit?[0xb7955e,0xe8c788,0xffe6ad,0xfff6dc]:SILVER,lit?.4:.16,lit?1:.6,{steps:3,glow:lit?1:0}],...(lit?[]:[[ell(0,-10,1.5,1.5),[FROST[5],FROST[6]],1,1,{flat:1}]]),[ell(-2,-12,1.5,1.2),lit?[CORE,CORE]:[FROST[4],FROST[5]],1,1,{flat:1,glow:lit?1:0}]]));
/** The flower that opens where it is dark. k: 0 shut, 1 half, 2 open */
export const nightFlower=kept('night',k=>{
  const petal=(a,l,w)=>({b:[-l-3,-l-14,l+3,l],at(x,y){const X=x,Y=y+10,c=Math.cos(a),s=Math.sin(a),t=(X*c+Y*s)/l,n=-X*s+Y*c;if(t<0||t>1)return null;const R=w*Math.sin(Math.min(1,t*1.05)**.7*Math.PI*.94+.1);return Math.abs(n)>R?null:[n/R*.8*-s-.2,n/R*.8*c-.3,.7,t,n/R];}});
  const vein=(nx,ny,nz,t,v)=>Math.abs(v)<.16&&t<.8?-1:t>.86?1:0;
  if(k===0)return mould([[[petal(-Math.PI/2-.32,12,3.6),petal(-Math.PI/2+.32,12,3.6)],PETAL,.02,.4,{tex:vein}],[petal(-Math.PI/2,14,4.2),PETAL,.08,.52,{tex:vein}],[ell(0,-8,4.4,3.4),LEAF,.1,.6]]);
  const n=k===1?5:8,sp=k===1?1.1:Math.PI;return mould([...[...Array(n).keys()].map(i=>[petal(k===1?-Math.PI/2+(i-2)*.52:i/n*Math.PI*2+.2,k===1?12:13,3.9),PETAL,.08,i%2?.72:.92,{steps:4,tex:vein}]),[ell(0,-10,3,3),[0x5f8c80,0xa5d7bd],.4,1,{glow:1}]]);
});
/** What eats it: a round shell, two halves, six short legs drawn in. pose: 0 sits, 1 eats, 2 wings out. */
export const beetle=kept('beetle',pose=>{
  const y=-11,spots=(nx,ny,nz,u,v)=>Math.hypot(u+.42,v+.1)<.2||Math.hypot(u-.42,v+.1)<.2?-2:Math.abs(u)<.07?-3:0,legs=[[-7,-6,-11,-1],[-4,-5,-6,0],[7,-6,11,-1],[4,-5,6,0]].map(([a,b,c,d])=>[limb([[a,b],[(a+c)/2-1,b+1],[c,d]],1.3,1),SHELL,.1,.6]);
  if(pose===2)return mould([[[ell(-13,y-7,10,4.4,.5),ell(13,y-7,10,4.4,-.5)],[0x3b6664,0x829b91,0xa5d7bd],.1,.8,{steps:3}],[[ell(-9,y-6,8,5.6,-.9),ell(9,y-6,8,5.6,.9)],SHELL,.2,1,{steps:5}],[ell(0,y+1,6.4,7),SHELL,.1,.7],[ell(0,y-6,4,3.4),SHELL,.2,.8]]);
  return mould([...legs,[ell(0,y,11,9.4),SHELL,.14,1,{steps:6,tex:spots}],[[ell(-5,y-4,3.6,2.2,-.5),ell(4.6,y-4.4,2.6,1.6,.5)],[0x5c7b7d,0x829b91],.3,1,{flat:1}],[[beam(-1.5,y-6,1.5,y+4),beam(-7,y+3,-5,y+5),beam(5,y+3,7,y+5)],pose===1?[GOLDEN,CORE]:[0xb7955e,0xe8c788],.6,1,{flat:1,glow:1}],[ell(0,y+6.6,5.6,3.6),SHELL,.12,.7],...(pose===1?[[ell(0,y+8,2.6,1.6),[GOLDEN,CORE],1,1,{flat:1,glow:1}]]:[]),[[...limb([[-2,y+8],[-6,y+10],[-7,y+7]],.9,.7),...limb([[2,y+8],[6,y+10],[7,y+7]],.9,.7)],SHELL,.3,.8]]);
});
/** The peg it sits on, there to be seen before anything has gone to it. */
export const peg=kept('peg',()=>mould([[ell(0,-5,6.6,6.6),CAST,.4,1,{steps:4}],[ell(0,-5,4.2,4.2),CAST,0,.2,{flat:1}],[ell(0,-5,2,2),CAST,.5,.9],[limb([[-5,-1.6],[0,2],[5,-1.6]],1.5),CAST,.4,1]]));
/** The lid of the well, one of its two leaves: bronze over stone, a rim that shines where it has been waited at. */
export const leafOf=kept('lid',(w,h)=>mould([[beam(-w/2,-h,w/2,0),CAST,.05,.7,{steps:5}],[beam(-w/2,-h,w/2,-h+3),CAST,.5,1],...[-.3,.1,.42].map(q=>[ell(q*w,-h*.42,2,2),CAST,.6,1])]));

const LIGHTS=[...Array(10).keys()].map(i=>({x:0,y:0,color:[1,.82,.5],radius:64,intensity:.5,kind:'point',name:'ray'+i}));
/** Where a mirror stands on: the ground under it, or the roof over it. */
const seats=new WeakMap();
function seatOf(W,m){let s=seats.get(m);if(!s){const over=W.blocks.filter(b=>m.x>=b.x&&m.x<=b.x+b.w),below=Math.min(272,...over.filter(b=>b.y>m.y).map(b=>b.y)),above=Math.max(0,...over.filter(b=>b.y+b.h<=m.y).map(b=>b.y+b.h));s=below-m.y<=48?{foot:below}:{top:above};seats.set(m,s);}return s;}
const sourceAt=(W,x,y,d)=>d==='D'?'D':W.blocks.some(b=>Math.abs(b.x-x)<1&&y>b.y&&y<b.y+b.h)?'wall':'post';
export function drawRays(r,W,t){
  const R=W.rays,b=r.batch,fx=r.fx,c0=r.camera.x-24,c1=c0+528,seen=x=>x>c0&&x<c1,done=R.done;
  // ---- what stands: under the light
  b.style(styles.prop);
  for(const e of W.shutters)if(e.eye&&!e.lid)threadOf(r,W,e,t);
  b.style(styles.slab);
  for(const e of R.eaters)for(const p of e.perches)if(seen(p[0]))put(b,peg(),p[0],p[1],{dy:5});
  for(const o of R.bowls)if(seen(o.x))put(b,bowl(),o.x,o.y);
  for(const [x,y,d] of R.sources)if(seen(x)){const k=sourceAt(W,x,y,d),h=RY(272)-RY(y);b.style(styles.slab);
    if(k==='D')put(b,crystal('D',0),x,y,{dy:18});else if(k==='wall')put(b,crystal('L',0),x,y,{dy:10,dx:0});else put(b,crystal('L',h),x,272);}
  for(const s of W.shutters)if(s.eye&&seen(s.eye[0])){
    if(s.lid)lidOver(r,s,t);
    else if(s.shade){b.style(styles.pod);const dark=!s.lit;put(b,nightFlower(s.open>.8?2:s.open>.15?1:0),s.eye[0],s.eye[1],{dy:10});if(dark){fx.style(ADD);fx.rect(s.eye[0]-1,s.eye[1]-1,2,2,DEW,.6+.3*Math.sin(t*2.2));}}
    else{b.style(styles.slab);put(b,lens(s.lit?1:0),s.eye[0],s.eye[1],{dy:10});}
  }
  // ---- the ray: a thread of two px, a breath round it, and grains that go along it
  let n=0;
  for(const s of R.segs){
    const x0=Math.min(s.x,s.ex),x1=Math.max(s.x,s.ex),y0=Math.min(s.y,s.ey),y1=Math.max(s.y,s.ey),flat=s.d==='L'||s.d==='R';if(x1<c0||x0>c1)continue;
    const bite=s.end==='eater'&&flat?8:0,a=Math.max(x0+(s.d==='L'?bite:0),c0),z=Math.min(x1-(s.d==='R'?bite:0),c1),px=1/S;fx.style(ADD);
    if(flat){fx.rect(a,s.y-px*2,z-a,2*px,GOLDEN,.95);fx.rect(a,s.y-px*4,z-a,4*px,WARM,.26);fx.rect(a,s.y-px*6,z-a,6*px,WARM,.08);}
    else{fx.rect(s.x-px,y0,2*px,y1-y0,GOLDEN,.95);fx.rect(s.x-px*3,y0,6*px,y1-y0,WARM,.28);fx.rect(s.x-px*6,y0,12*px,y1-y0,WARM,.09);}
    const L=flat?z-a:y1-y0,step=46,go=(t*70)%step;
    for(let q=go;q<s.len;q+=step){const X=flat?s.x+(s.d==='R'?q:-q):s.x,Y=flat?s.y:s.y+(s.d==='D'?q:-q);if(!seen(X))continue;const w=Math.round(Math.sin(q*.13+t*3)*2);fx.part(flat?X:X+w-1,flat?Y-2/S:Y,flat?4:2,flat?2:4,CORE,.8);}
    for(let q=30;q<L&&n<LIGHTS.length;q+=110){const l=LIGHTS[n++];l.x=flat?a+q:s.x;l.y=flat?s.y:y0+q;l.intensity=.42;l.radius=66;r.addLight(l);}
    if(s.end!=='mirror'&&seen(s.ex)){const f=.7+.3*Math.sin(t*9),X=s.ex+(s.d==='L'?bite:-bite);fx.part(X-3,s.ey-3,6,6,GOLDEN,.35*f);fx.part(X-1,s.ey-1,2,2,CORE,.9);}
  }
  // ---- the mirrors, before the light that comes to them
  for(const m of R.mirrors)if(seen(m.x)){
    const lit=R.segs.some(s=>s.x===m.x&&s.y===m.y),q=Math.min(1,m.age/.16),k=done?4:Math.round((m.s?q:1-q)*8),ring=m.age<.5&&m.age>.12?Math.round(Math.sin(m.age*70)*1.4*(1-m.age/.5)):0,seat=seatOf(W,m);
    b.style(styles.prop);if(seat.foot!==undefined)put(b,fork(RY(seat.foot)-RY(m.y)),m.x,seat.foot);else put(b,hook(RY(m.y)-RY(seat.top)),m.x,m.y);
    b.style(styles.pod);put(b,glass(k,lit?1:0),m.x,m.y,{dy:MID,dx:ring});
    fx.style(ADD);if(lit){fx.part(m.x-2,m.y-2,4,4,CORE,.85);fx.part(m.x-5,m.y-1,10,2,GOLDEN,.4);fx.part(m.x-1,m.y-5,2,10,GOLDEN,.4);}
    if(m.age<.3)for(let j=0;j<5;j++){const a=j*1.26+m.age*4,d=6+m.age*50;fx.part(m.x+Math.cos(a)*d,m.y+Math.sin(a)*d,2,2,j%2?DEW:GOLDEN,.9*(1-m.age/.3));}
  }
  // ---- the leaves
  for(const v of R.vines)drawLeaves(r,v,t,c0,c1);
  // ---- steam over what is warm
  for(const o of R.bowls)if(o.warm>0&&seen(o.x)){fx.style(ADD);for(let j=0;j<7;j++){const q=(t*.8+j*.143)%1;fx.rect(o.x-13+(j*9)%26+Math.round(Math.sin(q*7+j)*2),Math.round(o.y-14-q*30),q<.5?4:2,2,DEW,.5*o.warm*(1-q));}}
  // ---- what eats it
  for(const e of R.eaters)if(seen(e.x)){
    const eats=e.fly<=0&&R.segs.some(s=>s.end==='eater'&&Math.abs(s.ex-e.x)<2&&Math.abs(s.ey-e.y)<=RAY.eater),fly=e.fly>0,j=e.shy>0?Math.round(Math.sin(e.shy*60)*1.5):0;
    b.style(styles.enemy);put(b,beetle(fly?(Math.floor(t*22)%2?2:0):eats?1:0),e.x,e.y,{dy:11+(eats&&Math.floor(t*2.4)%2?1:0),dx:j,flip:e.face<0});
    if(eats){fx.style(ADD);const from=R.segs.find(s=>s.end==='eater'&&Math.abs(s.ex-e.x)<2),k0=from&&from.d==='R'?-1:1;for(let k=0;k<3;k++){const q=(t*1.6+k/3)%1;fx.part(e.x+k0*(20-q*11),e.y-1+Math.round(Math.sin(k*2+t)*4*(1-q)),2,2,GOLDEN,.8*q);}}
  }
}
/** What tells the eye's gate: a thread of brass from the one to the other, along the stone, and a bead that runs down it while it holds. */
const threads=new WeakMap();
function threadOf(r,W,s,t){
  let P=threads.get(s);
  if(!P){const [ex,ey]=s.eye,hx=s.x+s.w/2,hy=s.y-14,near=Math.abs(ex-hx)<40;P=[];
    const line=near?(ey>s.y+s.h-12?[[ex,ey],[ex,hy],[hx,hy]]:null):[[ex,ey],[ex,20],[hx,20],[hx,hy]];
    if(s.h>30&&line)for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],n=Math.max(1,Math.round((Math.abs(c-a)+Math.abs(d-b))/6));for(let k=0;k<n;k++)P.push([a+(c-a)*k/n,b+(d-b)*k/n]);}
    threads.set(s,P);}
  if(!P.length)return;const b=r.batch,c0=r.camera.x-8,c1=c0+500,on=s.eye&&!!s.lit!==!!s.shade;
  P.forEach(([x,y],i)=>{if(x<c0||x>c1)return;const n=P[i+1],w=n?Math.abs(RX(n[0])-RX(x)):0,h=n?Math.abs(RY(n[1])-RY(y)):0;b.raw.rect(Math.min(RX(x),n?RX(n[0]):1e9)-1,Math.min(RY(y),n?RY(n[1]):1e9)-1,w+2,h+2,CAST[3]);if(i%8===0)b.raw.rect(RX(x)-2,RY(y)-2,4,4,CAST[5]);});
  if(on){const fx=r.fx;fx.style(ADD);for(let k=0;k<4;k++){const p=P[Math.floor((t*24+k*P.length/4)%P.length)];if(p[0]>c0&&p[0]<c1)fx.part(p[0]-1,p[1]-1,2,2,s.shade?DEW:GOLDEN,.9);}}
}
function lidOver(r,s,t){
  const b=r.batch,w=RX(s.x+s.w/2)-RX(s.x),h=RY(s.y+12)-RY(s.y),d=Math.round(s.open*(w-5)/2)*2;b.style(styles.slab);
  for(const k of [-1,1]){const cut=Math.max(0,d);if(cut<w-3){const m=leafOf(w-cut,h);put(b,m,s.x+s.w/2,s.y+12,{dx:k*(w/2+cut/2)});}}
  if(s.open<=0){r.fx.style(ADD);const q=.3+.2*Math.sin(t*1.7);r.fx.rect(s.x+s.w/2-1,s.y,2,9,DEW,q*.5);}
}
function drawLeaves(r,v,t,c0,c1){
  const b=r.batch,fx=r.fx,dir=v.d==='R'?1:-1,c=RAY.cell,n=Math.floor(v.grow/c),from=Math.ceil(v.dead/c),late=!v.lit&&v.out>RAY.linger-.45;
  b.style(styles.leaf);
  for(let i=Math.max(0,from-1);i<n;i++){
    const x=v.x+dir*(i+.5)*c;if(x<c0||x>c1)continue;
    const dying=!v.lit&&(i*c-v.dead)<26,tip=v.lit&&v.grow<v.len&&n-i<4,s=(i*7+Math.floor(v.x))%5,j=late&&Math.floor(t*18+i)%3===0?1:0;
    put(b,tuft(i<from?2:dying?2:tip?0:1,s),x,v.y,{dy:9+j+(i<from?3:0),flip:dir<0});
  }
  // the line one stands on is lit by what made it
  const a=Math.max(c0,Math.min(v.x+dir*from*c,v.x+dir*n*c)),z=Math.min(c1,Math.max(v.x+dir*from*c,v.x+dir*n*c));
  if(z>a){b.style(styles.leaf);b.rect(a,v.y,z-a,1.5,v.lit?0xb7d48e:0x929975);b.rect(a,v.y+1.5,z-a,1.5,v.lit?0x6ca676:0x6a6d52);}
  if(!v.lit&&v.dead>0&&v.dead<v.grow){fx.style({blend:'alpha',lit:false,z:0});for(let k=0;k<4;k++){const q=(t*1.4+k*.25)%1;fx.rect(v.x+dir*(v.dead+k*4),Math.round(v.y+4+q*20),2,2,0x929975,.8*(1-q));}}
  if(v.lit&&v.grow<v.len){fx.style(ADD);for(let k=0;k<4;k++)fx.part(v.x+dir*(v.grow+2-k*4),v.y-4+((k*5+Math.floor(t*20))%9),2,2,GOLDEN,.9-.2*k);}
}
/** (v6.7) The archive once the light has come down to it: a shaft from the open well to the floor, and what lies in it. */
const FALLS={x:0,y:0,color:[1,.84,.55],radius:120,intensity:.6,kind:'point',name:'fall'},POOL={...FALLS,name:'pool'};
export function drawFall(r,[x0,x1,,foot],t){
  const fx=r.fx,mid=(x0+x1)/2;fx.style(BEHIND);
  // (it widens in steps of the same grain as the light that falls in at the windows: no line down its middle, the archive has no ray)
  for(let k=0;k<3;k++){const w=(x1-x0)*(.36+k*.26);for(let y=0;y<foot;y+=16){const s=y/foot*(6+k*5),u=Math.round((w+s*2)/6)*6;fx.rect(Math.round(mid-u/2),y,u,16,WARM,(.15-.03*k)*(1-y/foot*.45));}}
  fx.style(ADD);for(let j=0;j<12;j++){const q=(t*.05+j*.083)%1;fx.part(Math.round(x0+4+(j*17)%(x1-x0-8)+Math.sin(t*.8+j)*4),Math.round(foot-q*foot),2,2,CORE,.7*Math.sin(q*Math.PI));}
  fx.rect(x0-10,foot-2,x1-x0+20,2,GOLDEN,.4);
  // what stands in the niches beside it catches some
  for(let j=0;j<12;j++){const q=Math.sin(t*.7+j*2.4);if(q>.1)fx.part(202+(j%3)*39+[-9,-2,6,10][j>>2]-(j%2)*2,j%2?131:223,2,2,GOLDEN,.75*q);}
  FALLS.x=mid;FALLS.y=70;r.addLight(FALLS);POOL.x=mid;POOL.y=foot-14;r.addLight(POOL);
}
