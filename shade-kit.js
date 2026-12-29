// The shade (v6.8, docs/decisions/0069): a court the light of the well never came to. Whoever lived here covered what they left with cloth, and
// the roots, which grow where it is dark, have had the rest. Pale roots and grey linen before a dusk the colour of plums. As in every
// region: what stands behind the play is darker than what is walked on, and has no line of light along its top.
import { RAMPS } from './ramps.js';
import { rng, plain, surface, stone, root, brushAt, crack } from './art.js';
import { shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, formFlat, formRound, formBevel, patternOf } from './grow.js';
import { ROOM_HEIGHT } from './world.js';
import { loose } from './dressing.js';

const {STONE,TIMBER,HAZE,BRONZE,MOSS}=RAMPS;
/** Linen that has hung a long time, and the pale skin of a root that never saw the sun: both out of tones the palette has. */
export const LINEN=[0x1f2626,0x2f3835,0x3b4b4e,0x47493f,0x5c6159,0x6e705d,0x829b91,0x9c9b82,0xb3b094],PALE=[0x241d19,0x3c2f26,0x47493f,0x594536,0x6e705d,0x7f7a63,0x9c9b82,0xb8b295,0xcbc5a7];
const and=(a,b)=>shapeOp(a,b,'and'),sub=(a,b)=>shapeOp(a,b,'sub'),or=(a,b)=>shapeOp(a,b,'or');
/** A cloth hung by a few points: it sags between them, falls in folds from each, and its hem is worn. tone: its place on the ramp. */
export function cloth(p,x,y,w,h,z,seed,{tone=3,pins=3,sag=9}={}){
  const r=rng(seed*13+5),step=w/(pins-1),top=q=>{const u=(q%step)/step;return y+Math.sin(u*Math.PI)*sag;},line=[],hem=[];
  for(let q=0;q<=w;q+=6)line.push(x+q,top(Math.min(q,w-.01)));
  for(let q=w;q>=0;q-=9){const d=h-Math.floor(r()*4)*5;hem.push(x+q,y+d,x+Math.max(0,q-9),y+d);}
  const s=shapePoly([...line,...hem]);surface(p,s,plain(LINEN,tone,{detail:.35,vary:.3,seed}),z,formFlat());
  // the folds: long, straight, each a light one beside a dark one, closest where it is held
  for(let k=0;k<pins;k++)for(let j=-2;j<=2;j++){
    const a=x+k*step+j*2.5,b=x+k*step+j*(step/5.4)+(r()-.5)*4,w0=2,w1=4+Math.floor(r()*3)*2;if(b<x-4||b>x+w+4)continue;
    const f=and(s,shapePoly([a,y,a+w0,y,b+w1,y+h+6,b,y+h+6]));surface(p,f,plain(LINEN,Math.max(0,Math.min(8,tone+(j%2?-1:1))),{detail:.15,vary:.2,seed:seed+j}),z-.0003,formFlat());}
  brushAt(p,z-.0006);for(let k=0;k<pins;k++)p.rect(x+k*step-2,top(Math.min(k*step,w-.01))-3,4,6,TIMBER[4]);
}
/** A post of old timber, a little out of true. */
const post=(p,x,w,z,seed,tone=3,y=-6)=>{const box=[x,y,w,ROOM_HEIGHT+8-y];surface(p,shapeRect(...box),plain(TIMBER,tone,{wear:.3,vary:.6,seed}),z,formRound({of:'cylinder',box,bands:3}));};
export const shade={
  far(p,room){                                                         // aisle behind aisle, each closed with a cloth that has not been drawn aside since
    const seed=room.seed,r=rng(seed*3+1);
    surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,1,{detail:.4,vary:.5,seed}),.955,formFlat());
    if(room.theme==='coldnest'){                                       // the bowl of something woven, as wide as the room
      for(let k=0;k<26;k++){const y=70+r()*190,x=-60+r()*(p.w+60),l=130+r()*160,d=(k%2?1:-1)*(18+r()*30);root(p,[[x,y],[x+l*.5,y+d*.7],[x+l,y+d]],[5+r()*5,2],.95-k*.0002,seed+k,k%3?HAZE:TIMBER,k%3?3:1);}
      return;
    }
    if(room.theme==='stiltway'){                                       // a wood that stands on its own roots
      loose(-20,p.w+30,64,seed,(x,i)=>{const h=120+Math.floor(r()*5)*18;root(p,[[x,-8],[x+4,h*.5],[x-2,h]],[7,5],.95,seed+i,HAZE,3);
        for(const d of [-1,1])for(let k=0;k<2;k++)root(p,[[x,h-20-k*24],[x+d*(14+k*8),h+20],[x+d*(20+k*14),p.h+6]],[4,2],.949,seed+i*3+k,HAZE,3-k);},.35);
      return;
    }
    for(let t=0;t<2;t++){const y=34+t*22,z=.95-t*.006;
      loose(-30+t*50,p.w+30,112,seed+t,(x,i,gap)=>{const w=gap-14;cloth(p,x+10,y,w,190+t*20,z,seed+i*5+t,{tone:t?1:0,pins:3+(i%2),sag:12});post(p,x,7,z-.001,seed+i,t?1:0);},.24);}
  },
  ruin(p,room){                                                        // the roots that came down through the roof, and what they carry
    const seed=room.seed,r=rng(seed*5+3);
    if(room.theme==='coldnest'){                                       // the rim of the great nest: branch over branch, all one way round
      for(let k=0;k<34;k++){const u=k/34,x=-40+u*(p.w+60),y=206+Math.sin(u*Math.PI)*46+(r()-.5)*60,l=100+r()*120,d=(r()-.4)*46;root(p,[[x-l*.4,y-d],[x,y+(r()-.5)*14],[x+l*.6,y+d]],[6+r()*7,2.5],.81-k*.0003,seed+k,TIMBER,2+k%2);}
      for(let i=0;i<4;i++){const x=70+i*190+r()*60;root(p,[[x,-10],[x+16,54],[x-10,120]],[12,3],.8,seed+60+i,PALE,1);}
      return;
    }
    loose(10,p.w,room.theme==='stiltway'?150:182,seed,(x,i)=>{
      const lean=(i%2?1:-1)*(16+r()*22),w=15+Math.floor(r()*3)*5;
      root(p,[[x,-14],[x+lean*.6,70],[x-lean*.3,150],[x+lean*.4,ROOM_HEIGHT+8]],[w,w*.62],.8,seed+i*7,TIMBER,3);
      root(p,[[x+w*.3,-14],[x+lean*.5+12,96],[x+lean*.1+4,184],[x+lean*.8+20,ROOM_HEIGHT+8]],[7,4],.7985,seed+i*7+1,PALE,1);
      root(p,[[x-4,-14],[x-26-r()*14,60],[x-20,128+r()*30]],[6,1.6],.8,seed+i*7+2,PALE,1);
      if(room.theme==='shadecourt'&&i%2===0)cloth(p,x+30,44+(i%3)*14,84,150+(i%3)*12,.803,seed+i,{tone:2,pins:3});
    },.3);
  },
  wall(p,room,FL,keepOut){                                             // near by: frames that carried a cloth, one still does, and stools under them
    const seed=room.seed,r=rng(seed+10);
    if(room.theme==='coldnest')return;
    loose(24,p.w-40,room.theme==='stiltway'?230:196,seed+2,(x,i)=>{
      if(keepOut&&x+92>keepOut[0]&&x-8<keepOut[1])return;
      const y=96+(i%3)*22;for(const q of [x,x+80])post(p,q,6,.65,seed+i+q,2,y-10);
      surface(p,shapeRect(x-10,y,106,6),plain(TIMBER,2,{vary:.4,seed:seed+i}),.6495,formFlat());
      if(i%3!==1)cloth(p,x+8,y+5,i%2?70:48,FL-y-30-(i%2)*24,.645,seed+i*3,{tone:3,pins:i%2?4:3,sag:7});
      else{root(p,[[x+30,y+4],[x+24,y+50],[x+44,y+96],[x+34,FL+8]],[6,3],.644,seed+i,PALE,2);root(p,[[x+56,y+4],[x+62,y+34],[x+50,y+70]],[4,1.5],.644,seed+i+1,PALE,2);}
    },.26);
  },
  ground(p,g,seed){                                                    // trodden earth, ash in it, and roots that come up through and go down again
    const r=rng(seed*17+3);
    surface(p,shapeRect(g.x,g.y+3,g.w,ROOM_HEIGHT-g.y),{...plain(TIMBER,3,{detail:.7,vary:.7,seed:seed+3}),occ:255},.417,formFlat());
    const lip=shapeEdge(shapeRect(g.x,g.y+3,g.w,11),{kind:'chip',amp:4,cell:11,seed:seed+9,sides:'bottom'});surface(p,lip,{...stone(seed+40,6),occ:255},.416,formFlat());
    for(let x=g.x+10+r()*40;x<g.x+g.w-50;x+=62+r()*70){const l=34+r()*44,d=9+r()*14;root(p,[[x,g.y+15],[x+l*.3,g.y+17+d],[x+l*.7,g.y+15+d*.7],[x+l,g.y+24+d]],[5,2],.4155,seed+Math.round(x),PALE,3);}
    for(let k=0;k<g.w/70;k++){const x=g.x+10+r()*(g.w-20),y=g.y+20+r()*22;brushAt(p,.4158);p.rect(x,y,4,2,TIMBER[6]);p.rect(x+2,y+2,2,2,TIMBER[1]);}
  },
};
/** Bars: iron grown rusty that a hand's width of light goes through. What stops a body and no light has to look so from afar. */
export function barsArt(p,g,seed){
  const up=g.h>=g.w;p=p;
  const rod=(x,y,w,h,k)=>{const s=shapeRect(x,y,w,h);surface(p,s,{...plain(BRONZE,3+k%2,{wear:.4,vary:.5,seed:seed+k}),occ:0},.418,formRound({of:'cylinder',box:[x,y,w,h],bands:3}));};
  if(up){const n=Math.max(2,Math.round(g.w/4)),q=(g.w-2)/(n-1);for(let i=0;i<n;i++)rod(g.x+i*q,g.y,2,g.h,i);for(let y=g.y+10;y<g.y+g.h-4;y+=44){const s=shapeRect(g.x-2,y,g.w+4,4);surface(p,s,{...plain(BRONZE,4,{seed}),occ:0},.4175,formBevel(s,{width:1}));}}
  else{for(let y=g.y;y<g.y+g.h-1;y+=Math.max(4,(g.h-2)/Math.max(1,Math.round(g.h/5)-1)))rod(g.x,y,g.w,2,Math.round(y));
    for(let x=g.x+4;x<g.x+g.w;x+=12)rod(x,g.y,2,g.h,Math.round(x));brushAt(p,.4072);p.rect(g.x,g.y,g.w,2,BRONZE[6]);}
}
