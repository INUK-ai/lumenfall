// What the boots stir (v6.5, docs/decisions/0066). It lies low, is made of flat clusters two px high in the colour of the ground of that
// region, and it is no light: until then a step, a leap and a landing threw the same round burst of glowing grains. Where it goes tells what
// the body did: behind who sets off, ahead of who stops, to the old side of who turns, to both sides under who comes down.
import { inPx } from './grow.js';
import { makeStyle } from './engine/pixelcore.js';
import { STONE, MOSS, TIMBER, FROST, IVORY, WATER, BRONZE, HAZE } from './ramps.js';

/** The ground of each region as dust: in the air, and thinned. */
export const GROUND={court:[STONE[11],STONE[8]],book:[IVORY[2],IVORY[0]],water:[WATER[7],WATER[5]],bell:[BRONZE[5],BRONZE[3]],root:[TIMBER[7],TIMBER[5]],glass:[STONE[12],STONE[9]],salt:[IVORY[2],IVORY[0]],snow:[FROST[6],FROST[3]],mint:[MOSS[6],MOSS[4]],silver:[HAZE[7],HAZE[5]],shade:[TIMBER[8],TIMBER[6]],tower:[TIMBER[8],TIMBER[6]]};
GROUND.road=GROUND.court;
// one puff: how it is drawn from the moment it is stirred until it has settled: [dx, dy, w, h, shade] in px, ahead is +; lit from above
const SHAPES=[
  [[0,-2,6,2,1],[1,-4,3,2,0]],
  [[0,-2,8,2,1],[1,-4,6,2,1],[2,-6,3,2,0],[5,-5,2,1,0]],
  [[0,-3,4,2,1],[5,-2,4,2,1],[1,-5,7,2,1],[2,-7,4,2,0],[7,-8,2,2,0]],
  [[1,-6,4,3,1],[2,-8,3,2,0],[7,-8,4,4,1],[8,-10,3,2,0]],
  [[2,-8,3,2,1],[8,-10,4,2,1]],
  [[3,-10,2,2,1],[10,-12,2,1,1]],
];
const HOW={                                                          // [side (+ the way the keeper goes), px from the feet, px a tick, size: which drawing it begins with, ticks a drawing]
  start:[[-1,5,1.1,0,2],[-1,9,.7,2,2]],
  stop:[[1,8,1,0,2],[1,4,1.5,1,3]],
  turn:[[1,8,1.3,0,2],[1,4,1.8,1,3],[1,12,.6,2,2]],
  jump:[[-1,3,.7,2,2],[1,3,.7,2,2]],
  soft:[[-1,7,1.1,0,2],[1,7,1.1,0,2]],
  hard:[[-1,6,1.5,0,3],[1,6,1.5,0,3],[-1,3,.7,1,3],[1,3,.7,1,3]],
  dash:[[-1,6,1.6,0,2],[-1,12,1,1,2],[-1,2,2,1,3]],
};
// (a thing of the room, lit as the keeper is: as an effect it was either a light or a dark hole in the grass)
const STYLE=makeStyle({z:.292,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'});
/** Everything that hangs over the ground now. */
export const puffs=[];
/** Stir it at the feet (x, y: units of the room), for one who goes the way `dir`. */
export function stir(kind,x,y,dir,region){
  for(const [side,off,v,from,slow] of HOW[kind]){if(puffs.length>=24)puffs.shift();puffs.push({x,y,d:side*dir,off,v,k:from,n:0,slow,c:GROUND[region]||GROUND.court});}
}
/** One tick: it slows down as it goes, and thins out. */
export function settle(){
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.off+=p.v;p.v*=.86;if(++p.n>=p.slow){p.n=0;p.k++;}if(p.k>=SHAPES.length)puffs.splice(i,1);}
}
export function drawPuffs(r){
  if(!puffs.length)return;r.batch.style(STYLE);
  for(const p of puffs){
    const X=Math.round(p.x),Y=Math.round(p.y),o=Math.round(p.off);
    inPx(p.x,p.y,()=>SHAPES[p.k].forEach(([dx,dy,w,h,q])=>r.batch.rect(p.d>0?X+o+dx:X-o-dx-w,Y+dy,w,h,p.c[q])));
  }
}
