// The lamps that look (v6.9, docs/decisions/0070): the light they throw and where stone stops it, the small ones on the stair and the great
// one with nothing in it, its weights and plates, and the ember that stays. beam.js and hollow.js have the rules and know nothing of this.
// Everything solid is moulded in the grain of the other things (mould.js); only light is light.
import { styles } from './art.js';
import { makeStyle } from './engine/pixelcore.js';
import { S, RX, RY } from './grow.js';
import { BEAM } from './beam.js';
import { HOLLOW } from './hollow.js';
import { ell, cap, limb, poly, cutBy, lathe, mould as mouldOf, coarse, hash } from './mould.js';
import { put, shadowsOn, cutL, cutR } from './shade-art.js';
import { BRONZE, STONE, IRON } from './ramps.js';

const GOLDEN=0xffe6ad,CORE=0xfff6dc,COLD=0xcbe2e2,HOT=0xffc782,AMBER=[0x88551c,0xd67010,0xf9bf59,0xfee183,0xfff6dc];
const ADD={blend:'add',lit:false,z:0},AIR={blend:'add',lit:false,z:.31},EDGE={blend:'add',lit:false,z:.305};
const KEEP=new Map(),kept=(name,fn)=>(...a)=>{const k=name+a.join();let m=KEEP.get(k);if(!m)KEEP.set(k,m=fn(...a));return m;};
const mould=P=>mouldOf(P.map(p=>Array.isArray(p[0])?[p[0].flat(9),...p.slice(1)]:p));
const bar=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const v=(y-y0)/(y1-y0)*2-1;return [0,v,Math.sqrt(Math.max(0,1-v*v)),(x-x0)/(x1-x0),v];}});
const rod=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const u=(x-x0)/(x1-x0)*2-1;return [u,0,Math.sqrt(Math.max(0,1-u*u)),u,(y-y0)/(y1-y0)];}});
const ringOf=(x,y,R,w)=>cutBy(ell(x,y,R,R),ell(x,y,R-w,R-w));

