// What a region is built of (v5.6, docs/decisions/0049). Until then fourteen rooms had one and the same background: arches
// every 138 units, columns every 150, a clump of leaves on each. Now a region has its own far plane, its own ruins, its own
// uprights, its own ledges and ground. The ramps, the grain of two px, the line of light on whatever can be stood on
// and the depths of the planes are the garden's, everywhere (0032, 0034, 0044): only what is made of them differs.
import { RAMPS } from './ramps.js';
import {
  rng, stone, plain, surface, root, foliage, brushAt, crack, mossCap, vines, highFar, highRuin, columnDetail,
} from './art.js';
import { shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, shapeCurve, formFlat, formRound, formBevel, formRelief, patternOf, bladeFan } from './grow.js';
import { ROOM_HEIGHT, FLOOR } from './world.js';
import { PROPS, stampMap } from './sprites.js';
import { loose } from './dressing.js';

const {STONE,MOSS,WOOD,TIMBER,BRONZE,WATER,GOLD,HAZE,VERDIGRIS}=RAMPS;
const each=(from,to,step,fn)=>{for(let x=from,i=0;x<to;x+=step,i++)fn(x,i);};
const brick=(seed,body,detail=.6,cell=[13,6])=>({...stone(seed,body,detail),pattern:patternOf('courses',{cell,jitter:.2,seed,relief:2}),vary:.8});
const boards=(seed,body,along='v',cell=7)=>plain(TIMBER,body,{vary:.55,seed,wear:{amount:.2,run:6,cluster:14},pattern:patternOf('streaks',{cell,along,amount:.5,seed})});
const earth=(seed,body)=>({ramp:TIMBER,body,pattern:patternOf('streaks',{cell:9,along:'u',amount:.3,seed}),vary:.25,occ:0,seed});
/** A bell seen from the side: its crown at (x, y), its mouth `r` to either side. */
function bellShape(x,y,r){
  const h=r*1.75;return shapeOp(shapeOp(shapeEllipse(x,y+r*.72,r*.68,r*.72),shapeRect(x-r*.68,y+r*.7,r*1.36,h-r*.7),'or'),shapePoly([x-r*.68,y+h*.62,x+r*.68,y+h*.62,x+r,y+h,x-r,y+h]),'or');
}
function hungBell(p,x,y,r,z,ramp,body,rope,from=-4){
  brushAt(p,z+.0006);p.rect(x-1,from,2,y-from+2,rope);
  const s=bellShape(x,y,r);surface(p,s,plain(ramp,body,{light:{gloss:.3},detail:.6,vary:.5,seed:x}),z,formRound({of:'cylinder',box:[x-r,y,r*2,r*1.75],bands:4}));
  if(r>7){brushAt(p,z-.0006);p.rect(x-r*.68,y+r*1.05,r*1.36,2,ramp[Math.min(ramp.length-1,Math.round((body+1.4)*(ramp.length-1)/9))]);}
  brushAt(p,z+.0004);p.rect(x-1,y+r*1.75,2,Math.max(2,r*.3),ramp[1]);
}

