// How it answers (v6.5, docs/decisions/0066): what is drawn follows the body, the ground tells how it was landed on, dust and marks are
// of the garden's own px and are soon gone.
import test from 'node:test';import assert from 'node:assert/strict';
import { createInput, createVirtualInput, parseGrid, createTilemap, createMoverWorld, createPlatformer } from '../engine/pixelcore.js';
import { tickKeeper, resetKeeper, poseNow, faceNow, flinch, strikeNow, WILL, GAIT, FOOT, HARD } from '../keeper.js';
import { stir, settle, puffs, drawPuffs, GROUND } from '../dust.js';
import { KITS } from '../regions-art.js';
import { createFrame, clearFrame, createFx } from '../pixelfx/core/index.js';
import * as cuts from '../cuts.js';
import { makeFx } from '../effects.js';
import { pen } from './pen.mjs';

const E={x:100,y:200,states:{state:'idle'},R:{pose:{turn:1,blink:false,air:0}}},none={dash:false,dashT:0,glide:false,hurt:false,dive:false,falling:false,swim:false,rest:false,brake:0,swing:-1,kind:'down'};
/** The keys and the ground, tick by tick, through the numbers of the game: what is drawn. */
function walk(steps,{vx=0,face=1,warm=0}={}){
  resetKeeper(face);let v=vx,vy=0,y=0,air=false,f=face;const out=[];
  const tick=(ax,o={})=>{
    if(ax&&v*ax<0)v=ax>0?Math.min(150,v+35):Math.max(-150,v-35);else if(ax)v=ax>0?Math.min(150,v+25):Math.max(-150,v-25);else v=v>0?Math.max(0,v-30):Math.min(0,v+30);
    if(o.leap){air=true;vy=-(o.v||300);}if(o.wall)v=0;if(air){y+=vy/60;vy=Math.min(330,vy+950/60);if(y>=(o.floor||0)){y=0;air=false;}}
    if(ax)f=ax;Object.assign(WILL,{on:true,face:f,ax,vx:v,vy:air?vy:0,ground:!air});tickKeeper(E,1/60,0,0,none);out.push([...poseNow(),GAIT.said,Math.round(v)]);};
  for(let i=0;i<warm;i++)tick(Math.sign(vx)||0);out.length=0;
  for(const [n,ax,o] of steps)for(let i=0;i<n;i++)tick(ax,i?{...o,leap:false}:o);
  return out;
}
const names=r=>r.map(q=>q[0]),runs=r=>{const o=[];for(const n of names(r)){if(o.length&&o[o.length-1][0]===n)o[o.length-1][1]++;else o.push([n,1]);}return o;};

test('off the mark the keeper leans the way that is asked for in the tick of the key, and the first step is a foot that comes down',()=>{
  for(const side of [1,-1]){const n=FOOT.n,r=walk([[12,side]]);assert.deepEqual(r[0].slice(0,3),['gather',0,side]);assert.deepEqual(runs(r)[0],['gather',3]);assert.equal(r[3][0],'run');assert.equal(r[3][1],5);assert.equal(FOOT.n,n+1);assert.equal(r.filter(q=>q[3]==='start').length,1);}
});
test('a tap the other way turns the keeper at once and never throws them the wrong way',()=>{
  const r=walk([[3,-1],[8,0]],{face:1});assert.ok(r.every(q=>q[2]===-1),JSON.stringify(r));assert.ok(!names(r).includes('skid'));assert.equal(r.at(-1)[0],'idle');
});
test('the heels go first for as long as the body slides, and no more than two ticks after',()=>{
  const r=walk([[20,0]],{vx:150,warm:20});assert.equal(r[0][0],'skid','in the tick the key is let go');const still=r.findIndex(q=>q[4]===0),last=names(r).lastIndexOf('skid');
  assert.ok(last-still>=0&&last-still<=2,`${still} ${last}`);assert.equal(r[0][3],'stop');assert.ok(names(r).indexOf('idle')<=11);
});
test('turned about at speed: heels first the old way until the body has turned, then low over the foot, then a step',()=>{
  const r=walk([[14,-1]],{vx:150,warm:20});
  for(const q of r){if(q[0]==='skid')assert.ok(q[2]===1&&q[4]>0,`${q}`);else assert.ok(q[2]===-1&&q[4]<=0,`${q}`);}
  assert.deepEqual(runs(r).map(q=>q[0]),['skid','gather','run']);assert.equal(runs(r)[1][1],2);assert.equal(r[0][3],'turn');
});
test('against a wall the keeper leans on it once and then stands',()=>{const r=walk([[60,1,{wall:true}]]);assert.deepEqual(runs(r).map(q=>q[0]).slice(0,2),['gather','idle']);assert.ok(!names(r.slice(6)).some(n=>n==='gather'||n==='run'));});
test('landed on the run the feet are fixed for three ticks at most',()=>{
  for(const floor of [0,60]){const r=walk([[70,1,{leap:true,floor,v:270}]],{vx:150,warm:20}),at=r.findLastIndex(q=>['fall','drop','apex'].includes(q[0]));assert.ok(at>10);
    const after=runs(r.slice(at+1));let fixed=0;for(const [n,k] of after){if(n==='run')break;fixed+=k;}assert.ok(fixed>=1&&fixed<=3,JSON.stringify(after));assert.equal(names(r.slice(at+1))[0],floor?'land':'gather');}
});
test('a leap is seen in its first ticks, and a drawing of the ground never holds it back',()=>{const r=walk([[10,1],[6,1,{leap:true}]]);assert.equal(r[10][0],'rise');});
test('a scene that does not speak for the keys is led by the rig as before',()=>{resetKeeper(1);E.R.pose.turn=-1;tickKeeper(E,1/60,0,0,none);assert.equal(faceNow(),-1);E.R.pose.turn=1;});
test('struck, and striking: the drawing is there at once',()=>{resetKeeper(1);flinch();assert.equal(poseNow()[0],'hurt');for(const k of ['down','rise','thrust','air']){strikeNow(E,k);assert.equal(poseNow()[0],k+'1');}});