/** So near its own light it takes little of it, or it is burnt to chalk. */
const CAGE=makeStyle({z:.455,occ:0,emis:0,emisGI:null,outline:null,shade:'flat',receive:.10});
// ---- the light: a wedge from (x, y) along a, in whole steps, with the shadows cut out of it row by row
const ROWS=2/S,on2=v=>Math.round(v*S/2)*2/S,cot=a=>Math.cos(a)/Math.sin(a);
/** half: rad to either side; far: how far it goes; from: where it starts. */
function wedge(fx,x0,y0,a,half,far,rects,color,alpha,c0,c1){
  const lo=a-half,hi=a+half;
  for(const side of [1,-1]){                                           // the rows under it, and those over it
    // under it the angles 0..π count, over it -π..0 (or π..2π)
    let p=lo,q=hi;if(side>0){p=Math.max(p,.004);q=Math.min(q,Math.PI-.004);}else if(hi>Math.PI){p=Math.max(p,Math.PI+.004);q=hi;}else{q=Math.min(q,-.004);}
    if(p>=q)continue;const reach=side>0?Math.min(320-y0,far):Math.min(y0-14,far);
    for(let d=ROWS*.5;d<reach;d+=ROWS){
      const dy=side*d,y=y0+dy;let l=dy*cot(side>0?q:p),r=dy*cot(side>0?p:q);if(l>r){const k=l;l=r;r=k;}
      const R=Math.sqrt(Math.max(0,far*far-dy*dy));l=Math.max(l,-R,c0-x0);r=Math.min(r,R,c1-x0);if(r-l<1)continue;
      const n=shadowsOn(x0,y0,y+.013,far,rects);let x=l;
      for(let i=0;i<=n&&x<r;i++){const to=i<n?Math.min(r,cutL[i]):r;if(to-x>.6){const A=on2(x0+x),B=on2(x0+to);if(B>A)fx.part(A,y-ROWS*.5,B-A,ROWS,color,alpha);}if(i<n)x=Math.max(x,cutR[i]);}
    }
  }
}
/** What a lamp throws into the room. wind: 0..1, how far it has opened before it flares. */
function shine(r,B,t,rects,wind,flare){
  const fx=r.fx,c0=r.camera.x-10,c1=c0+500;
  if(flare>0){fx.style(AIR);wedge(fx,B.x,B.y,B.a,BEAM.fan,B.far,rects,HOT,.30*flare,c0,c1);wedge(fx,B.x,B.y,B.a,BEAM.fan*.62,B.far,rects,CORE,.26*flare,c0,c1);return;}
  if(!B.on)return;
  const q=B.hot?B.heat/BEAM.warm:0,held=B.at?1:.72,flick=1+.05*Math.sin(t*7.3)+(q>0?.18*q*Math.sin(t*34):0),c=B.hot?(q>.45?HOT:GOLDEN):COLD;
  fx.style(AIR);
  wedge(fx,B.x,B.y,B.a,BEAM.half*1.35,B.far,rects,c,(.055+.05*q)*held*flick,c0,c1);
  wedge(fx,B.x,B.y,B.a,BEAM.half*.8,B.far,rects,c,(.075+.09*q)*held*flick,c0,c1);
  wedge(fx,B.x,B.y,B.a,BEAM.half*.3,B.far,rects,B.hot?CORE:COLD,(.07+.10*q)*held*flick,c0,c1);
  // before it flares it opens like a fan: as far as that goes, so far it will burn, and what lies in shadow stays dark
  if(wind>0){const w=BEAM.half+(BEAM.fan-BEAM.half)*Math.min(1,wind*1.5);wedge(fx,B.x,B.y,B.a,w,B.far,rects,HOT,.08+.17*wind*(.88+.12*Math.sin(t*(20+wind*30))),c0,c1);
    fx.style(EDGE);for(const e of [-w,w])wedge(fx,B.x,B.y,B.a+e*.985,.007,B.far,rects,CORE,.28+.34*wind,c0,c1);}
}
const EYE={color:[1,.80,.50],kind:'point',important:true,name:'beam-lamp'},LIGHTS=[0,1,2,3].map(()=>({...EYE,x:0,y:0,radius:70,intensity:.8}));

// ---- a small lamp: a drum of iron on a bracket, and a lens that turns in it
const drumArt=kept('drum',()=>mould([[lathe(0,-34,-27,q=>3+q*9),IRON,.2,.8],[ell(0,-17,13.5,13.5),IRON,.08,.62,{steps:4}],[ell(0,-17,9.4,9.4),[0x0f141c,0x17242a],0,1,{flat:1}],[bar(-14,-19,-9.5,-14),IRON,.3,.95],[bar(9.5,-19,14,-14),IRON,.3,.95],[lathe(0,-5,0,q=>7-q*4),IRON,.1,.6]]));
const lensArt=kept('lens',(R,hot)=>mould([[ell(0,-R-1,R,R),hot?BRONZE:STONE,.3,.95],[ell(0,-R-1,R*.72,R*.72),hot?AMBER:[0x5f8c80,0x8eaa8a,0xc9ecd6,0xfffbe8],.35,1,{steps:3,glow:1,tex:(nx,ny,nz,u,v)=>R>8&&(Math.round((v+1)*R*.72)>>1)%3===0?-1:0}]]));
const linkArt=kept('link',h=>{const P=[];for(let y=0,k=0;y<h;y+=6,k++)P.push(k&1?[rod(-1.2,-h+y,1.2,Math.min(0,-h+y+7)),IRON,.3,.8]:[cutBy(ell(0,-h+y+3.2,3.2,4.2),ell(0,-h+y+3.2,1.3,2.3)),IRON,.2,.85]);return mould(P);});
// ---- the great one: a cage as wide as a door, ring in ring of old glass, and in the middle nothing
const cageArt=kept('cage',()=>{const P=[],R=42;P.push([lathe(0,-R*2-30,-R*2-6,q=>8+q*q*30),IRON,.15,.8,{steps:5}],[ell(0,-R-4,R,R),IRON,.05,.5,{steps:5,tex:(nx,ny,nz,u,v)=>Math.hypot(u,v)>.9?1:0}],[ell(0,-R-4,R-7,R-7),[0x0f141c,0x1f2626,0x2f3835],0,.7,{steps:3}]);
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2+.26,c=Math.cos(a),s=Math.sin(a);if(k===4||k===9)continue;P.push([limb([[c*(R-8),-R-4+s*(R-8)],[c*(R-1),-R-4+s*(R-1)]],2.2),BRONZE,.2,.8]);}
  P.push([ringOf(0,-R-4,R-7,3.4),STONE,.2,.72],[ringOf(0,-R-4,R-15,3),STONE,.14,.6]);
  for(const x of [-1,1])P.push([bar(x*R*.58-4,-R*.5,x*R*.58+4,-8),IRON,.15,.7,{steps:4}]);
  P.push([lathe(0,-9,0,q=>30-q*8),IRON,.15,.85,{steps:5}],[bar(-32,-11,32,-7),BRONZE,.2,.8]);return coarse(mould(P));});
