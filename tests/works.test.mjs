// v4.6, wind and water (docs/decisions/0036): that every room has its answer, that the answer is never lost, and that
// nobody gets through by pressing everything. The hands are those of scripts/qa-wind.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './keeper.mjs';
import { makeWind, handOf } from '../scripts/qa-wind.js';
import { parseGrid, createTilemap, createMoverWorld } from '../engine/pixelcore.js';
import { GARDEN, ROOMS, PATHS, makeGrid, sanitizeSave, heartsOf, defaultSave } from '../world.js';
import { createWorks, mountWorks, unmountWorks, easeWorks, knock, stepWorks } from '../works.js';

const WINGS={abilities:['dash','double']};
const ANSWERS=[['archiveOut','archive',{at:[205,254]}],['cellarEast','cellar',{at:[451,254]}],['cellarWest','cellar',{at:[451,254]}],['reservoir','depths',{at:[60,254]}],['channel','aqueduct',{at:[60,254],works:['flow']}],
  ['wellIn','belfry',{at:[200,254]}],['wellOut','belfry',{at:[640,254],...WINGS}],['wellLoft','belfry',{at:[640,254],...WINGS}],['vine','canopy',{at:[180,254],...WINGS}]];
let seed=1;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const mash=(o,sec,stop=()=>false,dir=null)=>{let k={},next=0;while(o.t<sec&&!stop()){if(o.t>=next){next=o.t+.08+R()*.5;const r=R();k=dir?{[r<.82?dir:dir==='left'?'right':'left']:1,jump:R()<.55,dash:R()<.5}:{left:r<.4,right:r>=.4&&r<.85,jump:R()<.5,dash:R()<.4,down:R()<.1};}else k={...k,dash:0};o.tick(k);}};