test('the ground is told how fast it was met',()=>{
  const world=createMoverWorld(createTilemap(parseGrid([...Array(12).fill('..........'),'##########'])));let land=null;
  const hero=createPlatformer(world,40,6,{feel:{BODY_W:10,BODY_H:18,GRAVITY:950,MAX_FALL:330},onEvent(t,e){if(t==='land')land=e;}}),keys=createVirtualInput(['left','right','up','down','jump']);
  for(let i=0;i<60&&!land;i++){keys.update();world.update(1/60);hero.update(1/60,keys);}
  assert.ok(land&&land.speed>300,JSON.stringify(land));assert.equal(hero.vy,0);
});
test('while the world stands still under a blow no press grows old',()=>{
  const I=createInput({bindings:{jump:['Space'],attack:['KeyJ']}});const press=()=>I.script.tap('attack',1);
  press();I.update();assert.ok(I.pressed('attack'));for(let i=0;i<5;i++){I.still();I.update();}assert.ok(I.buffered('attack',2/60),'as young as it was');
  for(let i=0;i<5;i++)I.update();assert.ok(!I.buffered('attack',5/60),'and then it does');
});
test('dust lies low, in the colour of its ground, on whole px, and is gone within half a second',()=>{
  for(const region of Object.keys(KITS))assert.ok(GROUND[region],region);
  for(const kind of ['start','stop','turn','jump','soft','hard','dash'])for(const dir of [1,-1]){
    puffs.length=0;stir(kind,100.3,200.6,dir,'court');let n=0,low=1e9;const r=pen();const side=new Set();
    while(puffs.length&&n<60){r.rects.length=0;drawPuffs(r);for(const [x,y,w,h] of r.rects){low=Math.min(low,y);assert.ok(y+h<=268,'over the ground');side.add(Math.sign(x+w/2-134));}settle();n++;}
    assert.ok(n<=30,`${kind}: ${n} ticks`);assert.ok(low>=268-14,`${kind} rises ${268-low} px`);
    if(kind==='start'||kind==='dash')assert.deepEqual([...side],[-dir]);if(kind==='stop'||kind==='turn')assert.deepEqual([...side],[dir]);if(kind==='hard'||kind==='soft')assert.equal(side.size,2);
  }
  for(let i=0;i<40;i++)stir('hard',0,0,1,'snow');assert.ok(puffs.length<=24);puffs.length=0;
});
test('the mark of a blow is longer the more it did, lies along the stroke, and ends',()=>{
  const reach={};
  for(const weight of ['wall','shell','hit','last'])for(const [kind,aim] of Object.entries(cuts.AIM)){
    const f=createFrame(160,160),fx=createFx(cuts.mark,{...cuts.mark.meta.options,x:80,y:80,flip:false,seed:3,aim,weight});fx.update(1/60);clearFrame(f);fx.draw(f,'front');let most=0,n=0;
    for(let y=0;y<160;y++)for(let x=0;x<160;x++)if((f.color[y*160+x]>>>24)>200){n++;most=Math.max(most,Math.hypot(x-80,y-80));}
    assert.ok(n>4,`${weight} ${kind}`);(reach[weight]??=[]).push(most);for(let i=0;i<60;i++)fx.update(1/60);assert.ok(fx.done());
  }
  const mid=w=>reach[w].reduce((a,b)=>a+b)/reach[w].length;assert.ok(mid('wall')<mid('shell')&&mid('shell')<mid('hit')&&mid('hit')<mid('last'),JSON.stringify(reach));
});
test('what comes apart is made of its own colours, falls no further than the ground, and is gone',()=>{
  const skin=['#1f4a44','#6ca676'],own=new Set([0x1f4a44,0x6ca676]),f=createFrame(220,180),fx=makeFx('scatter',110,150,false,5,{skin,high:0});let of=0,all=0;
  for(let i=0;i<20;i++){fx.update(1/60);clearFrame(f);fx.draw(f,'front');for(let y=0;y<180;y++)for(let x=0;x<220;x++){const c=f.color[y*220+x];if((c>>>24)<200)continue;assert.ok(y<150,`under the ground: ${y}`);all++;if(own.has(((c&255)<<16)|(c&0xff00)|((c>>>16)&255)))of++;}}
  assert.ok(of/all>.75,`${of} of ${all}`);for(let i=0;i<80;i++)fx.update(1/60);assert.ok(fx.done());
});
test('a landing is hard or soft in one place: a leap on the level is soft, a fall of five tiles is hard',()=>{
  const speed=drop=>{let v=0,y=0;while(y<drop){v=Math.min(330,v+950/60);y+=v/60;}return v;};
  assert.ok(speed(47)<HARD,`${speed(47)}`);assert.ok(speed(80)>=HARD);
  for(const [met,name] of [[294,'gather'],[325,'land']]){resetKeeper(1);const t=(vy,ground,m=0)=>{Object.assign(WILL,{on:true,face:1,ax:1,vx:150,vy,ground});if(m)WILL.met=m;tickKeeper(E,1/60,0,0,none);};for(let i=0;i<12;i++)t(200,false);t(0,true,met);assert.equal(poseNow()[0],name);assert.equal(WILL.met,0);}
});
