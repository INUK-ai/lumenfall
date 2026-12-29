// The lighthouse nobody keeps (v6.9, docs/decisions/0070), seen from within: brick the colour of burnt earth, old iron, and an evening that
// has gone blue in the windows. What turned the light still hangs there: wheels, chains, the weights that drove them. As in every region:
// what stands behind the play is darker than what is walked on, and has no line of light along its top.
import { RAMPS, BRICK, IRON, EVENING } from './ramps.js';
import { rng, plain, surface, stone, brushAt, crack } from './art.js';
import { shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, formFlat, formRound, formBevel, patternOf } from './grow.js';
import { ROOM_HEIGHT } from './world.js';
import { loose } from './dressing.js';

const {STONE,HAZE,BRONZE}=RAMPS;
const or=(a,b)=>shapeOp(a,b,'or'),sub=(a,b)=>shapeOp(a,b,'sub'),and=(a,b)=>shapeOp(a,b,'and');
const laid=(seed,cell,jitter=.25)=>patternOf('courses',{cell,jitter,seed,relief:2});
const slit=(x,y,w,h,e=0)=>or(shapeEllipse(x+w/2,y+w/2,w/2+e,w/2+e),shapeRect(x-e,y+w/2,w+e*2,h-w/2+e));
/** A wheel with teeth: n of them, R to their feet. hole: how much of it is open between the spokes. */
function wheel(p,x,y,R,n,z,seed,tone,ramp=IRON){
  let s=shapeEllipse(x,y,R,R);
  for(let k=0;k<n;k++){const a=k/n*Math.PI*2+seed,b=Math.PI/n*.52,q=(r,d)=>[x+Math.cos(a+d)*r,y+Math.sin(a+d)*r];s=or(s,shapePoly([...q(R-2,-b*1.25),...q(R+R*.14+2,-b),...q(R+R*.14+2,b),...q(R-2,b*1.25)]));}
  let gaps=null;for(let k=0;k<6;k++){const a=k/6*Math.PI*2+seed*.7,w=Math.PI/6-.16,q=(r,d)=>[x+Math.cos(a+d)*r,y+Math.sin(a+d)*r],g=shapePoly([...q(R*.30,-w*.6),...q(R*.76,-w),...q(R*.80,0),...q(R*.76,w),...q(R*.30,w*.6)]);gaps=gaps?or(gaps,g):g;}
  s=sub(s,gaps);surface(p,s,plain(ramp,tone,{wear:{amount:.25,run:5,cluster:12},vary:.5,seed}),z,formBevel(s,{width:2}));
  const hub=shapeEllipse(x,y,R*.16+2,R*.16+2);surface(p,hub,plain(ramp,tone+1,{seed}),z-.0004,formBevel(hub,{width:2,profile:'round'}));
}
/** Links, one flat and one on its edge, from y0 to y1. */
function chain(p,x,y0,y1,z,tone=2){brushAt(p,z);for(let y=y0,k=0;y<y1;y+=5,k++){if(k&1)p.rect(x-1,y,2,6,IRON[tone+1]);else{p.rect(x-2.5,y,1.5,5,IRON[tone]);p.rect(x+1,y,1.5,5,IRON[tone]);p.rect(x-1.5,y,3,1.5,IRON[tone+1]);}}}
export const tower={
  far(p,room){                                                         // the far side of the round wall: a stair goes up along it, past window after window
    const seed=room.seed,r=rng(seed*3+1),high=room.theme==='hollowlamp';
    surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,1,{detail:.5,vary:.6,seed,pattern:patternOf('courses',{cell:[15,6],jitter:.25,seed,relief:1})}),.955,formFlat());
    const W=high?34:19,H=high?190:92;
    loose(high?30:10,p.w,high?92:104,seed+3,(x,i)=>{
      const y=high?26:26+(i%3)*52,g=slit(x,y,W,H),f=sub(slit(x,y,W,H,5),g);
      surface(p,g,plain(EVENING,1,{detail:.2,vary:.3,seed:seed+i}),.952,formFlat());
      const low=and(g,shapeRect(x-6,y+H*.62,W+12,H));surface(p,low,plain(EVENING,2,{detail:.2,vary:.3,seed:seed+i+5}),.9518,formFlat());
      surface(p,f,plain(HAZE,2,{detail:.4,vary:.5,seed:seed+i}),.9505,formBevel(f,{width:2}));
      brushAt(p,.9502);p.rect(x+W/2-1,y+2,2,H-2,HAZE[0]);for(let k=1;k<H/26;k++)p.rect(x,y+k*26,W,2,HAZE[0]);
    },.18);
    if(high)return;
    for(let t=0;t<3;t++){const y0=300-t*132,n=Math.ceil(p.w/22)+2;for(let k=0;k<n;k++){const x=k*22-16,y=y0-k*7+(t%2?0:20),s=shapeRect(x,y,24,8);surface(p,s,plain(HAZE,3,{detail:.4,vary:.5,seed:seed+k+t*9}),.944,formBevel(s,{width:1}));brushAt(p,.9445);p.rect(x+2,y-17,1.5,17,HAZE[2]);}
      const rail=shapePoly([-16,y0-18+(t%2?0:20),p.w+30,y0-18-(p.w+46)/22*7+(t%2?0:20),p.w+30,y0-15-(p.w+46)/22*7+(t%2?0:20),-16,y0-15+(t%2?0:20)]);surface(p,rail,plain(HAZE,2,{seed}),.9442,formFlat());}
  },
  ruin(p,room){                                                        // piers of brick that carry the works: wheels, and what hung from them
    const seed=room.seed,r=rng(seed*5+3),high=room.theme==='hollowlamp';
    loose(high?60:-10,p.w+10,high?208:178,seed,(x,i)=>{
      const w=36+(i%3)*8,box=[x,-8,w,ROOM_HEIGHT+16],s=shapeRect(...box);
      surface(p,s,plain(BRICK,3,{detail:.7,vary:.8,wear:{amount:.25,run:6,cluster:14},pattern:laid(seed+i,[13,6]),seed:seed+i}),.808,formRound({of:'cylinder',box,bands:4}));
      for(const y of [36+(i%2)*22,150+(i%3)*18,238]){const b=shapeRect(x-4,y,w+8,9);surface(p,b,plain(IRON,3,{vary:.5,wear:.2,seed:seed+y}),.8065,formBevel(b,{width:2}));brushAt(p,.806);for(let q=x+2;q<x+w-2;q+=9)p.rect(q,y+3,3,3,IRON[5]);}
      if(i%2===0)wheel(p,x+w+44,high?66:78+(i%4)*36,26+(i%3)*8,14,.803,seed+i,2);
      else{wheel(p,x+w+32,44+(i%3)*30,17,11,.8035,seed+i,2);chain(p,x+w+16,-4,96+(i%3)*42,.802,2);const y=96+(i%3)*42,s2=or(or(shapeRect(x+w+14,y,4,8),shapeRect(x+w+16,y+6,4,8)),or(shapeRect(x+w+9,y+13,10,4),shapeRect(x+w+8,y+8,3,7)));surface(p,s2,plain(IRON,3,{wear:.3,vary:.5,seed:seed+i}),.8018,formBevel(s2,{width:2}));}
    },.2);
    for(const y of high?[14]:[14,206]){const g=shapeRect(-8,y,p.w+16,8);surface(p,g,plain(IRON,2,{vary:.6,wear:.25,seed:seed+y}),.8045,formBevel(g,{width:2}));brushAt(p,.804);for(let x=8;x<p.w;x+=17)p.rect(x,y+3,2,2,IRON[4]);}
  },
  wall(p,room,FL,keepOut){                                             // near by: brackets, coils of chain, and the cans the oil came in
    const seed=room.seed,r=rng(seed+10);
    loose(40,p.w-40,212,seed+2,(x,i)=>{
      if(keepOut&&x+70>keepOut[0]&&x-8<keepOut[1])return;
      const w=26,box=[x,-6,w,ROOM_HEIGHT+8],s=shapeEdge(shapeRect(...box),{kind:'chip',amp:2,cell:9,seed:seed+i,sides:'lr'});
      surface(p,s,plain(BRICK,3,{detail:.8,vary:.8,wear:{amount:.3,run:6,cluster:14},pattern:laid(seed+i*3,[13,6]),seed:seed+i}),.652,formFlat());
      const b=shapePoly([x+w,96+(i%3)*24,x+w+34,96+(i%3)*24,x+w+34,101+(i%3)*24,x+w+6,101+(i%3)*24,x+w,118+(i%3)*24]);surface(p,b,plain(IRON,2,{wear:.15,vary:.4,seed:seed+i}),.6505,formFlat());
      chain(p,x+w+29,101+(i%3)*24,150+(i%3)*30,.65,2);
      for(let k=0;k<2+i%2;k++){const X=x+w+10+k*15,h=20+((k+i)%2)*8,c=[X,FL-h,12,h],q=shapeRect(...c);surface(p,q,plain(k%2?BRONZE:IRON,k%2?2:3,{wear:.3,vary:.5,seed:seed+k+i}),.6495,formRound({of:'cylinder',box:c,bands:3}));const n=shapeRect(X+4,FL-h-5,4,5);surface(p,n,plain(IRON,3,{seed}),.6494,formFlat());}
    },.24);
  },
  front(){},                                                           // (no leaf hangs in here, and no blade of grass stands before it)
  mass(p,g,seed){                                                      // a wall of it: brick, bound with iron, and a plate over its head
    const sh=shapeRect(g.x,g.y,g.w,g.h);surface(p,sh,{...plain(BRICK,6,{detail:.9,vary:.9,pattern:laid(seed,[13,6]),wear:{amount:.35,run:6,cluster:14},seed}),occ:255},.42,formBevel(sh,{width:3}));
    const bands=[];if(g.y>0)bands.push(g.y+3);if(g.y+g.h<272)bands.push(g.y+g.h-9);for(let y=g.y+52;y<Math.min(262,g.y+g.h-20);y+=58)bands.push(y);
    for(const y of bands){const b=shapeRect(g.x-1,y,g.w+2,8);surface(p,b,{...plain(IRON,4,{wear:{amount:.25,run:6,cluster:10},vary:.5,seed:seed+y}),occ:255},.4185,formBevel(b,{width:2}));brushAt(p,.418);for(let x=g.x+4;x<g.x+g.w-4;x+=11)p.rect(x,y+3,2,2,IRON[7]);}
    for(let y=g.y+22+(seed%3)*8;y<Math.min(262,g.y+g.h-14);y+=74)crack(p,g.x+6+((y*7+seed)%Math.max(4,g.w-14)),y,10+(seed+y)%8,seed+y,.4195);
  },
  ground(p,g,seed){                                                    // plates of iron riveted over brick
    const r=rng(seed*17+3);
    const low=shapeRect(g.x,g.y+12,g.w,ROOM_HEIGHT-g.y-12);surface(p,low,{...plain(BRICK,4,{detail:.8,vary:.8,pattern:laid(seed+3,[17,8]),wear:{amount:.25,run:6,cluster:14},seed:seed+3}),occ:255},.417,formFlat());
    for(let x=g.x,k=0;x<g.x+g.w;k++){const w=Math.min(g.x+g.w-x,34+Math.floor(r()*3)*8),s=shapeRect(x,g.y+3,w,10);surface(p,s,{...plain(IRON,5,{detail:.5,vary:.5,wear:{amount:.3,run:7,cluster:12},seed:seed+k}),light:{gloss:.2},occ:255},.416,formBevel(s,{width:1}));brushAt(p,.4155);if(w>12)for(const q of [x+3,x+w-6])p.rect(q,g.y+6,3,3,IRON[7]);p.rect(x+w-1,g.y+3,1.5,10,IRON[1]);x+=w;}
    brushAt(p,.4157);p.rect(g.x,g.y+13,g.w,2,IRON[1]);
    for(let x=g.x+30+r()*50;x<g.x+g.w-12;x+=150)crack(p,x,g.y+20,12+r()*8,seed+x,.4165);
  },
};