const flameArt=kept('flame',(k,big)=>{const s=big===1?1.6:(big||10)/10,w=[0,1.2,-.8][k],F=(a,b)=>({b:[-a-3,-b-1,a+3,0],at(x,y){const v=-y/b;if(v<0||v>1)return null;const m=Math.sin(v*3+k*2)*w*v,h=a*Math.sin(Math.PI*Math.sqrt(v*.94+.05));return Math.abs(x-m)<h?[0,0,1,(x-m)/h,v]:null;}});
  return mould([[F(7*s,19*s),[0xd67010],0,1,{flat:1,glow:1}],[F(4.8*s,14*s),[0xf9bf59],0,1,{flat:1,glow:1}],[F(2.6*s,8*s),[0xfff6dc],0,1,{flat:1,glow:1}]]);});
// ---- what drove it: weights bound in rope, and plates let down on chains
const weightArt=kept('weight',()=>coarse(mould([[ringOf(0,-50,5,2.4),IRON,.3,1],[lathe(0,-45,-1,q=>q<.12?5:q<.86?9+q*8:16-(q-.86)*30),IRON,.12,.86,{steps:5}],[lathe(0,-30,-26,()=>14),BRONZE,.2,.8],[lathe(0,-13,-9,()=>17),BRONZE,.2,.8],[[limb([[-8,-45],[4,-40],[9,-44]],1.7),limb([[8,-46],[-3,-41],[-8,-38]],1.7)],[0x594536,0x7f6446,0xb8b295],.2,1]])));
const plateArt=kept('plate',w=>{const W=w*S/2,P=[[bar(-W,-14,W,-4),IRON,.25,.9,{steps:4,tex:(nx,ny,nz,u,v,x)=>((x+99)%13)<1.2?-2:0}],[bar(-W,-14,W,-12),IRON,.9,1,{flat:1}],[bar(-W+3,-4,W-3,0),IRON,.05,.4]];for(let x=-W+5;x<W-3;x+=13)P.push([ell(x+2,-9,1.7,1.7),BRONZE,.4,1]);return coarse(mould(P));});
const lidArt=kept('lid',w=>{const W=w*S/2,P=[];for(let x=-W+3;x<W;x+=8)P.push([rod(x,-9,x+3,0),IRON,.15,.8]);P.push([bar(-W,-11,W,-7),IRON,.3,1],[bar(-W,-3,W,0),IRON,.1,.6]);return coarse(mould(P));});

