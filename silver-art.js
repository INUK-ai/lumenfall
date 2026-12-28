// The silver way (v6.7, docs/decisions/0068): where the morning of the greenhouse was handed down from mirror to mirror. Black glass in thin
// brass, an indigo dark, and nothing green but where the light goes. Everything here stands behind the play, is darker than what is
// walked on, and has no line of light along its top.
import { RAMPS } from './ramps.js';
import { rng, plain, surface, stone, brushAt, crack } from './art.js';
import { shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, shapeCurve, formFlat, formRound, formBevel, patternOf } from './grow.js';
import { ROOM_HEIGHT } from './world.js';
import { loose } from './dressing.js';

const {STONE,BRONZE,HAZE,FROST,VERDIGRIS,IVORY}=RAMPS;
const or=(a,b)=>shapeOp(a,b,'or'),sub=(a,b)=>shapeOp(a,b,'sub'),and=(a,b)=>shapeOp(a,b,'and');
/** A tall glass with a round head: x its left side, y its top. */
const pane=(x,y,w,h,e=0)=>or(shapeEllipse(x+w/2,y+w/2,w/2+e,w/2+e),shapeRect(x-e,y+w/2,w+e*2,h-w/2+e));
/** What a dark mirror shows: a few slanting bands of the light that is not there, in steps, never to its edge. */
function sheen(p,glass,x,y,w,h,z,seed,tone=1){
  const r=rng(seed),n=1+(w>40?1:0);
  for(let k=0;k<n;k++){
    const a=x+w*(.12+.34*k+r()*.12),b=w*(.12+r()*.1),y0=y+h*(.1+r()*.12),y1=y0+h*(.34+r()*.22),s=and(glass,shapePoly([a+w*.3,y0,a+w*.3+b,y0,a+b,y1,a,y1]));
    surface(p,s,plain(FROST,tone,{detail:.2,vary:.2,seed:seed+k}),z,formFlat());
  }
}
/** One mirror of the gallery, whole or blind or broken. */
function mirror(p,x,y,w,h,z,seed,{tone=1,frame=2,broken=false,foot=true}={}){
  const g=pane(x,y,w,h),f=sub(pane(x,y,w,h,w>40?4:3),pane(x,y,w,h,-1));
  surface(p,g,plain(HAZE,broken?0:1,{light:{gloss:.5,receive:.5},detail:.3,vary:.35,seed}),z,formFlat());
  if(!broken)sheen(p,g,x,y,w,h,z-.0004,seed+5,tone);
  else{                                                                // what is left of it stands in its corners
    for(const [a,b,c,d,e,q] of [[0,.98,0,.62,.46,.98],[1,.98,1,.5,.62,.98],[0,.3,0,.5,.3,.36]]){const s=and(g,shapePoly([x+w*a,y+h*b,x+w*c,y+h*d,x+w*e,y+h*q]));surface(p,s,plain(FROST,1,{light:{gloss:.5},vary:.3,seed:seed+a*7}),z-.0004,formFlat());}
  }
  surface(p,f,plain(BRONZE,frame,{light:{gloss:.35},detail:.5,vary:.5,wear:{amount:.2,run:5,cluster:10},seed:seed+1}),z-.0008,formBevel(f,{width:2,profile:'round'}));
  if(foot){const s=shapeRect(x-6,y+h,w+12,5);surface(p,s,plain(BRONZE,Math.max(1,frame-1),{seed}),z-.001,formBevel(s,{width:2}));}
  if(w>30){brushAt(p,z-.0012);p.rect(x+w/2-3,y-7,6,6,BRONZE[frame+2]);p.rect(x+w/2-1.5,y-10,3,3,BRONZE[frame+3]);}
}
export const silver={
  far(p,room){                                                         // tier over tier of small blind mirrors, up into the dark
    const seed=room.seed,r=rng(seed*3+1),W=shapeRect(0,0,p.w,p.h);
    surface(p,W,plain(HAZE,2,{detail:.4,vary:.5,seed,pattern:patternOf('courses',{cell:[26,13],jitter:.2,seed,relief:1})}),.955,formFlat());
    for(let t=0;t<3;t++){
      const y=14+t*84,sill=shapeRect(-6,y+72,p.w+12,6);surface(p,sill,plain(HAZE,3,{detail:.3,seed:seed+t}),.946,formBevel(sill,{width:2}));
      loose(-10,p.w+20,38,seed+t*7,(x,i)=>{const w=16+Math.floor(r()*3)*3,h=50+Math.floor(r()*3)*5,g=pane(x,y+72-h,w,h);
        surface(p,pane(x,y+72-h,w,h,2),plain(HAZE,4,{detail:.3,seed:seed+i}),.95,formFlat());surface(p,g,plain(HAZE,i%4===1?0:1,{detail:.2,vary:.3,seed:seed+i}),.949,formFlat());
        if((i+t)%3===0){const s=and(g,shapePoly([x+w*.6,y+78-h,x+w*.9,y+78-h,x+w*.4,y+52,x+w*.1,y+52]));surface(p,s,plain(FROST,0,{seed:seed+i}),.948,formFlat());}},.2);
    }
  },
  ruin(p,room){
    const seed=room.seed,r=rng(seed*5+3);
    if(room.theme==='dawnwell'){                                       // the inside of a round shaft: ring over ring of a stair that goes down with it, and mirrors along it that hang askew
      const cx=p.w*.46,R=p.w*.56;
      for(let t=0;t<5;t++){const y=4+t*64,e=sub(shapeEllipse(cx,y,R,30),shapeEllipse(cx,y-7,R+4,30)),b=and(e,shapeRect(0,y-4,p.w,60));
        surface(p,b,{...stone(seed+t,4,.5),vary:.7},.806,formBevel(b,{width:3}));const l=and(sub(shapeEllipse(cx,y-12,R,30),shapeEllipse(cx,y-14,R+2,30)),shapeRect(0,y-16,p.w,50));surface(p,l,plain(BRONZE,1,{light:{gloss:.15},vary:.5,seed:seed+t}),.804,formFlat());
        for(let x=12+(t%2)*20;x<p.w;x+=40){const q=(x-cx)/R;if(Math.abs(q)>=.98)continue;const yy=y-12+30*Math.sqrt(1-q*q);brushAt(p,.8042);p.rect(x,yy,2,8,BRONZE[1]);}}
      loose(26,p.w-20,118,seed,(x,i)=>{const w=[30,24,36][i%3],h=[70,56,82][i%3],y=26+(i*2%3)*52;mirror(p,x,y,w,h,.8,seed+i*9,{broken:i%4===2,foot:false,tone:0});brushAt(p,.8005);p.rect(x+w/2-1,-4,2,y-2,BRONZE[2]);},.3);
      return;
    }
    // the gallery: great standing mirrors, each a head taller or shorter than the last, slim shafts between them
    loose(-24,p.w+40,112,seed,(x,i,gap)=>{
      const w=[54,42,62,38][i%4],h=[172,136,196,150][i%4],y=246-h;
      mirror(p,x+12,y,w,h,.8,seed+i*9,{broken:i%5===3,tone:0});
      const c=x+w+30,box=[c,-6,11,ROOM_HEIGHT+8],s=shapeRect(...box);surface(p,s,{...stone(seed+i,4,.5),vary:.6},.806,formRound({of:'cylinder',box,bands:4}));
      for(const [yy,q] of [[30,4],[34,2],[236,5]]){const k=shapeRect(c-q,yy,11+q*2,4);surface(p,k,stone(seed+i+yy,5,.4),.8055,formBevel(k,{width:1}));}
    },.22);
    const rail=shapeRect(-10,20,p.w+20,7);surface(p,rail,plain(BRONZE,2,{light:{gloss:.3},vary:.6,seed}),.803,formBevel(rail,{width:3,profile:'round'}));
    for(let x=20+r()*30;x<p.w;x+=58+r()*40){brushAt(p,.8028);p.rect(x,20,4,7,BRONZE[5]);p.rect(x,27,2,8+Math.floor(r()*3)*4,BRONZE[2]);}
  },
  wall(p,room,FL,keepOut){                                             // near by: rods that carried a lens, and mirrors somebody hung a cloth over
    const seed=room.seed,r=rng(seed+10);
    loose(8,p.w-10,176,seed+2,(x,i)=>{
      if(keepOut&&x+40>keepOut[0]&&x-6<keepOut[1])return;
      const box=[x,-4,6,ROOM_HEIGHT];surface(p,shapeRect(...box),plain(BRONZE,1,{wear:.3,vary:.5,seed:seed+i}),.65,formRound({of:'cylinder',box,bands:3}));
      for(const y of [70+(i%3)*22,186+(i%2)*18]){const o=sub(shapeEllipse(x+3,y,13,13),shapeEllipse(x+3,y,9,9));surface(p,shapeEllipse(x+3,y,9,9),plain(HAZE,1,{light:{gloss:.5}}),.6485,formFlat());surface(p,o,plain(STONE,4,{vary:.5,seed:seed+y}),.648,formBevel(o,{width:2,profile:'round'}));}
      if(i%2)return;                                                   // a cloth thrown over it: it hangs straight from the frame, lower on one side, and the head of the glass stands out over it
      const w=46,h=124+(i%3)*14,X=x+44,y=FL-h,side=i%4?-1:1,top=u=>y+h*(.3+side*(u-.5)*.16)+Math.sin(u*Math.PI)*5,hem=u=>FL-19-((Math.floor(u*6.99)*3+i)%4)*4,x0=X-6,W=w+12;
      mirror(p,X,y,w,h-6,.645,seed+i*3,{frame:2,tone:0});
      const line=[];for(let k=0;k<=6;k++)line.push(x0+W*k/6,top(k/6));for(let k=6;k>=0;k--){line.push(x0+W*Math.min(1,(k+1)/7),hem(k/7+.01),x0+W*k/7,hem(k/7+.01));}
      const fall=shapePoly(line);surface(p,fall,plain(STONE,4,{detail:.4,vary:.35,seed:seed+i}),.643,formFlat());
      // it falls in straight folds, each from its own place on the line it hangs from, and turns over the frame in a lip
      for(let k=0;k<7;k++){const a=x0+W*k/7;for(const [o,q,c] of [[0,3,2],[5,2,6]]){const f=and(fall,shapePoly([a+o,top(k/7)+4+(k%3)*5,a+o+q,top(k/7)+4+(k%3)*5,a+o+q,FL,a+o,FL]));surface(p,f,plain(STONE,c-(k%3===1&&c>1?1:0),{detail:.2,vary:.2,seed:seed+k}),.6428,formFlat());}}
      const lip=[];for(let k=0;k<=6;k++)lip.push(x0+W*k/6,top(k/6)-1);for(let k=6;k>=0;k--)lip.push(x0+W*k/6,top(k/6)+3);surface(p,shapePoly(lip),plain(STONE,6,{vary:.4,seed:seed+i}),.6424,formFlat());
    },.24);
  },
  ground(p,g,seed){                                                    // black slabs, polished once, over a thread of brass
    const r=rng(seed*17+3);
    surface(p,shapeRect(g.x,g.y+3,g.w,13),{...stone(seed+40,6),pattern:patternOf('courses',{cell:[30,13],jitter:.1,seed:seed+40,relief:2}),light:{gloss:.35},occ:255},.416,formFlat());
    brushAt(p,.4155);p.rect(g.x,g.y+16,g.w,3,BRONZE[4]);p.rect(g.x,g.y+19,g.w,1.5,BRONZE[1]);for(let x=g.x+15;x<g.x+g.w-8;x+=30){p.rect(x,g.y+15,3,6,BRONZE[6]);}
    const low=shapeRect(g.x,g.y+21,g.w,ROOM_HEIGHT-g.y-21);surface(p,low,{...stone(seed+3,4),pattern:patternOf('courses',{cell:[22,11],jitter:.25,seed:seed+3,relief:2}),occ:255},.417,formFlat());
    for(let x=g.x+20+r()*50;x<g.x+g.w-12;x+=130)crack(p,x,g.y+24,12+r()*8,seed+x,.4165);
  },
};
