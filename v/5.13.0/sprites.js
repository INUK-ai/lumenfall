// Pixel maps: small things authored px by px as rows of RAMP STEPS, so they take the game's own colours and are
// lit by the engine like everything else. '.' is empty, 0-9 a step of the main ramp (0 darkest), a-f a step of the
// accent ramp, '*' the brightest accent, glowing. Baked props are stamped into a layer (stampMap); things that move
// are drawn each frame from runs of equal px that are built once (mapRuns / drawRuns).
// The prop maps were drawn by Codex and the creature / relic maps by Gemini in the detail review; the gloom moth of the
// long night (v2.0) follows Gemini's description (a torn cloak, two tendrils, one eye). Each was rendered
// enlarged and corrected by hand before it was kept.
// The memory (v2.8) follows the art bot's description: a hollow crescent ring with a dew core. Its ramp is the mist's own
// (ECHO), never the gold of a shard. The people are not here: people.js draws the echoes and the faces (v5.1), folk.js
// poses and bakes the standing figures of the visions (v4.0.1).

import { S, X, RX, RY } from './grow.js';

const PROP_TEXT=`
CHAIN 4x16 main=BRONZE accent=VERDIGRIS
7755
7755
7755
.44.
.44.
.44.
.66.
6655
6655
6655
.44.
.33.
.33.
.55.
.55.
.77.

CRACK_A 9x7 main=STONE accent=STONE
22.......
.22...22.
..2..22..
..2222...
....11...
.....11..
......100

CRACK_B 6x10 main=STONE accent=STONE
...22.
...2..
..22..
..2...
.22...
.222..
..211.
..2.11
..11.0
...1.0
`;

/** Parse a block of maps. A row of the wrong width or an unknown character is an error, never a silent gap. */
export function parseMaps(text){
  const maps={};let cur=null;
  for(const raw of text.split('\n')){
    const line=raw.replace(/\s+$/,'');
    const head=/^([A-Z0-9_]+) (\d+)x(\d+) main=([A-Z]+) accent=([A-Z]+)$/.exec(line);
    if(head){cur={name:head[1],w:+head[2],h:+head[3],main:head[4],accent:head[5],rows:[]};maps[cur.name]=cur;continue;}
    if(!line||!cur)continue;
    if(line.length!==cur.w||/[^.0-9a-f*]/.test(line))throw new Error(`pixel map ${cur.name}: bad row ${cur.rows.length+1} "${line}"`);
    cur.rows.push(line);
  }
  for(const m of Object.values(maps))if(m.rows.length!==m.h)throw new Error(`pixel map ${m.name}: ${m.rows.length} rows, expected ${m.h}`);
  return maps;
}
/** The colour of one map character, and whether it glows. @returns {number} 0xRRGGBB, or -1 for empty */
export function mapColor(map,ch,ramps){
  if(ch==='.')return -1;
  const main=ramps[map.main],accent=ramps[map.accent];
  if(ch==='*')return accent[accent.length-1];
  if(ch>='0'&&ch<='9')return main[Math.round((ch.charCodeAt(0)-48)*(main.length-1)/9)];
  return accent[Math.round((ch.charCodeAt(0)-97)*(accent.length-1)/5)];
}
/** Stamp a map into a baked layer, standing on `footY` with its left edge at x (mirrored with flip). */
/** (v5.2, docs/decisions/0044) A map as the picture has it: four px for three, grown by the shapes in it and not by its px. Each
 *  px is first cut in sixteen, its corners rounded where a line of one colour steps (scale2x, twice), and each px of the
 *  picture then takes what there is most of under it. An eye counts for more than what lies round it. */