/** All that hangs in the lighthouse. T: the great lamp's state (main.js), or null in the other rooms. */
export function drawTower(r,W,T,t,{room,rects}){
  const D=W&&W.dark,b=r.batch,fx=r.fx;if(!D||!room.tower)return;
  const cam=r.camera.x,seen=(x,w=40)=>x+w>cam-10&&x-w<cam+490,H=T&&T.h,done=D.done;
  (room.works.dark.beams||[]).forEach((def,i)=>{
    const B=D.beams[i],[x,y]=def.at,great=!!room.hollow,near=seen(x,60);
    if(great)return greatLamp(r,T,B,x,y,t,room);
    if(near){
      put(b,linkArt(Math.round((y-16)*S)-22),x,y-13,{style:styles.prop});put(b,drumArt(),x,y+13,{style:styles.prop});
      if(B){const d=B.on?4.4:0,ex=x+Math.cos(B.a)*d,ey=y+Math.sin(B.a)*d,R=B.hot?7:6;put(b,lensArt(R,B.hot?1:0),ex,ey+(R+1)/S,{style:styles.prop});}
      else put(b,flameArt(Math.floor(t*7+i)%3,0),x,y+5,{style:styles.prop});
    }
    const L=LIGHTS[i];L.x=x;L.y=y+4;L.radius=B?64:120;L.intensity=B?.7+.5*(B.heat/BEAM.warm):.8;L.color=B&&!B.hot?[.74,.88,.92]:EYE.color;if(near)r.addLight(L);
  });
  for(const p of D.plates){
    if(p.at!==D.stage||!seen(p.x+p.w/2,60))continue;
    const q=T?Math.min(1,T.fall/.55):1,drop=Math.round((1-q)*(1-q)*-(p.y+20)*S),X=p.x+p.w/2;
    for(const c of [-1,1])put(b,linkArt(Math.round((p.y-10)*S)),X+c*(p.w/2-4),p.y+1,{dy:drop,style:styles.prop});
    put(b,plateArt(p.w),X,p.y+14/S,{dy:drop,style:styles.slab});
  }
  if(H)hung(r,H,T,t,room,seen);
  if(rects)for(const B of D.beams){const wind=H&&H.state==='wind'?H.t/HOLLOW.wind:0,flare=H&&H.state==='flare'?1-Math.pow(H.t/HOLLOW.flare,2)*.7:0;shine(r,B,t,rects,wind,flare);}
}
/** The weights that still hang, the chains that go from them over the roof to the lamp, and the one that has just been cut. */
function hung(r,H,T,t,room,seen){
  const b=r.batch,fx=r.fx,N=room.hollow;
  N.weights.forEach(([x,y],i)=>{
    const gone=i<H.stage,sway=Math.round(Math.sin(t*.9+i*2)*1.4);if(!seen(x,60))return;
    const roof=x>632&&y>136?88:16;
    if(!gone){
      put(b,linkArt(Math.max(8,Math.round((y-roof)*S)-20)),x,y-14,{dx:sway>>1,style:styles.prop});put(b,weightArt(),x,y+18,{dx:sway,style:styles.slab});
      if(i===H.stage&&H.state!=='sleep'){const k=(t*.8)%1.6;fx.style(ADD);if(k<.5)fx.star(x-3,y-13,k<.12||k>.4?2:4,GOLDEN,.9,2);}   // (the rope it hangs by: worn, and it catches the light)
    }else put(b,linkArt(Math.max(8,Math.round((y-roof)*S*.5))),x,roof+(y-roof)*.5,{dx:Math.round(Math.sin(t*2+i)*2),style:styles.prop});
  });
  if(H.stage>0&&T.fall<1.4){const [x,y]=N.weights[H.stage-1],end=272-18,q=T.fall,Y=Math.min(end,y+430*q*q);put(b,weightArt(),x,Y+18,{style:styles.slab});}
  if(T.on&&!H.over){const d=room.doors.find(d=>d.side==='down');if(d){const q=Math.min(1,T.t*3.2);put(b,lidArt(d.at[1]-d.at[0]),(d.at[0]+d.at[1])/2,275,{dx:Math.round((q-1)*(d.at[1]-d.at[0])*S),style:styles.slab});}}
}
const GREAT={...EYE,x:0,y:0,radius:150,intensity:1,name:'great-lamp'};
function greatLamp(r,T,B,x,y,t,room){
  const b=r.batch,fx=r.fx,cam=r.camera.x,H=T.h,warm=T.warm;if(x+80<cam||x-80>cam+490)return;
  const quake=H.state==='wind'?Math.round(Math.sin(t*50)*(H.t>.5?1.4:.6)):H.state==='shake'?Math.round(Math.sin(t*36)*Math.max(0,2-H.t*1.6)):0,low=y+46/S;
  put(b,cageArt(),x,low,{dx:quake,style:CAGE});
  if(warm>=0){                                                         // the ember in its cradle: it stands a while before it is a flame
    const k=Math.min(1,warm/1.6);if(warm>.25)put(b,flameArt(Math.floor(t*6)%3,k>.6?1:0),x,y+10,{style:styles.prop});
    fx.style(ADD);for(let i=0;i<6;i++){const q=(t*.3+i/6)%1;fx.part(x-14+((i*11)%29),y+8-q*44,2,2,i%2?GOLDEN:HOT,.6*(1-q)*k);}
    GREAT.x=x;GREAT.y=y+4;GREAT.radius=90+130*k;GREAT.intensity=1.3*k;r.addLight(GREAT);return;
  }
  // an eye with no fire in it: a glass that goes about in its rings, wide when it has seen something, small when it has not
  const open=H.state==='sleep'?0:H.state==='rest'||H.state==='shake'?.35:B.at?1:.8,R=Math.round(5+open*7),d=H.state==='sleep'?0:11,ex=x+Math.cos(B.a)*d,ey=y+Math.sin(B.a)*d;
  if(open>0)put(b,lensArt(R,1),ex,ey+(R+1)/S,{dx:quake,style:styles.prop});
  else{fx.style(ADD);fx.part(x-3,y,6,2,HOT,.35+.2*Math.sin(t*1.3));}
  if(H.state==='wind'){fx.style(ADD);const q=H.t/HOLLOW.wind;for(let i=0;i<10;i++){const a=i/10*Math.PI*2+t*.6,D=(1-((t*1.7+i*.37)%1))*46;fx.part(ex+Math.cos(a)*D,ey+Math.sin(a)*D,2,2,GOLDEN,.8*q);}}
  GREAT.x=ex;GREAT.y=ey;GREAT.radius=H.state==='flare'?260:80+60*open;GREAT.intensity=H.state==='flare'?1.5:.35+.7*open+(H.state==='wind'?.6*H.t/HOLLOW.wind:0);r.addLight(GREAT);
}
// ---- the ember that stays where the lantern was called from
const STAYS={...EYE,x:0,y:0,radius:88,intensity:.6,name:'ember'};
export function drawEmber(r,E,t,life){
  const b=r.batch,fx=r.fx,q=Math.min(1,E.left/1.6),blink=E.left<1.6&&Math.floor(t*9)%3===0?.55:1,born=Math.min(1,(life-E.left)*5);
  put(b,flameArt(Math.floor(t*7)%3,Math.max(3,Math.round(6*(.55+.45*q)*born))),E.x,E.y+6,{style:styles.prop});
  fx.style(ADD);fx.part(E.x-11,E.y+4.5,22,1.5,HOT,.30*q*blink);for(const [dx,w] of [[-8,3],[-4.5,1.5],[4.5,3],[9,1.5]])fx.part(E.x+dx-w/2,E.y+3,w,1.5,dx<0?GOLDEN:HOT,.75*q*blink*born);for(let i=0;i<3;i++){const k=(t*.55+i/3)%1;fx.part(E.x-3+i*3,E.y-4-k*16,2,2,GOLDEN,.55*(1-k)*q);}
  STAYS.x=E.x;STAYS.y=E.y;STAYS.intensity=.62*q*blink*born;r.addLight(STAYS);
}