for(const [f,room,opt] of ANSWERS)test(`${room}: ${f} has an answer, from a fresh room and from any mess made of it`,()=>{
  for(let n=0;n<13;n++){
    seed=n*7919+13;const o=rig(room,opt);if(n)mash(o,4+R()*26);
    assert.ok(makeWind(handOf(o))[f](),`${f} after mess ${n}: x ${o.x|0} feet ${o.feet|0}`);
  }
});
test('the archive lets legs in and only the wind out',()=>{
  const o=rig('archive',{at:[700,254],abilities:[]});assert.ok(makeWind(handOf(o)).archiveIn());
  const p=rig('archive',{at:[205,254],abilities:[]});for(let n=0;n<20;n++){seed=n*31+7;p.t=0;mash(p,30,()=>p.x>330);assert.ok(p.x<=330,'out without the wind');}
});
test('no one gets through by pressing everything (ten keepers a room, a minute and a half each)',()=>{
  for(const [room,opt,won,dir] of [['cellar',{at:[451,254]},o=>o.W.shutters[0].free,'right'],['cellar',{at:[451,254]},o=>o.W.shutters[1].free,'left'],['depths',{at:[107,254]},o=>o.W.flow,'right'],['aqueduct',{at:[60,254],works:['flow']},o=>o.x>505,'right']]){
    let through=0;for(let n=0;n<10;n++){seed=n*7919+13;const o=rig(room,opt);mash(o,90,()=>won(o),n%2?dir:null);if(won(o))through++;}
    assert.ok(through<=1,`${room}: ${through} of 10`);
  }
});
test('the reservoir: the raft floats over the window only; the water has to be let down again before it',()=>{
  // up, onto the raft and nothing but the wind to the east, for as long as one likes
  const o=rig('depths',{at:[150,254]}),a=handOf(o),w=makeWind(a);w.step('right');w.until(()=>{a.tick({});return a.s<=152;},8);w.board(12);
  for(let i=0;i<20;i++)w.step('right');assert.ok(a.raft[0]<=352,`raft at ${a.raft[0]|0}`);
  // one who waits on the shelf's side with the raft under them as it begins to float does not come through either
  const p=rig('depths',{at:[150,254]}),b=handOf(p),v=makeWind(b);v.step('right');v.until(()=>{b.tick({});return b.s<=200;},8);v.board(9);for(let i=0;i<8;i++)v.step('right');assert.ok(b.raft[0]<=352,`raft at ${b.raft[0]|0}`);
});
test('the cellar\'s far pinwheel asks for the wind it gives back: falling and running is too slow',()=>{
  const o=rig('cellar',{at:[496,214]}),a=handOf(o),w=makeWind(a);w.run(470,3);
  w.until(()=>{a.tick({left:1,jump:a.x<452&&a.x>370});return a.feet<196&&a.x<430;},1.2);w.step('left',.1);assert.ok(a.vanes[0]>0);
  w.until(()=>{a.tick({right:1});return a.x>574;},4);w.step('right',.6);w.until(()=>{a.tick({right:1});return a.x>760;},1.5);assert.equal(a.free[0],false);
});
test('the raft is the only way over the channel: neither the dry bed nor the stream is crossed without it',()=>{
  for(const works of [[],['flow']]){const o=rig('aqueduct',{at:[150,254],works}),a=handOf(o);let best=0;
    for(let i=0;i<40;i++){o.hero.body.place(150,254);o.hero.vx=0;const jump=184+i%10,dash=8+i;let t=0;makeWind(a).until(()=>{const air=a.x>jump;if(air)t++;a.tick({right:1,jump:air&&t<22,dash:t===dash});best=Math.max(best,a.x);return t>120;},3);}
    assert.ok(best<496,`x ${best|0} with ${works}`);}
});
test('nor from the ledge, with the pinwheel and the wind it gives back (Gemini: nine px short)',()=>{
  let best=0;for(let j=210;j<=248;j+=3)for(let d=4;d<=26;d+=2)for(let e=0;e<=24;e+=3){
    const o=rig('aqueduct',{at:[190,214],works:['flow']});o.W.raft.x=200;let air=0,since=-1;
    while(o.t<2.2&&!o.swimming){if(o.x>j)air++;if(o.W.vanes[0].left>0&&since<0)since=0;if(since>=0)since++;o.tick({right:1,jump:air>0&&(air<22||since>0),dash:air===d||since>12+e&&since<15+e});if(o.feet<=236)best=Math.max(best,o.x);}
  }
  assert.ok(best<491,`x ${best|0}`);
});
test('the far pinwheel is not taken on the way back: turned round in the air before it, the keeper does not reach it',()=>{
  for(let j=426;j<=452;j+=2)for(let n=10;n<=40;n+=2){const o=rig('cellar',{at:[470,214]});let air=0;while(o.t<1.6&&!(air&&o.hero.grounded&&air>4)){if(o.x<j)air++;o.tick(air>n?{right:1,dash:air===n+1}:{left:1,jump:air>0&&air<22});}assert.equal(o.W.vanes[0].left,0,`from ${j} after ${n}`);}
});
test('with the water gone on nobody is held in the reservoir',()=>{
  const o=rig('depths',{at:[60,254],works:['flow']}),a=handOf(o),w=makeWind(a);
  assert.ok(w.run(370,4),'to the step');assert.ok(w.until(()=>{a.tick({right:1,jump:Math.floor(a.t*3)%2===0});return a.x>470;},6),'through the window');
  assert.ok(w.until(()=>{a.tick({left:1,jump:Math.floor(a.t*3)%2===0});return a.x<370;},6),'and back');
});
test('the blade only knocks at a pinwheel, and a gate that wants water does not answer a dry one',()=>{
  const W=createWorks('aqueduct',GARDEN.aqueduct,sanitizeSave({abilities:['dash']})),k={x:20,y:254,px:20,dir:1};
  assert.ok(knock(W,()=>true,1));assert.ok(!knock(W,()=>true,1),'once at a time');for(let i=0;i<60;i++)stepWorks(W,1/60,k);
  assert.equal(W.vanes[0].left,0);assert.equal(W.shutters[0].open,0);assert.ok(Math.abs(W.vanes[0].turn-Math.PI/3)<1e-6);
  const v=W.vanes[0],E=stepWorks(W,1/60,{x:v.x-5,y:v.y-9,px:v.x-20,dash:true,dir:1}).map(e=>e.type);assert.ok(E.includes('dry')&&!E.includes('open'));
});
test('records: the wings have the water behind them, junk is dropped, the dew is a heart',()=>{
  assert.deepEqual(defaultSave().works,[]);
  assert.ok(sanitizeSave({abilities:['dash','double']}).works.includes('flow'));
  assert.deepEqual(sanitizeSave({abilities:['dash'],works:['flow','x:9',7,'cellar:0','cellar:0']}).works.sort(),['cellar:0','flow']);
  assert.equal(heartsOf(sanitizeSave({abilities:['dash','dewheart']})),heartsOf(sanitizeSave({abilities:['dash']}))+1);
});
test('a record of v4.6 and before kept anywhere on the ground of the six rooms wakes on ground, in no wall and over no pit',()=>{
  const at=r=>createMoverWorld(createTilemap(parseGrid(makeGrid(r)),{walls:false})),before={...ROOMS,...PATHS};
  for(const id of ['archive','cellar','depths','aqueduct','belfry','canopy']){
    const was=at(before[id]),now=at(GARDEN[id]);
    for(let x=20;x<before[id].width-30;x+=8)for(let y=30;y<=254;y+=2){
      if(was.collideRect(x,y,10,18)||!was.collideRect(x,y+18,10,1)&&!before[id].platforms.some(p=>p.oneWay&&p.y===y+18&&x+10>p.x&&x<p.x+p.w))continue;
      const s=sanitizeSave({room:id,checkpoint:[x,y],abilities:id==='canopy'||id==='belfry'?['dash','double']:['dash'],visited:[id]}),[a,b]=s.checkpoint;
      assert.equal(s.room,id);assert.ok(!now.collideRect(a,b,10,18),`${id} ${x},${y} wakes in a wall`);
      const holes=GARDEN[id].doors.filter(d=>d.side==='down');let c=b;const ledge=()=>GARDEN[id].platforms.some(p=>p.oneWay&&p.y===c+18&&a+10>p.x&&a<p.x+p.w);while(c<300&&!now.collideRect(a,c+18,10,1)&&!ledge())c+=2;
      assert.ok(c<=256||holes.some(d=>a+10>d.at[0]&&a<d.at[1]),`${id} ${x},${y} wakes over a pit`);
    }
  }
});