const GROWN=new WeakMap();
const twice=G=>{
  const h=G.length,w=G[0].length,at=(i,j)=>G[Math.max(0,Math.min(h-1,j))][Math.max(0,Math.min(w-1,i))],out=[];
  for(let j=0;j<h;j++){const a=[],b=[];for(let i=0;i<w;i++){
    const e=at(i,j),u=at(i,j-1),d=at(i,j+1),l=at(i-1,j),r=at(i+1,j),on=u!==d&&l!==r;
    a.push(on&&l===u?l:e,on&&u===r?r:e);b.push(on&&l===d?l:e,on&&d===r?r:e);}out.push(a,b);}
  return out;
};
export function grown(map){
  let g=GROWN.get(map);if(g)return g;
  const n0=Math.round(map.w*S),w=n0+((n0^map.w)&1),h=Math.ceil(map.h*S-.01),Q=twice(twice(map.rows.map(r=>[...r]))),W=map.w*4,H=map.h*4,rows=[];
  for(let j=0;j<h;j++){let row='';for(let i=0;i<w;i++){
    const n=new Map(),x0=i*W/w,x1=(i+1)*W/w,y0=j*H/h,y1=(j+1)*H/h;let best='.',most=0;
    for(let y=Math.floor(y0);y<y1;y++)for(let x=Math.floor(x0);x<x1;x++){
      const c=Q[y][x],k=(Math.min(x+1,x1)-Math.max(x,x0))*(Math.min(y+1,y1)-Math.max(y,y0))*(c==='*'?1.35:1),v=(n.get(c)||0)+k;n.set(c,v);if(v>most+1e-6){most=v;best=c;}}
    row+=best;}rows.push(row);}
  // (a px left alone among others takes the tone beside it)
  const c=(i,j)=>rows[j]?.[i]??'.';
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=c(i,j);if(e==='.'||e==='*')continue;const N=[c(i-1,j),c(i+1,j),c(i,j-1),c(i,j+1)];if(N.includes(e))continue;const t=N.find(q=>q!=='.'&&q!=='*');if(t)rows[j]=rows[j].slice(0,i)+t+rows[j].slice(i+1);}
  GROWN.set(map,g={...map,w,h,rows});return g;
}
export function stampMap(pb,map,ramps,x,footY,o={}){
  pb=pb.sheet||pb;x=RX(x);footY=RY(footY);if(map.px){stampRuns(pb,map.px,x,footY,o);return;}map=grown(map);                // (its place in units, its px the picture's)
  const z=o.z??.46,flip=!!o.flip,glow=o.emis??120;
  for(let pass=0;pass<2;pass++){                                   // lit px, then the glowing ones (one brush change)
    pb.brush({z,occ:0,emis:pass?glow:0,nx:0,ny:0});
    for(let j=0;j<map.h;j++)for(let i=0;i<map.w;i++){
      const ch=map.rows[j][i];
      if(ch==='.'||(ch==='*')!==(pass===1))continue;
      pb.put(x+(flip?map.w-1-i:i),footY-map.h+j,mapColor(map,ch,ramps));
    }
  }
  pb.brush({emis:0});
}
/** What is moulded (props-art.js), laid into the picture of a room. x: its left edge, footY: the row under its foot, px. */
export function stampRuns(pb,m,x,footY,o={}){
  const z=o.z??.46,R=m.runs;
  for(let pass=0;pass<2;pass++){
    pb.brush({z,occ:o.occ??0,emis:pass?o.emis??120:0,nx:0,ny:0});
    for(let k=0;k<R.length;k+=5)if(R[k+4]===pass)for(let i=0;i<R[k+2];i++)pb.put(x+(o.flip?m.w-1-R[k]-i:R[k]+i),footY-m.h+R[k+1],R[k+3]);
  }
  pb.brush({emis:0,occ:0});
}
/** Runs of equal px, built once: [dx, dy, length, colour, glows] per run, for a thing drawn every frame. */
export function mapRuns(map,ramps){
  map=grown(map);
  const runs=[];
  for(let j=0;j<map.h;j++){
    for(let i=0;i<map.w;){
      const ch=map.rows[j][i];
      if(ch==='.'){i++;continue;}
      let n=1;while(i+n<map.w&&map.rows[j][i+n]===ch)n++;
      runs.push(i,j,n,mapColor(map,ch,ramps),ch==='*'?1:0);i+=n;
    }
  }
  return {w:map.w,h:map.h,runs:Float64Array.from(runs)};
}
/** Built runs seen at an angle: seven tenths as wide. What turns round, or folds up, passes through it. */
const NARROW=new Map();
export function narrowRuns(sprite){
  let n=NARROW.get(sprite);if(n)return n;
  let w=Math.max(3,Math.round(sprite.w*.7));if((w^sprite.w)&1)w++;
  const {w:W,h,runs:R}=sprite,px=new Float64Array(W*h).fill(-1),gl=new Uint8Array(W*h),out=[];
  for(let k=0;k<R.length;k+=5)for(let i=0;i<R[k+2];i++){px[R[k+1]*W+R[k]+i]=R[k+3];gl[R[k+1]*W+R[k]+i]=R[k+4];}
  // (the nearest px; but an eye is never lost between two: Codex)
  const at=(i,j)=>{for(let k=Math.floor(i*W/w);k<Math.min(W,(i+1)*W/w);k++)if(gl[j*W+k])return j*W+k;return j*W+Math.floor((i+.5)*W/w);};
  for(let j=0;j<h;j++)for(let i=0;i<w;){const p=at(i,j);if(px[p]<0){i++;continue;}let m=1;while(i+m<w&&px[at(i+m,j)]===px[p]&&gl[at(i+m,j)]===gl[p])m++;out.push(i,j,m,px[p],gl[p]);i+=m;}
  NARROW.set(sprite,n={w,h,runs:Float64Array.from(out)});return n;
}
/** Draw built runs with their bottom-centre at (x, footY). Nothing is allocated. */
export function drawRuns(batch,sprite,x,footY,flip,solidStyle,glowStyle){
  batch=batch.raw||batch;
  const R=sprite.runs,left=Math.round(X(x)-sprite.w/2),top=RY(footY)-sprite.h;
  for(let pass=0;pass<2;pass++){
    batch.style(pass?glowStyle:solidStyle);
    for(let k=0;k<R.length;k+=5){
      if(R[k+4]!==pass)continue;
      batch.rect(flip?left+sprite.w-R[k]-R[k+2]:left+R[k],top+R[k+1],R[k+2],1,R[k+3]);
    }
  }
}
const CREATURE_TEXT=`
RELIC_BELL 15x17 main=BRONZE accent=GOLD
......555......
.....55.55.....
.....66655.....
....7776655....
...777**6655...
...777**6655...
...777**6655...
..7777**66655..
..7777**66655..
..7777**66655..
..7777**66655..
.77777**666555.
777777**6666555
444444444444444
444444444444444
......ddd......
......ddd......

RELIC_HEART 15x15 main=WOOD accent=RUST
...66.....66...
..6666...5555..
.666666.555555.
.6666eeeee5555.
666eeeeeeeee555
666eee***eee555
666ee*****ee555
.66ee*****ee55.
.666ee***ee555.
..666eeeee555..
...666eee555...
....6665555....
.....66555.....
......333......
......333......

CHIME 18x16 main=TOLL accent=GOLD
......33..........
......33..........
....333322..33....
....333322..33....
....3333**2222....
....3333**2222....
....2233**222211..
....2233**222211..
..222233**222211..
..222233**222211..
..11222233**1111..
..11222233**1111..
..0011112222**1100
..0011112222**1100
000011111111110000
000011111111110000

SHARD 7x9 main=GOLD accent=GOLD
...99..
..9999.
.999977
9999777
9997777
.997755
.777755
..7755.
...55..

GIFT_REED 17x10 main=WOOD accent=GOLD
.............99..
...........999988
.........99998877
.......99dd8877..
.....9999dd77....
...99dd8877......
.9999dd77........
99998877.........
aa8877...........
aa77.............

GIFT_DEW 11x15 main=FROST accent=GOLD
...ddddd...
...ddddd...
....bbb....
....999....
...99998...
..9....88..
.99.....88.
.9.99....7.
99.99....77
9.999999.77
9999999988.
98888888877
.988888877.
.888777777.
..7777777..

GIFT_SEEDS 13x13 main=MOSS accent=GOLD
....99.88....
.....9998....
...bbbbbb....
.....dd......
...7777766...
..777777666..
.77788777666.
.77888877666.
777888777665.
777787777665.
.7777777665..
.6666666555..
..55555555...

RELIC_LEAF 17x15 main=MOSS accent=GOLD
............888..
.........8888888.
.......888888888.
.....66888888888.
....6666888bbb88.
...666668bbbb888.
...66666bbb88888.
..66666bbb66888..
..6666bbb666666..
..666bbb666666...
..66bbb666666....
..6bbb66666......
..bbb4444........
.bbb.............
bbb..............

RELIC_WIND 17x15 main=GOLD accent=WATER
..........888....
.........88888...
.............88..
..66688888888888.
..6668888888888..
.................
...........8888..
..............88.
66688888888888888
6668888888888888.
.................
.........888.....
...........88....
....66688888888..
....6668888888...

RELIC_WINGS 21x13 main=STONE accent=GOLD
.ff...............ff.
.fff.............fff.
.ffff...........ffff.
..ffdd.........ddff..
..ddd88.......66ddd..
..88888.......66666..
..888888.fff.666666..
...88888fffff66666...
....888ff***ff666....
.....88ff***ff66.....
.....88.fffff.66.....
.....88..ddd..66.....
.....................

SEAL_LEAF 13x17 main=BRONZE accent=MOSS
.....888.....
....88866....
...8882666...
..888222666..
.88822222666.
88822eee22666
8822eee**2266
882eeee**2266
882eeedd22266
882eedddd2266
.882dddd2266.
..882bbb266..
...8822266...
....88666....
.....666.....
.....444.....
.....444.....

SEAL_TIDE 13x17 main=BRONZE accent=WATER
.....888.....
....88866....
...8882666...
..888222666..
.88822222666.
8882222222666
8822fff222266
882ff**ff2266
882ff**fff266
882dd222dd266
.882ddddd266.
..882ddd266..
...8822266...
....88666....
.....666.....
.....444.....
.....444.....

CLOAK_SCRAP 7x4 main=HAZE accent=BRONZE
..444..
.44444.
4422dd.
2222dd.

REST_LANTERN 17x38 main=STONE accent=GOLD
.......888.......
.......886.......
......88664......
.....8886644.....
....888666444....
...88866664444...
..8886666644444..
.888666666444444.
88866666664444444
88866666664444444
..2222222222222..
..2222222222222..
...88bbbbbbb44...
...88dd***dd44...
...88dd***dd44...
...88dd***dd44...
...88dd***dd44...
...88dd***dd44...
...88bbbbbbb44...
...88bbbbbbb44...
..8886666664444..
..8886666664444..
....222222222....
....222222222....
......88444......
......88444......
......88444......
......88444......
......88444......
.....8866444.....
.....8866444.....
......88444......
......88444......
......88444......
....888666444....
..8886666664444..
.888666666444444.
.888666666444444.

MEMORY 11x11 main=ECHO accent=ECHO
...66664...
..6666644..
.666...444.
.66.....44.
666..**.33.
66...**..33
666.....33.
.66.....33.
.666...333.
..6666633..
...66663...

`;
export const PROPS=parseMaps(PROP_TEXT);
export const CREATURES=parseMaps(CREATURE_TEXT);