// ---- the waterways -------------------------------------------------------------------------------------------------------------
const water={
  /** A cistern without an end: rank behind rank of thin columns standing in still water. */
  far(p,room){
    const seed=room.seed,all=shapeRect(0,0,p.w,p.h),line=206;
    surface(p,all,plain(HAZE,1,{detail:.4,vary:.5,seed,pattern:patternOf('courses',{cell:[22,9],jitter:.2,seed,relief:1})}),.955,formFlat());
    for(const [step,w,top,tone,z,off] of [[34,5,96,2,.948,9],[58,8,72,3,.94,0]]){
      let vault=shapeRect(-4,-4,p.w+8,top+step*.5+4);
      each(off-step,p.w+step,step,x=>{vault=shapeOp(vault,shapeOp(shapeEllipse(x+(step+w)/2,top+step*.5,(step-w)/2,step*.42),shapeRect(x+w,top+step*.5,step-w,40),'or'),'sub');});
      surface(p,vault,plain(HAZE,tone,{detail:.4,vary:.6,seed:seed+step,pattern:patternOf('courses',{cell:[12,6],jitter:.2,seed:seed+step,relief:1})}),z,formBevel(vault,{width:1}));
      each(off-step,p.w+step,step,x=>{
        surface(p,shapeRect(x,top+step*.4,w,line-top-step*.4),plain(HAZE,tone+1,{detail:.4,vary:.4,seed:seed+x}),z-.001,formRound({of:'cylinder',box:[x,top,w,line-top],bands:3}));
        surface(p,shapeRect(x-2,top+step*.44,w+4,3),plain(HAZE,tone+2),z-.002,formFlat());
      });
    }
    // the water: a flat pale edge, the columns again in it, broken into strokes
    surface(p,shapeRect(-4,line,p.w+8,p.h-line+4),plain(WATER,1,{detail:.4,vary:.4,seed:seed+5}),.936,formFlat());
    const r=rng(seed*3+7);brushAt(p,.935,40);p.rect(0,line,p.w,2,WATER[5]);
    for(let y=line+5,k=0;y<p.h;y+=5+k,k++)each(-20+r()*30,p.w,58,x=>{brushAt(p,.9345,16);p.rect(x+(r()-.5)*4,y,8+r()*9,2,WATER[k%2?3:4]);if(r()<.4)p.rect(x+20+r()*18,y+2,12+r()*20,1,WATER[2]);});
  },
  /** Brick, and round mouths in it: some of them still run. Over them the old main, joint after joint. */
  ruin(p,room,arcade){
    const seed=room.seed,r=rng(seed*7+2);
    if(room.theme==='aqueduct'){arcade(p,95,175,44,10,12,.8,seed);arcade(p,175,p.h+4,44,10,12,.8,seed+9);return;}
    const step=196,top=74;let wall=shapeRect(-6,20,p.w+12,p.h);
    loose(-70,p.w+step,step,seed,(x,i,step)=>{const w=step-40;wall=shapeOp(wall,shapeOp(shapeEllipse(x+w/2,top+58,w/2,58),shapeRect(x,top+58,w,p.h),'or'),'sub');});
    surface(p,wall,brick(seed+60,4,.5,[16,8]),.806,formBevel(wall,{width:2}));
    loose(-70,p.w+step,step,seed,(x,i,step)=>{
      const w=step-40,o=shapeOp(shapeEllipse(x+w/2,top+58,w/2+10,68),shapeEllipse(x+w/2,top+58,w/2,58),'sub'),ring=shapeOp(o,shapeRect(x-10,0,w+20,top+58),'and');
      surface(p,ring,brick(seed+i,6,.6,[9,9]),.802,formBevel(ring,{width:3,profile:'round'}));
      brushAt(p,.8015);for(let k=1;k<12;k++){const a=Math.PI*(1+k/12);p.rect(x+w/2+Math.cos(a)*(w/2+5)-1,top+58+Math.sin(a)*63-1,2,2,STONE[3]);}
      surface(p,shapeRect(x+w-4,top+56,step-w+8,8),stone(seed+i,6,.6),.8015,formFlat());                                       // the pier between two, and a spout in every other
      const m=x+w+(step-w)/2;brushAt(p,.801);p.rect(x+w,214,step-w,2,STONE[9]);p.rect(x+w,216,step-w,p.h,STONE[2]);
      if(i%2){surface(p,shapeEllipse(m,150,11,11),plain(VERDIGRIS,2),.8008,formFlat());surface(p,shapeEllipse(m,150,7,7),plain(HAZE,0),.8006,formFlat());brushAt(p,.8004,22);p.rect(m-4,154,8,p.h,WATER[3]);p.rect(m-3,154,2,p.h,WATER[6]);p.rect(m+2,160,1,p.h,WATER[5]);}
      else for(let k=0;k<3;k++)surface(p,shapeRect(x+w/2-26+k*25,top+22,2,p.h),plain(VERDIGRIS,1),.804,formFlat());                 // what is left of a grille
    });
    const main=shapeRect(-6,34,p.w+12,17);surface(p,main,plain(VERDIGRIS,2,{wear:.3,vary:.6,seed}),.796,formRound({of:'cylinderX',box:[-6,34,p.w+12,17],bands:4}));
    each(20,p.w,82,(x,i)=>{surface(p,shapeRect(x,31,7,23),plain(VERDIGRIS,3,{seed:i}),.794,formFlat());brushAt(p,.793);for(const y of [34,41,48])p.rect(x+2,y,2,2,BRONZE[5]);if(r()<.6)p.rect(x+3,54,2,20+r()*46,WATER[3]);});
  },
  /** Piers of narrow brick with the line the water stood at; pipes, and gates of wood on bronze screws. */
  wall(p,room,FL,keepOut){
    const seed=room.seed,step=190,mark=196,r=rng(seed+10);
    loose(-24,p.w+30,step,seed,(x,i,step)=>{
      if(!(keepOut&&x+34>keepOut[0]&&x-6<keepOut[1])){
        const top=30+(i%2)*14;
        surface(p,shapeRect(x,top,30,ROOM_HEIGHT-top),brick(seed+i,6,.7,[10,6]),.65,formBevel(shapeRect(x,top,30,ROOM_HEIGHT-top),{width:3}));
        surface(p,shapeRect(x-5,top,40,7),stone(i+4,8,.6),.643);surface(p,shapeRect(x-2,top+7,34,4),stone(i+5,6,.6),.644,formFlat());
        brushAt(p,.6425);p.rect(x,mark,30,2,STONE[10]);for(let k=0;k<5;k++)p.rect(x+k*6,mark+2,4,2+Math.floor(r()*7),STONE[3]);     // the lime of the old level, and the wet under it
        p.rect(x,mark+9,30,ROOM_HEIGHT-mark,STONE[3]);each(mark+13,ROOM_HEIGHT,6,(y,k)=>p.rect(x+(k%2?0:5),y,25,1,STONE[2]));
        const px=x+38;                                                  // a pipe beside it, with a collar and a bend at the foot
        surface(p,shapeRect(px,-4,7,i%2?FL-6:130),plain(VERDIGRIS,2,{wear:.3,seed:seed+i}),.647,formRound({of:'cylinder',box:[px,0,7,FL],bands:3}));
        for(const y of [58,122])if(i%2||y<100)surface(p,shapeRect(px-2,y,11,5),plain(VERDIGRIS,3),.6455,formFlat());
        if(!(i%2)){surface(p,shapeRect(px-2,126,11,6),plain(BRONZE,3),.6452,formFlat());brushAt(p,.645,20);p.rect(px+2,132,3,FL-126,WATER[4]);p.rect(px+3,140,1,FL-140,WATER[7]);}
      }
      const gx=x+96;if(i%2||step<152||keepOut&&gx+46>keepOut[0]&&gx-6<keepOut[1])return;
      const gy=170;surface(p,shapeRect(gx-6,gy-14,52,8),stone(seed+i,7,.6),.644);                                                 // the gate
      for(const q of [gx-6,gx+39])surface(p,shapeRect(q,gy-8,7,ROOM_HEIGHT-gy),stone(seed+i+2,6,.6),.6442,formFlat());
      surface(p,shapeRect(gx+1,gy+6,38,ROOM_HEIGHT-gy),boards(seed+i,3,'v',6),.6445,formFlat());
      brushAt(p,.6438);for(const y of [gy+16,gy+48])p.rect(gx+1,y,38,3,BRONZE[3]);p.rect(gx+18,gy-52,4,58,BRONZE[2]);each(gy-50,gy+4,5,y=>p.rect(gx+17,y,6,2,BRONZE[4]));
      p.rect(gx+8,gy-54,24,3,BRONZE[4]);p.rect(gx+8,gy-57,3,9,BRONZE[4]);p.rect(gx+29,gy-57,3,9,BRONZE[4]);
    });
  },
  /** The lip of a trough: a slab with slots, green bronze under it, and it drips. */
  ledge(p,g,seed){
    const r=rng(seed*29+1),{x,y,w}=g;
    brushAt(p,.415);p.rect(x,y+2,w,4,STONE[8]);p.rect(x,y+6,w,2,VERDIGRIS[2]);
    for(let i=8;i<w-10;i+=8){p.rect(x+i,y+2,4,4,STONE[3]);p.rect(x+i+4,y+2,2,4,STONE[10]);}
    brushAt(p,.4155);p.rect(x+4,y+8,w-8,2,VERDIGRIS[0]);
    for(const s of [x,x+w-10]){p.rect(s,y+2,10,8,VERDIGRIS[3]);p.rect(s+2,y+4,2,2,BRONZE[6]);p.rect(s+6,y+4,2,2,BRONZE[4]);p.rect(s+2,y+10,6,3,VERDIGRIS[1]);}
    brushAt(p,.413);for(let i=14+Math.floor(r()*8);i<w-14;i+=12+2*Math.floor(r()*12)){const n=4+2*Math.floor(r()*7);p.rect(x+i,y+8,2,n,WATER[4]);p.rect(x+i,y+8+n,2,2,WATER[7]);}
  },
  /** Narrow brick, and in it a gutter with a little water lying. */
  ground(p,g,seed,room){
    const r=rng(seed*17+3);
    surface(p,shapeRect(g.x,g.y+3,g.w,ROOM_HEIGHT-g.y),{...brick(seed+40,6,1,[17,7]),occ:255},.4165,formFlat());
    brushAt(p,.415);p.rect(g.x,g.y+10,g.w,2,STONE[2]);p.rect(g.x,g.y+12,g.w,7,STONE[1]);p.rect(g.x,g.y+19,g.w,2,STONE[9]);
    if(room.theme!=='aqueduct'){brushAt(p,.4148,16);p.rect(g.x,g.y+16,g.w,3,WATER[3]);for(let i=6+r()*10;i<g.w-14;i+=18+r()*34)p.rect(g.x+i,g.y+16,8+r()*12,1,WATER[6]);}
    each(g.x+46+r()*40,g.x+g.w-20,112,x=>{surface(p,shapeEllipse(x,g.y+34,8,8),plain(VERDIGRIS,2),.4145,formFlat());surface(p,shapeEllipse(x,g.y+34,5,5),plain(HAZE,0),.4142,formFlat());brushAt(p,.414);p.rect(x-2,g.y+38,3,20,STONE[2]);});
  },
  front(p,room){                                                       // a pipe across a corner, reeds along the foot
    const seed=room.seed,r=rng(seed*5+2);brushAt(p,.14);
    p.rect(0,9,64,6,HAZE[1]);p.rect(0,9,64,1,HAZE[3]);p.rect(58,5,7,14,HAZE[1]);p.rect(p.w-52,14,60,6,HAZE[1]);p.rect(p.w-52,10,7,14,HAZE[1]);
each(18+r()*60,p.w,230,x=>{brushAt(p,.135);bladeFan(p,x,p.h+6,{n:6,len:[16,34],width:3,spread:.9,droop:.25,ramp:MOSS,body:1,midline:false,seed:seed+Math.round(x)});});
  },
};

