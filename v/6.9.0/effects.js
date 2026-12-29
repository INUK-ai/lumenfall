// Game-feel effects from the pixelfx library (MIT, vendored unmodified in ./pixelfx), recoloured to LUMENFALL's
// teal and amber ramps. Each effect draws into one frame the size of the picture, in its px (a colour buffer and a glow buffer),
// which is handed to the renderer's fx pass as points: the effects share the game's canvas, camera, depth and
// palette snap, and every capture of the game shows them.
import { createFrame, clearFrame, createFx } from './pixelfx/core/index.js';
import * as cuts from './cuts.js';
import { S, PX, RX, RY } from './grow.js';
import { POSES } from './keeper-art.js';
import * as hitSpark from './pixelfx/fx/impacts/hit-spark.js';
import * as poof from './pixelfx/fx/spawn/poof.js';
import * as collectBurst from './pixelfx/fx/pickups/collect-burst.js';
import * as heal from './pixelfx/fx/holy/heal.js';
import * as manaBurst from './pixelfx/fx/arcane/mana-burst.js';
import * as heavyLanding from './pixelfx/fx/impacts/heavy-landing.js';
import * as healingBloom from './pixelfx/fx/nature/healing-bloom.js';

const [W,H]=PX,frame=createFrame(W,H);
const MINT=['#0d202c','#1d494e','#47847c','#8fc7b0','#c9ecd6','#f4ffe8'];
const GOLD=['#4a3a22','#8a6a3a','#b7955e','#e8c788','#ffe6ad','#fffbe8'];
const DUST=['#17313a','#30535b','#5c7b7d','#9ab1a3','#c9d3bd','#e3e2b9'];
const WARM=[.95,.72,.42],COOL=[.7,.86,.82];
// what each game moment plays; `light` is a real light that fades with the effect: [linear colour, radius, strength, seconds]
const KINDS={
  // (v4.1) a cut leaves the mark of its own motion
  down:{mod:cuts.down,opts:{light:.8},light:[COOL,54,.24,.16],follow:true},rise:{mod:cuts.rise,opts:{light:.8},light:[COOL,54,.24,.16],follow:true},
  air:{mod:cuts.air,opts:{light:.8},light:[COOL,54,.24,.16],follow:true},thrust:{mod:cuts.thrust,opts:{light:.8},light:[COOL,54,.24,.16],follow:true},
  // (v6.5) where the blade meets something: it is seen while the blow holds the world still (`now`), or the stillness looks like a fault
  mark:{mod:cuts.mark,opts:{light:.8},light:[WARM,40,1.1,.12],now:true},
  spark:{mod:hitSpark,opts:{palette:GOLD,height:10,light:.9},light:[WARM,44,1.3,.14]},
  // v3.4 (the art bot): a layer of his cloak torn open by a parry, in the cloak's own dark blues to the bronze and a
  // point of gold (hit-spark, recoloured: never a poof of smoke, which reads as a thing made of dark going up in fire)
  tear:{mod:hitSpark,opts:{palette:['#07111a','#16323c','#24484f','#3b6664','#6ea692','#e8c788','#fff4c2'],height:14,light:.8},light:[COOL,68,1.6,.22]},
  // v3.7: the stomp: the floor dents, two rings of dust roll out, pebbles hop (heavy-landing, in the garden's own dust)
  slam:{mod:heavyLanding,opts:{palette:['#17313a','#30535b','#5c7b7d','#9ab1a3','#c9d3bd','#e3e2b9'],stone:'#30535b'},light:[WARM,60,1.5,.2]},
  scatter:{mod:cuts.scatter,opts:{light:.8},light:[WARM,36,.5,.3]},
  poof:{mod:poof,opts:{palette:DUST,stars:GOLD,light:.7}},
  collect:{mod:collectBurst,opts:{palette:GOLD,light:.7},light:[WARM,56,1.2,.3]},
  heal:{mod:heal,opts:{palette:GOLD,light:.8},light:[WARM,80,1.4,.9]},
  mana:{mod:manaBurst,opts:{palette:MINT,light:.8},light:[COOL,120,1.9,.8]},
  // v2.10: a flower of the garden comes up, opens and goes to motes (the last story; the garden's own greens and gold)
  bloom:{mod:healingBloom,opts:{palette:['#0d202c','#17373a','#24584a','#3a7a58','#5ea072','#8fc7a0','#c9ecd0','#f4ffe8'],petal:['#8a6a3a','#e8c788','#ffe6ad','#fffbe8'],heart:['#b7955e','#ffd27a','#fff4c2','#fffbe8'],light:.7},light:[WARM,60,1.2,1.4]},
};
// The keeper as the effects see it (v3.1.2). An effect that wraps a character (heal) paints the character it is given,
// recoloured, over the one on screen; given none, pixelfx stands its own 24 x 38 grey test figure there, and the rest
// at a lantern showed a suit of armour over the keeper for a second. The keeper is drawn by the rig, so the effects get
// its outline only (v5.1: that of the drawing in which they stand) and no pixels: they light round it, never over it.
export const KEEPER=(()=>{
  const {at,rows}=POSES.idle[0],h=rows.length,w=Math.max(...rows.map(r=>r.length)),data=new Uint8Array(w*h);
  rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=='.')data[y*w+x]=1;});
  return {mask:{w,h,data},pixels:null,x:at[0],y:at[1],w,h,k:2,head:[0,-h],chest:[0,-Math.round(h*.6)]};
})();
/** A live effect of a kind, its origin at (x, y); an effect that wraps a character wraps the keeper. */
export function makeFx(kind,x,y,flip=false,seed=1,more=null){
  const k=KINDS[kind];if(!k)return null;
  return createFx(k.mod,{...k.opts,...more,...(k.mod.meta?.actor?{actor:KEEPER}:null),x:Math.round(x),y:Math.round(y),flip,seed});
}
/** @type {{fx:any,kind:any,x:number,y:number,flip:boolean,age:number}[]} */
const live=[];
let serial=0;
const MAX=42000,points=new Float32Array(MAX*6);
const STYLE_BACK={blend:'alpha',lit:false,z:.36},STYLE_BACK_GLOW={blend:'add',lit:false,z:.36};
const STYLE_FRONT={blend:'alpha',lit:false,z:0},STYLE_FRONT_GLOW={blend:'add',lit:false,z:0};
const LIGHT={x:0,y:0,color:WARM,intensity:1,radius:40,kind:'point',gi:0,name:'effect'};

