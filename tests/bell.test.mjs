import test from 'node:test';
import assert from 'node:assert/strict';
import { BELL, STAGES, EASE, createBell, stepBell, stompOn, stompBeside, hurting, lyingAt, FLOOR_Y } from '../bell.js';
import { GARDEN, sanitizeSave, sealFree, BREAKABLE } from '../world.js';
import { RUNTIME } from '../scripts/build.mjs';

const DT=1/60,far={x:760,y:FLOOR_Y,facing:-1,cut:-1,dodge:true,safe:true};
/** Run it with a keeper nothing touches; each(d, events) every tick. */
function run(d,seconds,each=()=>{},k=far){for(let i=0;i<seconds*60;i++)each(d,stepBell(d,DT,typeof k==='function'?k(d):k));return d;}
const skip=(d,stage)=>{Object.assign(d,{stage,plan:[],held:false,mode:'rest',timer:.1});return d;};

test('no move comes three times running, and the opener at the latest every third time, whatever the seed',()=>{
  for(let seed=1;seed<=400;seed++)for(let stage=0;stage<3;stage++){
    const d=skip(createBell({seed}),stage),seen=[];
    run(d,70,(d,ev)=>{for(const e of ev)if(e.type==='tell')seen.push(e.move);});
    assert.ok(seen.length>=6,`${seed}/${stage}: ${seen}`);
    for(let i=2;i<seen.length;i++)assert.ok(!(seen[i]===seen[i-1]&&seen[i]===seen[i-2]),`${seed}/${stage}: ${seen}`);
    const o=STAGES[stage].opens;let since=0;for(const m of seen){since=m===o?0:since+1;assert.ok(since<=(stage===0?3:2),`${seed}/${stage}: ${seen}`);}   // (a shard that still rings holds the next fall back by one)
  }
});
test('nothing begins to threaten while something else is still on its way: a ring and the roots never ask for both at once',()=>{
  for(let seed=1;seed<=60;seed++)for(let stage=0;stage<3;stage++){
    const d=skip(createBell({seed}),stage);
    run(d,60,(d,ev)=>{
      if(ev.some(e=>e.type==='tell'))assert.ok(!d.rings.length&&!d.root&&!d.orbs.length,`${seed}/${stage}`);
      assert.ok(!(d.root&&d.rings.length));
    });
  }
});
test('it hurts only while a move runs: not in a warning, not while it lies open, turns, rises or is quiet; stuck, only the ring the wall gives back',()=>{
  for(let seed=1;seed<=40;seed++)for(let stage=0;stage<3;stage++)run(skip(createBell({seed}),stage),40,d=>{if(['open','close','shift','turn','rise','won','intro','struck'].includes(d.mode))assert.equal(hurting(d).length,0,d.mode);if(d.mode==='stuck'&&d.echo>0)assert.equal(hurting(d).length,0,'before the wall answers');if(d.mode==='stuck')assert.ok(hurting(d).length<=1);if(d.mode==='tell')assert.equal(hurting(d).length,0,d.move);});
});
test('each move is met by the one answer it asks for (the bodies as main.js moves them)',()=>{
  // y of the feet t seconds into a plain jump (300 px/s, 950 px/s²), or a double (the second, 315 px/s, at its top)
  const jump=t=>t<0?272:Math.min(272,272-(300*t-475*t*t)),double=t=>{const a=300/950;return t<a?jump(t):Math.min(272,272-(47.37+315*(t-a)-475*(t-a)**2));};
  const meet=(stage,move,k)=>{const d=skip(createBell({seed:3}),stage);d.plan=[move];let hits=0,t0=null,over=false;run(d,6,(d,ev)=>{for(const e of ev){if(e.type==='tell'){if(t0===null)t0=d.t;else over=true;}if(e.type==='hit'&&!over)hits++;}},d=>k(d,t0===null?-1:d.t-t0));return hits;};
  const at=(x,y=272,o={})=>({x,y,facing:x<620?1:-1,cut:-1,dodge:false,safe:false,...o});
  for(const x of [420,500,740,820]){
    const reach=.7+(Math.abs(x-620)-6)/150;
    assert.ok(meet(0,'ring',()=>at(x))>0,'standing in a ring');assert.equal(meet(0,'ring',(d,t)=>at(x,jump(t-reach+.28))),0,`a plain jump over the ring at ${x}`);
    assert.equal(meet(2,'ring2',(d,t)=>at(x,Math.min(jump(t-reach+.28),jump(t-reach-.9+.28)))),0,`two plain jumps over two rings at ${x}`);
    assert.equal(meet(1,'root',()=>at(x)),0,'the roots pass over one who stands');assert.ok(meet(1,'root',(d,t)=>at(x,250))>0,'and strike one in the air');
    assert.ok(meet(0,'shards',()=>at(x))>0,'under the shard');assert.equal(meet(0,'shards',(d,t)=>at(t<0?x:x+(x<800?30:-30))),0,'a step aside');
    assert.ok(meet(2,'roll',()=>at(x))>0,'in the way of the charge');
    const come=.7+(Math.abs(x-620)+12)/190;const end=x<620?432:808,back=.7+188/190+BELL.roll.echo+Math.max(0,Math.abs(x-end)-11)/150;   // (v5.7) and the ring that comes back from the wall
    assert.equal(meet(2,'roll',(d,t)=>at(x,Math.min(double(t-come+.55),jump(t-back+.24)))),0,`the wings over the charge at ${x}, and a jump over what the wall gives back`);
    if(Math.abs(x-end)>20)assert.ok(meet(2,'roll',(d,t)=>at(x,double(t-come+.55)))>0,`who stands still after the charge is met by its ring at ${x}`);
  }
});
test('the way through: a shard, a cry struck home and a turned bell each open it, and a stomp from over it counts, not one from beside or below',()=>{
  const d=createBell({seed:5}),ev=[];const go=(f,max=20)=>{for(let i=0;i<max*60;i++){if(f())return true;ev.push(...stepBell(d,DT,far).map(e=>e.type));}return false;};
  const down=()=>{const [x,top]=lyingAt(d);assert.equal(stompOn(d,x+BELL.reach+2,top-30,top+4),'');assert.equal(stompOn(d,x,top+BELL.grace+1,272),'');return stompOn(d,x,top-20,top+3);};
  assert.ok(go(()=>d.shards.some(s=>s.lit)));run(d,12);assert.ok(d.shards.some(s=>s.lit),'the first one rings until it is answered');
  assert.equal(stompBeside(d,d.shards[0].x+BELL.shards.reach+1),'');assert.equal(stompBeside(d,d.shards.find(s=>s.lit).x+9),'shard');
  assert.ok(go(()=>d.mode==='open',1));assert.equal(hurting(d).length,0);assert.equal(down(),'still');assert.ok(d.half&&d.stage===0);assert.equal(stompOn(d,620,200,230),'slide');
  assert.ok(go(()=>d.shards.some(s=>s.lit)));stompBeside(d,d.shards.find(s=>s.lit).x);assert.ok(go(()=>d.mode==='open',1));down();assert.ok(d.stage===1&&!d.half);
  for(const half of [true,false]){
    assert.ok(go(()=>d.orbs.length&&d.orbs[0].y>240&&Math.abs(d.orbs[0].x-far.x)<30));
    stepBell(d,DT,{...far,facing:Math.sign(d.orbs[0].x-far.x)||1,cut:half?7:8});assert.ok(d.orbs[0].back);assert.ok(go(()=>d.mode==='open',1));down();assert.equal(d.half,half);
  }
  assert.equal(d.stage,2);assert.ok(go(()=>d.mode==='stuck'));assert.equal(stompBeside(d,d.x-d.dir*(BELL.roll.near+1)),'');assert.equal(stompBeside(d,d.x-d.dir*60),'turn');
  assert.ok(go(()=>d.mode==='high',5));assert.equal(d.x,BELL.home);assert.equal(stompOn(d,620,225,272),'','a plain jump is under it');assert.equal(stompOn(d,620,176,200),'won');
  run(d,3);assert.equal(d.y,FLOOR_Y);for(const t of ['shard','open','dim','stage','struck','wall','turn','high','slide','won'])assert.ok(ev.includes(t)||t==='slide'||t==='won',t);
});
test('lost twice in a stage it gives more time, there alone; a stage that was done is not asked again',()=>{
  const a=createBell({stage:1,lost:[0,EASE.after,0]}),b=createBell({stage:1,lost:[2,1,0]});assert.ok(a.ease&&!b.ease&&a.stage===1);
  const wait=d=>{let t=0,t0=null;run(d,6,(d,ev)=>{if(ev.some(e=>e.type==='tell'))t0??=d.t;if(ev.some(e=>e.type==='toss')&&!t)t=d.t-t0;});return t;};
  assert.ok(Math.abs(wait(a)/wait(b)-EASE.tell)<.05);
});
test('its ground: flat, in one narrow window, clear of the resting light and of where the reservoir lets one in; its files go out with the game',()=>{
  const r=GARDEN.echoheart,[a,b]=BELL.arena;
  assert.equal(r.bell[0],BELL.home);assert.ok(b-a<=432);assert.equal((a+b)/2,BELL.home);
  assert.ok(!r.platforms.some(p=>p.kind!=='ground'&&p.x+p.w>a-8&&p.x<b+8));
  assert.ok(r.checkpoint[0]-b>38,'no resting through the roots');assert.ok(r.doors.find(d=>d.side==='up').land[0]+10<a);assert.ok(r.seal.x>a&&r.seal.x<b);
  for(const f of ['bell.js','bell-art.js'])assert.ok(RUNTIME.includes(f),f);
});
test('the saves it meets: three shards of v3.7 at rest, or the seal, leave the way free; fewer count for nothing; at night it is quiet already',()=>{
  const S=(broken,seals=[],mode='day')=>sanitizeSave({abilities:['stomp'],broken,seals},mode),free=s=>sealFree(GARDEN.echoheart,'echoheart',s),C=['echoheart:c0','echoheart:c1','echoheart:c2'];
  assert.ok(BREAKABLE.has('echoheart:bell')&&!BREAKABLE.has(C[0]));
  assert.ok(!free(S([]))&&!free(S(C.slice(0,2)))&&free(S(C))&&free(S(['echoheart:bell']))&&free(S([],['tide'])));
  assert.deepEqual(S(C).broken,['echoheart:bell']);assert.deepEqual(S(C.slice(1)).broken,[]);assert.ok(S([],[],'night').broken.includes('echoheart:bell'));
  assert.ok(free(sanitizeSave({seals:['tide']})),'a seal won before there was a stomp');
});
test('running to the curtain is no way out of the charge, and a jump there is',()=>{
  for(const x of [413,827]){
    const run=jump=>{const d=createBell({stage:2});d.plan=[];Object.assign(d,{mode:'tell',move:'roll',timer:.1,dir:x<620?-1:1,from:620});let hits=0,safe=0,left=Infinity;
      for(let i=0;i<240&&d.mode!=='stuck';i++){left=Math.abs(d.x-x);safe-=1/60;const up=jump&&left<60&&d.mode==='act';for(const e of stepBell(d,1/60,{x,y:up?200:272,facing:1,cut:-1,dodge:0,safe:safe>0}))if(e.type==='hit'){hits++;safe=1.5;}}
      return hits;};
    assert.equal(run(false),1,`stood at ${x}`);assert.equal(run(true),0,`over it at ${x}`);
  }
});
test('a save of v3.7 that rests where the bell now stands wakes beside its ground, and stays put once the way is free',()=>{
  const S=(x,broken,seals=[])=>sanitizeSave({room:'echoheart',checkpoint:[x,254],abilities:['dash','double','stomp'],broken,seals},'day').checkpoint;
  assert.deepEqual(S(435,['depths:0','echoheart:c0']),[355,254]);assert.deepEqual(S(700,[]),[883,254]);assert.deepEqual(S(883,[]),[883,254]);assert.deepEqual(S(355,[]),[355,254]);
  assert.deepEqual(S(435,['echoheart:c0','echoheart:c1','echoheart:c2']),[435,254]);assert.deepEqual(S(700,[],['tide']),[700,254]);
});
test('v5.7: who is already coming down beside the stuck bell is not struck by the ring the wall gives back; who stands there is',()=>{
  const at=(diving)=>{const d=createBell({stage:2});d.mode='stuck';d.timer=2;d.echo=.02;let hit=false;for(let k=0;k<20;k++)for(const e of stepBell(d,1/60,{x:d.x-d.dir*40,y:FLOOR_Y,facing:1,cut:-1,dodge:false,diving,safe:false}))if(e.type==='hit')hit=true;return hit;};
  assert.ok(at(false)&&!at(true));
});