// ---- the bell and its roots --------------------------------------------------------------------------------------------------
const bell={
  /** A loft with no floor: post and beam and brace into the dark, and bells of every size hung in it. */
  far(p,room){
    const seed=room.seed,r=rng(seed*7+1);
    surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,1,{detail:0}),.955,formFlat());
    for(const [step,w,tone,z,y0] of [[62,5,2,.948,52],[104,9,3,.94,30]]){
      const t=plain(HAZE,tone,{detail:.4,vary:.4,seed:seed+step});
      each(-step/2,p.w+step,step,(x,i)=>{
        surface(p,shapeRect(x,-4,w,p.h+8),t,z,formFlat());
        for(const y of [y0,y0+96]){surface(p,shapeRect(x,y,step,w*.8),t,z-.0004,formFlat());
          const b=(y===y0)===(i%2===0)?1:-1,a=b>0?x+w:x+step,e=b>0?x+step:x+w;surface(p,shapePoly([a,y+w,a+b*w*.8,y+w,e,y+92,e-b*w*.8,y+92]),t,z+.0004,formFlat());}
        const R=5+((i*7+step)%4)*2+w*.5;if(r()<.45)hungBell(p,x+step/2+w/2,y0+w+6+((i*13)%26),R,z-.001,HAZE,tone+1,HAZE[1],y0);
      });
    }
  },
  /** The great frame: beams as thick as a man, braced, and the bells that rang the hours. */
  ruin(p,room){
    const seed=room.seed,step=152,z=.8;
    loose(-46,p.w+step,step,seed,(x,i,step)=>{
      surface(p,shapeRect(x,-4,16,p.h+8),boards(seed+i,2),z,formBevel(shapeRect(x,-4,16,p.h+8),{width:2}));
      const low=i%2?170:128;
      for(const y of [40,low]){const b=shapeRect(x-4,y,step+8,12);surface(p,b,boards(seed+i+y,y===40?2:1,'u'),z-.002,formBevel(b,{width:1}));brushAt(p,z-.003);for(const q of [x+1,x+11]){p.rect(q,y+3,3,3,BRONZE[y===40?4:2]);p.rect(q,y+8,3,2,BRONZE[1]);}}
      for(const s of [1,-1]){const a=s>0?x+14:x+step+2,br=shapePoly([a,96,a+s*4,96,a+s*46,52,a+s*38,52]);surface(p,br,boards(seed+i,2),z+.001,formBevel(br,{width:1}));}
      for(const [dx,R,dy] of [[[52,8+(i%3)*2,16],[92,13+(i*5)%6,24]],[[step*.56,16+i%3*2,34]],[]][(i*2+seed)%3])hungBell(p,x+dx,52+dy,R,z-.004,i%2===0&&R>12?VERDIGRIS:BRONZE,R>12?2:3,TIMBER[1],50);
    });
  },
  /** Uprights of old timber, shod and hooped with bronze; ropes that nobody pulls. */
  wall(p,room,FL,keepOut){
    const seed=room.seed,r=rng(seed+10);
    loose(-28,p.w+30,166,seed,(x,i)=>{
      if(keepOut&&x+26>keepOut[0]&&x-6<keepOut[1])return;
      const top=-4,post=shapeRect(x,top,20,FL+14-top);
      surface(p,post,boards(seed+i,4,'v',5),.65,formBevel(post,{width:3}));
      for(const y of [34,104,174]){surface(p,shapeRect(x-2,y+(i%2)*12,24,6),plain(BRONZE,3,{light:{gloss:.35},vary:.4,seed:seed+y}),.644,formFlat());brushAt(p,.6435);p.rect(x+2,y+2+(i%2)*12,2,2,BRONZE[8]);p.rect(x+15,y+2+(i%2)*12,2,2,BRONZE[7]);}
      surface(p,shapeRect(x-7,FL-4,34,22),stone(seed+i,7,.7),.642);surface(p,shapeRect(x-4,FL-9,28,6),plain(BRONZE,2),.6425,formFlat());
      const rx=x+58+(i%2)*26,ry=120+Math.floor(r()*60);brushAt(p,.646);                                              // a rope and its grip
      if(keepOut&&rx+8>keepOut[0]&&rx-8<keepOut[1])return;
      each(-4,ry,6,(y,k)=>{p.rect(rx,y,2,6,TIMBER[k%2?6:4]);});p.rect(rx-2,ry,6,14,TIMBER[5]);p.rect(rx-2,ry+3,6,2,BRONZE[4]);p.rect(rx-1,ry+14,4,7,TIMBER[3]);
      if(i%2)hungBell(p,x+104,66+Math.floor(r()*22),9,.645,BRONZE,3,TIMBER[3]);
    });
  },
  /** A plank in two iron-bound ends, hung up by its chains. */
  ledge(p,g,seed){
    const r=rng(seed*29+1),{x,y,w}=g;
    brushAt(p,.415);p.rect(x,y+2,w,6,TIMBER[4]);
    for(let i=0,k=seed%2;i<w;k++){const n=Math.min(w-i,20+2*Math.floor(r()*10));p.rect(x+i,y+2,n,2,TIMBER[k%2?6:7]);p.rect(x+i,y+6,n,2,TIMBER[3]);if(i+n<w)p.rect(x+i+n-2,y+2,2,6,TIMBER[2]);if(r()<.6&&n>14)p.rect(x+i+6,y+4,6,2,TIMBER[k%2?5:3]);i+=n;}
    brushAt(p,.4155);p.rect(x+6,y+8,w-12,2,TIMBER[1]);
    for(const s of [x+4,x+w-12]){p.rect(s,y,8,10,BRONZE[4]);p.rect(s,y+2,2,8,BRONZE[6]);p.rect(s+6,y+2,2,8,BRONZE[2]);p.rect(s+2,y+4,2,2,BRONZE[8]);p.rect(s,y+10,8,2,BRONZE[1]);}
    brushAt(p,.47);for(const s of [x+7,x+w-9])for(let q=y-6,k=0;q>-8;q-=6,k++){p.rect(s,q,2,6,k%2?BRONZE[3]:BRONZE[2]);if(k%2)p.rect(s-1,q+2,4,2,BRONZE[3]);}
  },
  /** Sleepers under the stone, and rings of bronze let into it. */
  ground(p,g,seed){
    const r=rng(seed*17+3);
    surface(p,shapeRect(g.x,g.y+3,g.w,9),{...stone(seed+40,7),pattern:patternOf('courses',{cell:[46,9],jitter:.2,seed:seed+40,relief:2}),occ:255},.416,formFlat());
    brushAt(p,.4155);p.rect(g.x,g.y+12,g.w,2,BRONZE[3]);p.rect(g.x,g.y+14,g.w,2,STONE[1]);
    const beam=shapeRect(g.x,g.y+16,g.w,14);surface(p,beam,{...boards(seed+9,6,'u',5),occ:255},.4155,formBevel(beam,{width:2}));
    each(g.x+16+r()*26,g.x+g.w-12,58,x=>{const s=shapeRect(x,g.y+15,12,16);surface(p,s,{...plain(TIMBER,7,{vary:.3,seed:seed+x}),occ:255},.4148,formBevel(s,{width:2}));brushAt(p,.4145);p.rect(x+4,g.y+20,4,4,BRONZE[5]);p.rect(x+4,g.y+20,2,2,BRONZE[8]);});
    const low=shapeRect(g.x,g.y+30,g.w,ROOM_HEIGHT-g.y-30);surface(p,low,{...stone(seed+3,7),pattern:patternOf('courses',{cell:[30,11],jitter:.3,seed:seed+3,relief:2}),occ:255},.417,formFlat());
  },
  front(p,room){                                                       // a beam close by, and chains
    const seed=room.seed,r=rng(seed*5+2);brushAt(p,.14);p.rect(0,-2,p.w,7,HAZE[0]);p.rect(0,5,p.w,1,HAZE[2]);
    each(30+r()*60,p.w,230,(x,i)=>{const n=22+Math.floor(r()*40);brushAt(p,.138);each(5,n,6,(y,k)=>p.rect(x+(k%2),y,k%2?2:4,6,BRONZE[0]));if(i%2===0)surface(p,bellShape(x+2,n,8),plain(BRONZE,1),.137,formFlat());});
  },
};