/** Play an effect with its origin (the feet, or the floor under a floating thing) at world (x, y). */
export function spawnFx(kind,x,y,flip=false,more=null){
  x=RX(x);y=RY(y);                                                    // (from the units of the room to the px of the picture)
  const k=KINDS[kind];if(!k)return;
  if(live.length>=12)live.shift();
  live.push({fx:makeFx(kind,x,y,flip,(++serial*7)%97+1,more),kind:k,x:Math.round(x),y:Math.round(y),flip,age:0});
}
/** still: a blow holds the world, and only the mark of the blow goes on. */
export function updateFx(dt,still=false){
  for(let i=live.length-1;i>=0;i--){const e=live[i];if(still&&!e.kind.now)continue;e.fx.update(dt);e.age+=dt;if(e.fx.done())live.splice(i,1);}
}
/** (v4.2) The light of a cut stays with the blade: left where it began, a running keeper ran through it. */
export function followFx(x,y,flip){
  x=RX(x);y=RY(y);
  for(const e of live)if(e.kind.follow){const o=e.fx.options;e.x=o.x=Math.round(x);e.y=o.y=Math.round(y);e.flip=o.flip=flip;}
}
/** (v6.5) The light of the stroke comes on with the blade that has bitten. */
export function hastenFx(s){if(s>0)for(const e of live)if(e.kind.follow)e.fx.update(s);}
/** The keeper is put down somewhere else: the light of a cut does not come along. */
export function dropCutFx(){for(let i=live.length-1;i>=0;i--)if(live[i].kind.follow)live.splice(i,1);}
export function clearFx(){live.length=0;}
export function activeFx(){return live.length;}