// ---- v4.7, the wings and the bell (docs/decisions/0037)
const beat=(o,x,y)=>{o.wing=false;for(let i=0;i<12;i++){o.hero.body.place(x-5,y-19);o.hero.vx=o.hero.vy=0;o.tick({});}const n=o.log.length;o.tick({jump:1});o.tick({jump:1});return o.log.slice(n).map(e=>e[1]);};
test('a wingbeat over a bud opens it; beside it, below it or without wings it does not',()=>{
  const at=(dx,dy,ab=['dash','double'])=>{const o=rig('canopy',{at:[180,254],abilities:ab});return [beat(o,248+dx,232+dy),o.W.buds[0].on];};
  assert.ok(at(0,-20)[1]);assert.ok(at(14,-40)[1]);
  const beside=at(44,-10);assert.ok(!beside[1]&&beside[0].includes('bud-shy'),beside[0].join());
  assert.ok(!at(0,-90)[1],'far above');assert.ok(!at(0,-20,['dash'])[1],'no wings');
});
test('a vine has sap for one bud; the shutter once passed, for both, and for good',()=>{
  const o=rig('canopy',{at:[180,254],...WINGS});beat(o,688,212);assert.deepEqual(o.W.buds.map(b=>b.on),[false,false,true,false]);
  beat(o,616,172);assert.deepEqual(o.W.buds.map(b=>b.on),[false,false,false,true]);beat(o,248,212);assert.deepEqual(o.W.buds.map(b=>b.on),[true,false,false,true]);
  const p=rig('canopy',{at:[180,254],...WINGS,works:['canopy:0']});p.tick({});assert.ok(p.W.buds.every(b=>b.on)&&p.W.shutters[0].free);
});
test('the bell\'s tremor shuts what stands open, from above downward, until the bell is quieted',()=>{
  const o=rig('belfry',{at:[700,254],...WINGS});for(const [x,y] of [[664,232],[592,192],[712,112]])beat(o,x,y-20);
  o.hero.body.place(560,254);const n=o.log.length;while(o.t<8&&o.log.slice(n).filter(e=>e[1]==='bud-shut').length<2)o.tick({});
  const shut=o.log.slice(n).filter(e=>e[1]==='bud-shut');assert.deepEqual(shut.map(e=>e[2]),[3,1]);assert.ok(shut[0][0]<shut[1][0]);assert.deepEqual(o.W.buds.map(b=>b.on),[true,false,false,false]);   // (the first has a vine of its own)
  const q=rig('belfry',{at:[700,254],abilities:['dash','double','stomp'],broken:['echoheart:bell']});beat(q,592,172);q.hero.body.place(560,254);for(let i=0;i<900;i++)q.tick({});
  assert.ok(q.W.buds[1].on&&!q.log.some(e=>e[1]==='tremor'));
});
test('no way out of the well without a flower, and none to the loft without the last two (from the floor, from the wall)',()=>{
  const tries=(at,buds,goal,sec)=>{let through=0;for(let n=0;n<40;n++){seed=n*7919+13;const o=rig('belfry',{at,abilities:['dash','double','stomp'],broken:['echoheart:bell']});o.W.buds.forEach((b,i)=>{if(!buds.includes(i))b.x=-999;});mash(o,sec,()=>goal(o),n%2?'right':null);if(goal(o))through++;}return through;};
  assert.equal(tries([640,254],[],o=>o.x<536&&o.feet<=112,25),0);
  // (Gemini: from the wall's top one flew straight into the loft, over every flower; the hanging stone is for that)
  let best=999;for(let j=516;j<=534;j+=3)for(let w=6;w<=40;w+=2)for(const d of [-1,8,16,24,32,40,48,56,64]){
    const o=rig('belfry',{at:[517,94],...WINGS});o.W.buds.length=0;let air=0;while(o.t<2.4){if(o.x>j)air++;o.tick({right:1,jump:air>0&&air<w-1||air>=w&&air<w+18,dash:air===d});if(o.x>745&&o.hero.grounded)best=Math.min(best,o.feet);}
  }
  assert.ok(best>40,`feet ${best}`);
});
test('the greenhouse does not open to running back and forth, nor to one who has not opened the upper leaf beforehand',()=>{
  let through=0;for(let n=0;n<12;n++){seed=n*7919+13;const o=rig('canopy',{at:[180,254],...WINGS});mash(o,90,()=>o.W.shutters[0].free,n%2?'right':null);if(o.W.shutters[0].free)through++;}
  assert.equal(through,0);
  // the hands that know the way, robbed of the upper leaf each time it is left
  const o=rig('canopy',{at:[180,254],...WINGS}),h=handOf(o),tick=h.tick;h.tick=k=>{const b=o.W.buds[3];if(b.on&&Math.abs(o.x-b.x)>60){b.on=false;}return tick(k);};
  let ok=false;try{ok=makeWind(h).vine();}catch{}assert.ok(!ok&&!o.W.shutters[0].free);
});
test('records: the wings and the leaf have the greenhouse behind them as they had it, the resonance is a heart, the shard stays quiet',()=>{
  assert.ok(!sanitizeSave({abilities:['dash','double']}).works.includes('canopy:0'));
  assert.ok(sanitizeSave({abilities:['dash','double','glide']}).works.includes('canopy:0'));
  assert.ok(sanitizeSave({abilities:['dash','double'],seals:['leaf']}).works.includes('canopy:0'));
  assert.ok(!sanitizeSave({abilities:['dash'],works:['canopy:0']}).works.includes('canopy:0'),'not without the wings');
  assert.equal(heartsOf(sanitizeSave({abilities:['dash','double','bellheart']})),heartsOf(sanitizeSave({abilities:['dash','double']}))+1);
  assert.deepEqual(sanitizeSave({abilities:['dash','double','stomp'],broken:['bellpit:lone','bellpit:x']}).broken.filter(b=>b.startsWith('bellpit')),['bellpit:lone']);
});
test('a shutter still on its way down from the wind lets through, and it is for good; without the wind its front does not give way (Gemini)',()=>{
  const at=left=>{const o=rig('canopy',{at:[728,102],...WINGS}),v=o.W.vanes[0],s=o.W.shutters[0];o.W.buds[3].on=true;o.hero.body.place(728,102);if(left>0){v.left=left;s.open=1;s.byWind=true;}o.hero.vx=150;for(let i=0;i<50;i++)o.tick({right:1,dash:i===1});return [o.x>764&&o.feet<=121,s.free];};
  let edge=0;for(let l=.02;l<.4;l+=.02){const [past,free]=at(l);assert.equal(past,free,`left ${l}`);if(free)edge++;}
  assert.ok(edge>0);assert.deepEqual(at(0),[false,false]);
});
test('taken out of the world, the works leave nothing behind; made anew, they stand as they stood (v6.0)',()=>{
  for(const [id,opt] of [['canopy',{at:[180,254],...WINGS}],['depths',{at:[60,254]}],['belfry',{at:[640,254],...WINGS}],['deepdrain',{at:[60,254],abilities:['dash','double','stomp']}]]){
    const o=rig(id,opt),w=o.hero.body.world,bare=()=>[w.solids.length,w.waters.length],full=bare();
    unmountWorks(o.W,w);const empty=bare();
    // whatever was open, up or afloat when the keeper fell
    const W=createWorks(id,GARDEN[id],{works:[],abilities:[],broken:[],seals:['tide']});mountWorks(W,w);
    for(const b of W.buds)b.solid=w.addSolid(b.x,b.y,8,8,{oneWay:true});for(const s of W.stones)s.solid=w.addSolid(s.x,s.y,8,8,{oneWay:true});for(const s of W.shutters)s.solid=w.addSolid(s.x,s.y,s.w,s.h);
    unmountWorks(W,w);assert.deepEqual(bare(),empty,id);assert.ok(full[0]>=empty[0]&&empty[1]===0,id);
  }
});
test('where nothing is won for good a shutter gone through is not kept, and falls shut again (v6.0)',()=>{
  const past=again=>{
    const room={platforms:[],works:{again,vanes:[[60,200,1]],shutters:[{x:100,y:150,w:16,h:64,by:[0],back:1}]}},W=createWorks('proof',room,{works:again?['proof:0']:[]}),seen=[];
    if(again)assert.ok(W.shutters[0].free,'a record is a record: none is ever written for such a room');
    const fresh=createWorks('proof',room,{works:[]});fresh.vanes[0].left=1;
    const k={y:190,dash:false,start:false,dir:1};for(let x=60,px=60;x<170;px=x,x+=3){stepWorks(fresh,1/60,{...k,x,px});seen.push(...fresh.events.map(e=>e.type));}
    for(let i=0;i<90;i++)stepWorks(fresh,1/60,{...k,x:300,px:300});
    return [seen.includes('free'),fresh.shutters[0].free,fresh.shutters[0].open];
  };
  assert.deepEqual(past(false),[true,true,1]);assert.deepEqual(past(true),[false,false,0]);
});
test('the help for one who is late is the same however it is given (v6.0)',()=>{
  const W=createWorks('archive',GARDEN.archive,{works:[]}),was=W.vanes.map(v=>v.hold);easeWorks(W);assert.equal(W.slack,1.25);assert.deepEqual(W.vanes.map(v=>v.hold),was.map(h=>W.steady?h:h*1.25));
});