// ---- under the earth ---------------------------------------------------------------------------------------------------------
const earthen={
  /** Hollow behind hollow, and in the hollows a green that is not light yet. */
  far(p,room){
    const seed=room.seed,r=rng(seed*7+1);
    surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,2,{detail:.4,vary:.6,seed}),.955,formFlat());
    for(let j=0;j<2;j++){
      let mass=shapeRect(-6,-6,p.w+12,p.h+12);
      each(-30+j*50,p.w+80,104-j*14,(x,i)=>{mass=shapeOp(mass,shapeEllipse(x+r()*20,96+((i*61+j*40)%96),38+r()*16,26+r()*24),'sub');});
      surface(p,mass,plain(HAZE,1-j,{detail:.6,vary:.9,seed:seed+j,pattern:patternOf('cells',{cell:[24,17],cracks:.3,seed:seed+j})}),.945-j*.006,formRelief({shape:mass,round:9,seed:seed+j,depth:3}));
    }
    for(let k=0;k<p.w/15;k++){const x=r()*p.w,y=60+r()*170;brushAt(p,.936,90);p.rect(x,y,2,2,MOSS[k%3?7:9]);if(k%4===0)p.rect(x-1,y+2,4,1,MOSS[5]);}
    each(-20,p.w,72,(x,i)=>root(p,[[x,-8],[x+22,60],[x-6,140],[x+18,p.h+8]],[5+i%3*2,3],.934,seed+i,HAZE,1));
  },
  /** Nothing that was built: the earth itself, holed through, held up by what grows in it. */
  ruin(p,room){
    const seed=room.seed,r=rng(seed*5+3);let wall=shapeRect(-6,-6,p.w+12,p.h+12);
    loose(-70,p.w+120,168,seed,(x,i)=>{const y=150+(i%2)*22,w=60+(i%3)*8;wall=shapeOp(wall,shapeOp(shapeEllipse(x+80,y,w,58),shapeEllipse(x+80+(i%2?-34:30),y+34,w*.7,46),'or'),'sub');});
    wall=shapeEdge(wall,{kind:'chip',amp:5,cell:11,seed,share:.7});
    surface(p,wall,earth(seed+60,3),.806,formRelief({shape:wall,round:12,seed:seed+60,depth:2}));
    for(let k=0;k<p.w/26;k++){const x=r()*p.w,y=20+r()*220,w=5+r()*9,s=shapeEllipse(x,y,w,w*.62);surface(p,shapeOp(s,wall,'and'),stone(seed+k,4,.4),.803,formRound({of:'dome',box:[x-w,y-w,w*2,w*2]}));}   // stones left in it
    loose(-30,p.w+60,168,seed+1,(x,i)=>{
      root(p,[[x+4,-12],[x-10,70],[x+12,150],[x-8,p.h+8]],[17,11],.8,seed+i,TIMBER,3);root(p,[[x+2,64],[x+44,28],[x+96,20],[x+150,40]],[9,4],.7995,seed+i+20,TIMBER,3);
      root(p,[[x+6,150],[x+30,196],[x+62,p.h+6]],[8,4],.799,seed+i+40,TIMBER,4);
    });
  },
  /** Trunks of root that flare where they enter the floor, and shelves of fungus on them. */
  wall(p,room,FL,keepOut){
    const seed=room.seed,r=rng(seed+10);
    loose(-10,p.w+40,178,seed,(x,i)=>{
      if(keepOut&&x+40>keepOut[0]&&x-20<keepOut[1])return;
      root(p,[[x-26,-12],[x-4,46],[x+4,130],[x-2,200],[x-34,FL+18]],[15,13],.65,seed+i,TIMBER,3);root(p,[[x+30,-12],[x+12,58],[x+8,140],[x+14,206],[x+44,FL+18]],[13,12],.648,seed+i+5,TIMBER,4);
      root(p,[[x+2,-12],[x+8,80],[x+3,170],[x+6,FL+18]],[11,14],.646,seed+i+9,TIMBER,3);
      for(let k=0;k<4;k++){const y=78+k*36+Math.floor(r()*14),s=k%2?1:-1,w=5+Math.floor(r()*3),cx=x+6+s*(8+k%2*3),cap=shapeOp(shapeEllipse(cx,y,w,5),shapeRect(cx-w-1,y,w*2+2,8),'sub');surface(p,cap,plain(MOSS,5,{emis:18}),.6425,formRound({of:'dome',box:[cx-w,y-5,w*2,10]}));brushAt(p,.6424);p.rect(cx-w+2,y,w*2-4,2,MOSS[3]);}
    });
    each(20,p.w,38,x=>{const n=14+Math.floor(r()*r()*60);root(p,[[x,-6],[x+(r()-.5)*10,n*.5],[x+(r()-.5)*14,n]],[3,1],.6445,seed+x,TIMBER,4+x%2);});   // hair of roots under the roof
  },
  /** A root that grew across: its top worn flat, its belly round. */
  ledge(p,g,seed){
    const r=rng(seed*29+1),{x,y,w}=g;brushAt(p,.415);
    for(let i=0,d=4;i<w;i+=4){const n=Math.min(4,w-i),e=Math.min(i,w-i);d=Math.max(2,Math.min(8,d+2*(Math.floor(r()*3)-1)));const h=e<8?2:e<16?Math.min(4,d):d;
      p.rect(x+i,y+2,n,2,TIMBER[7]);p.rect(x+i,y+4,n,2,TIMBER[r()<.3?4:5]);if(h>2)p.rect(x+i,y+6,n,2,TIMBER[3]);if(h>4)p.rect(x+i,y+8,n,h-4,TIMBER[2]);}
    brushAt(p,.413);for(let i=10+Math.floor(r()*12);i<w-10;i+=18+2*Math.floor(r()*14)){const n=6+2*Math.floor(r()*7);let q=x+i;for(let j=0;j<n;j+=2){p.rect(q,y+8+j,2,2,TIMBER[j<n/2?4:3]);if(r()<.4)q+=r()<.5?-2:2;}}
    if(w>50){const q=x+16+2*Math.floor(r()*(w-40)/2);brushAt(p,.4125,70);p.rect(q,y+8,8,2,MOSS[7]);p.rect(q+2,y+10,4,2,MOSS[5]);}
  },
  /** Earth, stones in it, and roots through it. */
  ground(p,g,seed){
    const r=rng(seed*17+3),body=shapeRect(g.x,g.y+3,g.w,ROOM_HEIGHT-g.y);
    surface(p,body,{...earth(seed+9,5),occ:255},.417,formFlat());
    brushAt(p,.4168);for(let y=g.y+14,k=0;y<ROOM_HEIGHT;y+=8+k%3*2,k++)for(let i=r()*20;i<g.w-20;i+=26+r()*46)p.rect(g.x+i,y+(r()<.5?0:2),10+r()*22,2,TIMBER[k%2?3:8]);     // laid down year on year
    for(let k=0;k<g.w/22;k++){const x=g.x+6+r()*(g.w-16),y=g.y+13+r()*30,w=4+r()*7,s=shapeEllipse(x,y,w,w*.6);surface(p,s,{...stone(seed+k,6,.8),occ:255},.4155,formRound({of:'dome',box:[x-w,y-w,w*2,w*2]}));}
    each(g.x+20+r()*50,g.x+g.w-90,150,x=>root(p,[[x,g.y+9],[x+26,g.y+22],[x+58,g.y+15],[x+86,g.y+34]],[5,2],.415,seed+x,TIMBER,5));
    brushAt(p,.4148);p.rect(g.x,g.y+3,g.w,3,TIMBER[6]);p.rect(g.x,g.y+6,g.w,2,TIMBER[3]);
  },
  front(p,room){
    const seed=room.seed,r=rng(seed*5+2);
    root(p,[[-15,0],[50,16],[112,3]],[13,5],.142,1,TIMBER,1);root(p,[[p.w+12,-4],[p.w-52,20],[p.w-120,4]],[11,4],.142,2,TIMBER,1);
each(40+r()*60,p.w,260,x=>{for(let k=0;k<3;k++)root(p,[[x+k*9,p.h+6],[x+k*9+(k-1)*5,p.h-9-k*4],[x+k*9+(k-1)*13,p.h-16-k*5]],[4,1],.136,seed+x+k,TIMBER,1);});
    each(10,p.w,64,x=>{const n=8+r()*24;brushAt(p,.139);p.rect(x+r()*30,-2,2,n,TIMBER[1]);});
  },
};