// the frame's colour px as fx points, its glow in three flat levels (a smooth halo would ring through the palette snap)
function blit(r,camX,camY,x0,y0,x1,y1,colorStyle,glowStyle){
  const C=frame.color,L=frame.light;let n=0;
  for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x0;x<x1;x++,i++){
    let c=C[i];const a=c>>>24;
    // (v4.8.1) the library's near-black: no stone here has an outline, and soot is the garden's own darkest stone
    if((c&0xffffff)===0x22141a)continue;if((c&0xffffff)===0x120a0d)c=(c&0xff000000)|0x1e1809;
    if(a&&n<MAX){const o=n++*6;points[o]=x+camX;points[o+1]=y+camY;points[o+2]=1;points[o+3]=((c&255)<<16)|(c&0xff00)|((c>>>16)&255);points[o+4]=a/255;points[o+5]=0;}
  }
  if(n){r.fx.style(colorStyle);r.fx.points(points,n);}
  n=0;
  for(let y=y0;y<y1;y++)for(let x=x0,i=y*W+x0;x<x1;x++,i++){
    const l=L[i]&0xffffff;if(!l)continue;
    const lr=l&255,lg=(l>>>8)&255,lb=(l>>>16)&255,m=lr>lg?(lr>lb?lr:lb):(lg>lb?lg:lb);
    if(m<46||n>=MAX)continue;
    const k=255/m,o=n++*6;
    points[o]=x+camX;points[o+1]=y+camY;points[o+2]=1;points[o+3]=(Math.min(255,lr*k)<<16)|(Math.min(255,lg*k)<<8)|Math.min(255,lb*k);
    points[o+4]=m>=180?.7:m>=105?.4:.17;points[o+5]=0;
  }
  if(n){r.fx.style(glowStyle);r.fx.points(points,n);}
}
/** (camX, camY: the picture's own px; `blocked` asks in units.) Draw every live effect: what belongs behind the explorer first, then what belongs in front; add their lights. */
export function drawFx(r,camX,camY,blocked=null){
  if(!live.length)return;
  camX=Math.floor(camX);camY=Math.floor(camY);frame.ox=camX;frame.oy=camY;
  let x0=W,y0=H,x1=0,y1=0;
  for(const e of live){
    const [w,h]=e.fx.meta.size,[ox,oy]=e.fx.meta.origin,left=e.x-camX-(e.flip?w-ox:ox),top=e.y-camY-oy;
    x0=Math.min(x0,left-2);y0=Math.min(y0,top-2);x1=Math.max(x1,left+w+2);y1=Math.max(y1,top+h+2);
    const l=e.kind.light;
    // (a flash whose place is inside stone lights nothing and only draws a hard core: the soak run found one under a ledge)
    if(l&&e.age<l[3]&&!(blocked&&blocked(e.x/S,e.y/S-18))){
      LIGHT.x=e.x;LIGHT.y=e.y-18*S;LIGHT.color=l[0];LIGHT.radius=l[1]*S;
      LIGHT.intensity=l[2]*(1-Math.floor(e.age/l[3]*4)/4);            // four held steps down, never a smooth fade
      r.addLight(LIGHT);
    }
  }
  x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(W,x1);y1=Math.min(H,y1);
  if(x1<=x0||y1<=y0)return;
  clearFrame(frame);for(const e of live)e.fx.draw(frame,'back');
  blit(r,camX,camY,x0,y0,x1,y1,STYLE_BACK,STYLE_BACK_GLOW);
  clearFrame(frame);for(const e of live)e.fx.draw(frame,'front');
  blit(r,camX,camY,x0,y0,x1,y1,STYLE_FRONT,STYLE_FRONT_GLOW);
}