// ---- the archive ----------------------------------------------------------------------------------------------------------------
const SPINES=[[RAMPS.RUST,1],[TIMBER,4],[VERDIGRIS,2],[BRONZE,3],[STONE,8],[MOSS,4],[TIMBER,6]];
/** One case of shelves: uprights, boards, and what is left standing on them. */
function shelves(p,x,y,w,h,z,seed,dim,cell=26){
  const r=rng(seed*11+5);surface(p,shapeRect(x,y,w,h),plain(HAZE,0),z+.002,formFlat());
  for(let sy=y+cell;sy<y+h;sy+=cell){
    for(let i=4;i<w-6;){                                               // books in runs, gaps between, one here and there that leans or lies
      if(r()<.2){i+=8+r()*16;continue;}
      const [C,b]=SPINES[Math.floor(r()*SPINES.length)],n=2+Math.floor(r()*3),bh=cell*(.5+r()*.34),c=Math.max(0,Math.min(C.length-1,Math.round((b-dim)*(C.length-1)/9)));
      brushAt(p,z+.001);p.rect(x+i,sy-bh,n+1,bh,C[c]);p.rect(x+i,sy-bh,1,bh,C[Math.min(C.length-1,c+1)]);if(n>2)p.rect(x+i,sy-bh+4,n+1,2,C[Math.max(0,c-1)]);i+=n+1;
    }
    const b=shapeRect(x,sy,w,4);surface(p,b,plain(TIMBER,Math.max(1,4-dim),{vary:.4,seed:seed+sy}),z,formBevel(b,{width:1}));
  }
  for(const q of [x-3,x+w-3]){const u=shapeRect(q,y-6,6,h+10);surface(p,u,plain(TIMBER,Math.max(1,3-dim),{vary:.4,seed:seed+q}),z-.001,formBevel(u,{width:1}));}
  const top=shapeRect(x-6,y-10,w+12,6);surface(p,top,plain(TIMBER,Math.max(1,5-dim)),z-.002,formBevel(top,{width:1}));
}
const book={
  far(p,room){                                                         // stacks beyond the stacks, and galleries between them
    const seed=room.seed;surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,1,{detail:.4,vary:.5,seed}),.955,formFlat());
    each(-12,p.w,62,(x,i)=>{for(let y=14+(i%2)*9;y<p.h;y+=17){surface(p,shapeRect(x,y,48,2),plain(HAZE,4),.945,formFlat());const r=rng(seed+i*31+y);for(let k=3;k<44;k+=3+Math.floor(r()*2))if(r()<.72){const h=7+r()*5;brushAt(p,.946);p.rect(x+k,y-h,2,h,HAZE[2+Math.floor(r()*3)]);}}for(const q of [x-2,x+47])surface(p,shapeRect(q,-4,4,p.h+8),plain(HAZE,3),.944,formFlat());});
    for(const y of [92,170])surface(p,shapeRect(-4,y,p.w+8,5),plain(HAZE,4),.942,formFlat());
  },
  ruin(p,room){
    const seed=room.seed;
    each(-34,p.w+40,164,(x,i)=>{
      shelves(p,x,30+(i%2)*14,118,p.h,.803,seed+i,1.4,28);
      surface(p,shapeRect(x+126,-4,30,p.h+8),stone(seed+i,4,.5),.808,formFlat());
      const a=shapeOp(shapeRect(x+124,84,34,p.h),shapeEllipse(x+141,84,17,20),'or');surface(p,a,plain(HAZE,3),.8065,formFlat());
      if(i%2===0){brushAt(p,.8);for(const q of [x+72,x+84])p.rect(q,40,2,p.h,TIMBER[5]);each(48,p.h,12,y=>p.rect(x+72,y,14,2,TIMBER[6]));}                         // a ladder left standing
    });
  },
  wall(p,room,FL,keepOut){
    const seed=room.seed;
    loose(-30,p.w+20,236,seed,(x,i)=>{
      if(!(keepOut&&x+30>keepOut[0]&&x-6<keepOut[1])){const top=26+(i%2)*16,box=[x,top,24,ROOM_HEIGHT-top];surface(p,shapeRect(...box),stone(seed+i,7,.65),.65,formRound({of:'cylinder',box,bands:4}));surface(p,shapeRect(x-6,top,36,8),stone(i+4,8,.6),.643);surface(p,shapeRect(x-4,FL+8,32,16),stone(i+9,8,.6),.64);columnDetail(p,x,top,FL,seed+i);}
      const sx=x+62,w=120;if(keepOut&&sx+w>keepOut[0]-8&&sx<keepOut[1]+8)return;
      shelves(p,sx,92+(i%2)*26,w,FL-76-(i%2)*26,.646,seed+i*7,1,30);
    },.16);
    vines(p,rng(seed*5+4),.6405,seed+50,keepOut,{step:170,reach:34,leaf:[6,3],body:3});
  },
  ledge(p,g,seed){                                                     // a board of the stacks on two brackets
    const r=rng(seed*29+1),{x,y,w}=g;brushAt(p,.415);
    p.rect(x,y+2,w,2,TIMBER[7]);p.rect(x,y+4,w,2,TIMBER[5]);p.rect(x,y+6,w,2,TIMBER[3]);for(let i=14+Math.floor(r()*12);i<w-8;i+=22+2*Math.floor(r()*12))p.rect(x+i,y+2,2,6,TIMBER[2]);
    brushAt(p,.4155);p.rect(x+4,y+8,w-8,2,TIMBER[1]);for(const [n,k,c] of [[12,8,5],[8,10,4],[4,12,3]]){p.rect(x+2,y+k,n,2,TIMBER[c]);p.rect(x+w-n-2,y+k,n,2,TIMBER[c-1]);}
    brushAt(p,.414);p.rect(x+w/2-7,y+8,14,2,BRONZE[4]);p.rect(x+w/2-7,y+8,2,2,BRONZE[7]);
  },
};

// ---- the greenhouse: the high rooms have had all of this since v4.0; the house under them is of the same iron now -------------
const glass={
  far:highFar,ruin:highRuin,
  wall(p,room,FL,keepOut){                                             // thin uprights of green iron, and what is grown against them
    const seed=room.seed,r=rng(seed+10);
    loose(-20,p.w+30,144,seed,(x,i)=>{
      if(keepOut&&x+16>keepOut[0]&&x-6<keepOut[1])return;
      const box=[x,20,9,ROOM_HEIGHT];surface(p,shapeRect(...box),plain(VERDIGRIS,2,{wear:.3,vary:.4,seed:seed+i}),.65,formRound({of:'cylinder',box,bands:3}));
      for(const y of [112,FL-2])surface(p,shapeRect(x-4,y,17,6),plain(VERDIGRIS,3),.645,formFlat());
      for(const s of [1,-1])surface(p,shapeCurve([[x+4+s*4,150],[x+4+s*20,134],[x+4+s*26,117]],{width:3,closed:false,tension:.5}),plain(VERDIGRIS,2),.648,formFlat());
      if(i%2)return;const tx=x+72,w=54;                                  // a table of pots
      if(keepOut&&tx+w>keepOut[0]&&tx<keepOut[1])return;
      surface(p,shapeRect(tx-w/2,FL-26,w,4),plain(WOOD,5),.644,formFlat());for(const q of [tx-w/2+4,tx+w/2-7])surface(p,shapeRect(q,FL-22,3,40),plain(WOOD,3),.6445,formFlat());
      for(let k=0;k<3;k++){const q=tx-18+k*17,pot=shapePoly([q-6,FL-36,q+6,FL-36,q+4,FL-26,q-4,FL-26]);foliage(p,q,FL-54+k%2*4,24,18,.6415,seed+q,5+k%2);surface(p,pot,plain(RAMPS.RUST,2),.6435,formBevel(pot,{width:1}));}
    });
    vines(p,r,.6405,seed+50,keepOut,{step:120,reach:40,leaf:[6,3],body:5});
  },
  ledge(p,g,seed,C){                                                   // a frame of iron with the panes still in it
    const {x,y,w}=g,n=Math.max(2,Math.round((w-8)/18));brushAt(p,.415);p.rect(x,y+2,w,8,HAZE[2]);
    for(let i=0;i<n;i++){const a=x+4+2*Math.round(i*(w-8)/n/2),b=x+4+2*Math.round((i+1)*(w-8)/n/2)-2;brushAt(p,.4148,14);p.rect(a,y+4,b-a,4,RAMPS.FROST[(seed+i)%3===0?3:2]);p.rect(a,y+4,Math.min(4,b-a),2,RAMPS.FROST[5]);}
    brushAt(p,.4145);p.rect(x,y+2,w,2,VERDIGRIS[2]);p.rect(x,y+8,w,2,VERDIGRIS[0]);for(const q of [x,x+w-4]){p.rect(q,y+2,4,8,VERDIGRIS[3]);p.rect(q,y+10,4,3,VERDIGRIS[1]);}
    mossCap(p,x+4,y,w-8,seed+9,.407,2,C);
  },
  ground(p,g,seed){                                                    // pale tiles over a sill of iron
    const r=rng(seed*17+3);
    surface(p,shapeRect(g.x,g.y+3,g.w,11),{...stone(seed+40,9),pattern:patternOf('courses',{cell:[19,11],jitter:.1,seed:seed+40,relief:2}),occ:255},.416,formFlat());
    brushAt(p,.4155);p.rect(g.x,g.y+14,g.w,4,VERDIGRIS[2]);p.rect(g.x,g.y+18,g.w,2,VERDIGRIS[0]);each(g.x+10,g.x+g.w-6,28,x=>p.rect(x,g.y+15,2,2,BRONZE[5]));
    const low=shapeRect(g.x,g.y+20,g.w,ROOM_HEIGHT-g.y-20);surface(p,low,{...stone(seed+3,5),pattern:patternOf('courses',{cell:[24,10],jitter:.3,seed:seed+3,relief:2}),occ:255},.417,formFlat());
    each(g.x+20+r()*50,g.x+g.w-12,104,x=>crack(p,x,g.y+24,12+r()*10,seed+x,.4165));
  },
};

// ---- the far gardens: nothing over them but weather -----------------------------------------------------------------------------
/** A line of land against the air: hills, dunes or teeth. */
function ridge(p,y,amp,step,tone,z,seed,sharp=false){
  const r=rng(seed),pts=[-10,p.h+10,-10,y];for(let x=-10;x<p.w+step;x+=step*(.7+r()*.6)){pts.push(x,y-amp*r());if(sharp)pts.push(x+step*.3,y-amp*(.5+r()*.5));}
  pts.push(p.w+20,y,p.w+20,p.h+10);const s=sharp?shapePoly(pts):shapeCurveFill(pts);surface(p,s,plain(HAZE,tone,{detail:.3,vary:.3,seed}),z,formBevel(s,{width:2}));
}
const shapeCurveFill=pts=>{let m=null;for(let i=4;i<pts.length-4;i+=2){const w=pts[i+2]-pts[i-2],e=shapeEllipse(pts[i],pts[i+1]+w*.5,Math.max(20,w*.75),w*.5);m=m?shapeOp(m,e,'or'):e;}
  let top=0;for(let i=5;i<pts.length-4;i+=2)top=Math.max(top,pts[i]);return shapeOp(m,shapeRect(-10,top+16,pts[pts.length-4]+20,400),'or');};
const salt={
  far(p,room){                                                         // the sea, flat to its edge, and the light houses of other shores, long out
    const seed=room.seed,r=rng(seed*3+1),line=150;surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,6,{detail:.3,vary:.3,seed,pattern:patternOf('streaks',{cell:21,along:'u',amount:.35,seed})}),.955,formFlat());
    surface(p,shapeRect(-4,line,p.w+8,p.h),plain(WATER,3,{detail:.3,vary:.3,seed}),.95,formFlat());brushAt(p,.949);p.rect(0,line,p.w,2,WATER[6]);
    for(let y=line+7,k=0;y<p.h;y+=6+k*2,k++)for(let x=r()*40;x<p.w;x+=36+r()*50){brushAt(p,.948,10);p.rect(x,y,10+k*5+r()*16,2,WATER[k%2?5:2]);}
    each(70,p.w,190,(x,i)=>{const h=52+(i%3)*18,t=shapePoly([x-7,line+4,x-4,line-h,x+4,line-h,x+7,line+4]);surface(p,t,plain(HAZE,4),.946,formFlat());surface(p,shapeRect(x-6,line-h-9,12,9),plain(HAZE,3),.945,formFlat());surface(p,shapePoly([x-8,line-h-9,x,line-h-17,x+8,line-h-9]),plain(HAZE,3),.945,formFlat());ridgeRock(p,x,line,seed+i);});
  },
  ruin(p,room){                                                        // ribs of a hull that came ashore, and the wall that stood against the sea
    const seed=room.seed,r=rng(seed*5+3);let wall=shapeRect(-6,186,p.w+12,p.h);each(4,p.w,30,x=>{if(r()<.7)wall=shapeOp(wall,shapeRect(x,170,17,20),'or');});
    wall=shapeEdge(wall,{kind:'chip',amp:7,cell:13,seed,share:.5,sides:'top'});surface(p,wall,brick(seed,5,.6,[18,9]),.806,formBevel(wall,{width:2}));
    each(40,p.w+80,330,(x,i)=>{for(let k=0;k<7;k++){const q=x+k*23,h=122-Math.abs(k-3)*17;root(p,[[q,p.h],[q-9,206],[q-13+k*2,206-h*.55],[q+3+k*2,206-h]],[7,4],.8,seed+i*9+k,TIMBER,5);}root(p,[[x-24,212],[x+66,220],[x+166,206]],[8,8],.799,seed+i,TIMBER,4);});
  },
  wall(p,room,FL,keepOut){                                             // stakes driven against the tide, tarred rope from one to the next
    const seed=room.seed,r=rng(seed+10);let last=null;
    each(10,p.w+20,98,(x,i)=>{if(i%7===5){last=null;return;}const h=60+((i*37)%56),q=shapePoly([x-6,FL+16,x-5,FL-h,x,FL-h-5,x+5,FL-h+1,x+6,FL+16]);surface(p,q,boards(seed+i,6,'v',5),.65,formBevel(q,{width:2}));brushAt(p,.6445);p.rect(x-6,FL-h+12,12,4,TIMBER[2]);p.rect(x-6,FL-34,12,2,STONE[12]);
      if(last){const [lx,lh]=last;for(let k=0;k<=16;k++){const u=k/16;brushAt(p,.6446);p.rect(lx+(x-lx)*u,FL-lh+14+(lh-h)*u+Math.sin(u*Math.PI)*12,5,2,TIMBER[3]);}}last=[x,h];});
  },
};
function ridgeRock(p,x,y,seed){const s=shapeOp(shapeEllipse(x,y+4,22,8),shapeRect(x-24,y-6,48,10),'and');surface(p,s,plain(HAZE,2),.947,formFlat());}
const snow={
  far(p,room){                                                         // ridge behind ridge under a low white sky
    const seed=room.seed;surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,8,{detail:0}),.955,formFlat());
    ridge(p,128,74,64,6,.95,seed,true);ridge(p,168,60,50,5,.946,seed+3,true);ridge(p,206,30,58,7,.942,seed+7);
  },
  ruin(p,room){                                                        // a colonnade that lost its roof: no two of them as high
    const seed=room.seed;
    each(-20,p.w+40,74,(x,i)=>{const h=[150,86,190,60,128,206,104][i%7],box=[x,p.h-60-h,18,h+60],c=shapeEdge(shapeRect(...box),{kind:'chip',amp:6,cell:7,seed:seed+i,sides:'top'});
      surface(p,c,{...stone(seed+i,7,.6),pattern:patternOf('courses',{cell:[18,22],jitter:.1,seed:seed+i,relief:2})},.804,formRound({of:'cylinder',box,bands:4}));
      if(h>140){surface(p,shapeRect(x-5,box[1],28,8),stone(seed+i,8,.6),.803);surface(p,shapeRect(x-6,box[1]-4,30,4),plain(RAMPS.FROST,6),.8025,formFlat());}
      else surface(p,shapeEllipse(x+9,box[1]+4,9,4),plain(RAMPS.FROST,6),.8025,formFlat());});
    each(-30,p.w,150,(x,i)=>{const m=shapeOp(shapeEllipse(x+60,p.h-46,96,26+i%3*6),shapeRect(x-40,p.h-50,200,60),'or');surface(p,m,plain(RAMPS.FROST,3,{detail:.4,vary:.3,seed:seed+i}),.8,formBevel(m,{width:3,profile:'round'}));});
  },
  wall(p,room,FL,keepOut){
    const seed=room.seed;
    each(-26,p.w,214,(x,i)=>{if(keepOut&&x+26>keepOut[0]&&x<keepOut[1])return;const top=30+(i%2)*40,box=[x,top,26,ROOM_HEIGHT-top];
      surface(p,shapeRect(...box),stone(seed+i,8,.7),.65,formRound({of:'cylinder',box,bands:4}));for(let k=0;k<4;k++){brushAt(p,.648);p.rect(x+4+k*6,top+10,1,FL-top-8,STONE[5]);}
      surface(p,shapeRect(x-6,top,38,8),stone(i+4,9,.6),.643);surface(p,shapeRect(x-7,top-4,40,4),plain(RAMPS.FROST,6),.642,formFlat());brushAt(p,.641);for(let k=0;k<5;k++)p.rect(x-4+k*8,top+8,2,4+((i*5+k*7)%4)*3,RAMPS.FROST[k%2?4:6]);
      surface(p,shapeRect(x-5,FL+6,36,18),stone(i+9,8,.6),.64);});
    each(70,p.w,260,(x,i)=>{const w=70,f=shapeOp(shapeEllipse(x+w/2,FL+14,w/2,9),shapeRect(x,FL-4,w,18),'and');surface(p,shapeRect(x,FL-2,w,12),{...stone(seed+i,7,.7),pattern:patternOf('courses',{cell:[23,12],jitter:.1,seed:seed+i,relief:2})},.645);surface(p,f,plain(RAMPS.FROST,5),.6445,formFlat());});   // drums that rolled off, snowed under
  },
};
const mint={
  far(p,room){                                                         // hill over hill, and the last of the light behind them
    const seed=room.seed;surface(p,shapeRect(0,0,p.w,p.h),plain(HAZE,7,{detail:0}),.955,formFlat());ridge(p,150,46,90,6,.95,seed);ridge(p,186,40,72,4,.946,seed+3);ridge(p,222,34,58,3,.942,seed+9);
    const r=rng(seed);for(let k=0;k<p.w/22;k++){const x=r()*p.w,y=196+r()*22,h=9+r()*12;brushAt(p,.941);p.rect(x,y-h,2,h,HAZE[2]);surface(p,shapeEllipse(x+1,y-h,5+r()*4,6+r()*4),plain(HAZE,3),.9405,formFlat());}
  },
  ruin(p,room){                                                        // the terraces: dry walls that hold the hill, step over step, rows of mint on each
    const seed=room.seed,r=rng(seed*3+2);
    for(let j=0;j<4;j++){let m=null;const y=104+j*42;
      each(-60+j*37,p.w+80,150,(x,i)=>{const t=y+((i*29+j*17)%4)*7,b=shapeRect(x,t,154,p.h);m=m?shapeOp(m,b,'or'):b;
        surface(p,shapeRect(x,t,154,p.h),{...stone(seed+i+j*9,4+j%2,.5),pattern:patternOf('courses',{cell:[15,7],jitter:.5,seed:seed+i+j,relief:1}),vary:.3},.808-j*.003,formFlat());
        for(let q=2;q<148;){const n=8+2*Math.floor(r()*6);brushAt(p,.8068-j*.003);for(let c=0;c<n;c+=2){const e=Math.min(c,n-2-c),h=3+Math.min(6,e*1.6)+(r()<.4?2:0);p.rect(x+q+c,t-h,2,h,MOSS[3+j%2]);p.rect(x+q+c,t-h,2,2,MOSS[c<n*.55?6:5]);}q+=n+(r()<.25?12+r()*14:2);}   // a row, clump by clump
        brushAt(p,.8066-j*.003);p.rect(x,t,154,2,STONE[5]);});}
  },
  wall(p,room,FL,keepOut){                                             // hurdles and poles that something climbs
    const seed=room.seed,r=rng(seed+10);
    each(16,p.w+30,118,(x,i)=>{if(keepOut&&x+60>keepOut[0]&&x<keepOut[1])return;
      for(const q of [x,x+52]){const s=shapeRect(q,FL-128+((i*31+q)%3)*14,6,160);surface(p,s,boards(seed+q,5,'v',4),.65,formBevel(s,{width:1}));}
      for(const y of [FL-92,FL-54])surface(p,shapeRect(x-6,y,70,3),plain(TIMBER,4),.6495,formFlat());
      for(let k=0;k<3;k++)foliage(p,x+8+k*20,FL-112+((k+i)%3)*24,34,20,.642-k*.0005,seed+i*5+k,3+k%2);
      vineUp(p,x+3,FL,96,seed+i);vineUp(p,x+55,FL,78,seed+i+3);});
  },
};
function vineUp(p,x,FL,h,seed){const r=rng(seed*7);brushAt(p,.6425);for(let y=0,q=x;y<h;y+=4){p.rect(q,FL-y,2,4,MOSS[3]);if(y%12===0)p.rect(q+(y%24?2:-4),FL-y,4,2,MOSS[6]);if(r()<.4)q+=r()<.5?-2:2;}}

/** What each region is built of. What is not named is the court's, in art.js. `hang`: do vines grow under its ledges; `grass`:
 *  how much of a floor has something growing on it; `air`: what drifts in it [colour, sideways and downward px/s, strength]. */
export const KITS={
  court:{hang:true,grass:1,air:{c:0x9cc7a0,vx:1,vy:0,a:1}},
  road:{hang:true,grass:1,air:{c:0x9cc7a0,vx:1,vy:0,a:1}},
  book:{...book,hang:true,grass:.5,air:{c:0xc9bf9c,vx:.4,vy:-1.5,a:1}},
  water:{...water,hang:false,grass:.35,air:{c:0x8eaa8a,vx:0,vy:62,a:1.2,tall:4}},
  bell:{...bell,hang:false,grass:.3,air:{c:0xe8c788,vx:.6,vy:3,a:1.15}},
  root:{...earthen,hang:false,grass:.8,air:{c:0xb7d48e,vx:.3,vy:-7,a:1.6}},
  glass:{...glass,hang:true,grass:1,air:{c:0xcbc5a7,vx:2.2,vy:2,a:1}},
  salt:{...salt,hang:false,grass:1,air:{c:0xc9bf9c,vx:5,vy:0,a:1}},
  snow:{...snow,hang:false,grass:0,air:{c:0xeef6f2,vx:1.5,vy:9,a:1.4}},
  mint:{...mint,hang:true,grass:1,air:{c:0xa5d7bd,vx:1.6,vy:-1,a:1.1}},
};
