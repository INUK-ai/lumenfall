// v5.8, docs/decisions/0051: the three rooms that had no question of their own
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './keeper.mjs';
import { GARDEN, KEPT, FALLEN, GEM_TOTAL, WORKS, gemsIn, defaultSave, sanitizeSave, fallNight } from '../world.js';
import { ring, flooded, inReach, asking, createWorks } from '../works.js';
import { createFoe, stepFoe } from '../foes.js';
const HAS=['dash','double','stomp'],touch=(o,g)=>Math.abs(o.x-g[0])<14&&Math.abs(o.hero.body.y+7-g[1])<21;
const at=id=>KEPT[id][1];
/** Keepers who press everything, from a few places of a room. @returns how many had the shard, and whether each had the answer */
function mash(id,gem,froms,abilities,answered,n=12,s=70){
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;let had=0,unanswered=0;
  for(let r=0;r<n;r++){
    const from=froms[r%froms.length],o=rig(id,{abilities,works:['archive:0','flow'],at:from});let K={},rang=false;
    for(let k=0;k<s*60;k++){
      if(k%7===0)K={left:rnd()<.47,right:rnd()<.5,jump:rnd()<.5,dash:rnd()<.25,stomp:rnd()<.08};
      o.tick(K);if(o.rung)rang=true;
      if(o.feet>283&&id==='culvert'&&!flooded(o.W,o.x)&&o.x<580){o.hero.body.place(from[0],from[1]);o.hero.vx=o.hero.vy=0;continue;}   // (the thorns set one back)
      if(touch(o,gem)&&inReach(o.W,gem)){had++;if(!answered(o,rang))unanswered++;break;}
    }
  }
  return {had,unanswered};
}
test('the shards are still twenty-four, each in one place at every hour, under the names every record has',()=>{
  assert.equal(GEM_TOTAL,24);
  for(const mode of ['day','night','far']){
    const s=defaultSave(mode),all=Object.keys(GARDEN).flatMap(id=>gemsIn(s,id).map(g=>g.id));
    assert.equal(all.length,24,mode);assert.equal(new Set(all).size,24,mode);
  }
  // the night keeps its own places: what it costs to light a lantern is as it was
  for(const id of Object.keys(KEPT))if(!FALLEN[id]){const [room,i]=id.split(':');assert.deepEqual(gemsIn(defaultSave('night'),room).find(g=>g.id===id).at,GARDEN[room].gems[i]);}
  const old=sanitizeSave({...defaultSave('day'),abilities:['dash'],gems:['garden:1','canopy:0','belfry:1'],works:['archive:0','culvert:flood','garden:0','nonsense']});
  assert.deepEqual(old.gems,['garden:1','canopy:0','belfry:1']);assert.ok(old.works.includes('culvert:flood')&&old.works.includes('garden:0')&&!old.works.includes('nonsense'));
  assert.ok(WORKS.has('culvert:flood'));assert.ok(fallNight(old).works.includes('culvert:flood'),'the water stays when the night falls');
});
test('garden: the wind over the hole, and there in time with a plain jump and the step; once through it is open for good',()=>{
  const o=rig('garden',{abilities:['dash'],works:['archive:0'],at:[400,254]});let got=0;
  for(let k=0;k<420&&!got;k++){
    const x=o.x,f=o.feet,K={right:true,jump:x>420&&x<436&&f===272||x<480&&!o.hero.grounded||f===272&&x>606&&x<640||f===232&&x>690||!o.hero.grounded&&o.hero.vy<0&&x>600,dash:!o.hero.grounded&&x<500&&f<246&&f>232||x>446&&x<450};
    o.tick(K);if(touch(o,at('garden:1')))got=k/60;
  }
  assert.ok(got&&got<3.4,'got '+got);assert.ok(o.W.vanes[0].left>.8,'time to spare: '+o.W.vanes[0].left);assert.ok(o.W.shutters[0].free);
  const m=mash('garden',at('garden:1'),[[560,254],[790,182],[900,254]],HAS,o=>o.W.shutters[0].free);assert.equal(m.unanswered,0,JSON.stringify(m));
});
test('culvert: over the bed with the wind, and the wheel there gives the thorns their water, for good; one swims to the shard and out on the bank one came from',()=>{
  const o=rig('culvert',{abilities:['dash'],works:['archive:0','flow'],at:[420,254]});assert.ok(!flooded(o.W,292));let got=0,out=0,over=0;
  for(let k=0,j=0;k<1500&&!out;k++){
    const f=o.W.water.to===276;if(o.x<200&&o.feet===272)over=1;
    o.tick(!over?{left:true,jump:o.x<384||j>0,dash:!o.hero.grounded&&++j===22}:!f?{left:o.x>110,right:o.x<90,dash:o.x<180&&o.hero.grounded&&k%50===0}:{right:o.W.water.s<=277&&(got||o.x<290),jump:!!got&&o.x>340&&k%20<10});
    if(!got&&touch(o,at('canopy:0'))&&inReach(o.W,at('canopy:0')))got=k/60;if(got&&o.x>372&&o.feet===272)out=k/60;}
  assert.ok(got&&out,`got ${got} out ${out}`);assert.ok(o.log.some(l=>l[1]==='free'&&l[2]==='culvert:flood'));
  // only that bed is under water: every other hole of the room is what it was
  assert.ok(flooded(o.W,292)&&!flooded(o.W,1356)&&!flooded(o.W,600)&&!flooded(o.W,1200));
  const W=createWorks('culvert',GARDEN.culvert,sanitizeSave({abilities:['dash'],works:['archive:0','culvert:flood']}));assert.equal(W.water.s,276);assert.ok(flooded(W,292));
  const m=mash('culvert',at('canopy:0'),[[420,254],[470,214]],HAS,o=>flooded(o.W,292));assert.equal(m.unanswered,0,JSON.stringify(m));
});
test('bellroot: what comes down on the bronze lifts the stone, and from the stone it is a plain jump; there is no other way up',()=>{
  const def=GARDEN.bellroot.enemies.find(e=>e.kind==='hang'),p=GARDEN.bellroot.works.plates[0];assert.ok(def.x===p.x&&def.y===p.y,'it hangs over the plate');
  for(const from of [120,104,96]){
    const o=rig('bellroot',{abilities:['dash'],works:['archive:0'],at:[from-5,254]});for(let i=0;i<10;i++)o.tick({});assert.equal(ring(o.W,def.x,def.y),'ring');let got=0,go=false;
    for(let k=0;k<200&&!got;k++){if(o.feet===184&&o.W.stones[0].open===1)go=true;o.tick(go?{left:true,jump:o.x<103}:o.x>108?{left:true}:o.x<98?{right:true}:{});if(touch(o,at('belfry:1')))got=k/60;}
    assert.ok(got,'stood aside at '+from);
  }
  const m=mash('bellroot',at('belfry:1'),[[60,254],[200,54],[300,134]],HAS,(o,rang)=>rang);assert.equal(m.unanswered,0,JSON.stringify(m));
});

/** Off a place to one side, the wind after d ticks in the air, the wings j ticks after it: every such way there is. */
function sweep(id,gem,starts,abilities=HAS){
  const got=[];
  for(const [x,y,dir] of starts)for(let d=1;d<44;d+=2)for(let j=0;j<30;j+=2)for(const first of [0,1]){
    const o=rig(id,{abilities,works:['archive:0','flow'],at:[x,y]});let air=0,dashed=-1;for(let i=0;i<4;i++)o.tick({});
    for(let k=0;k<110;k++){
      if(!o.hero.grounded)air++;const K={[dir>0?'right':'left']:true};if(first&&k<8)K.jump=true;if(dashed<0&&air===d){K.dash=true;dashed=k;}if(dashed>=0&&k>dashed+j&&k<dashed+j+15)K.jump=true;
      o.tick(K);if(id==='culvert'&&o.feet>283)break;if(touch(o,gem)&&inReach(o.W,gem)){got.push([x,d,j,first].join());break;}
    }
  }
  return got;
}
test('no way round: under the wall of the root hollow by wind and wings, low over the dry thorns, up through the floor of the nook (the map bot, Gemini)',()=>{
  assert.deepEqual(sweep('bellroot',at('belfry:1'),[[268,134,-1],[308,174,-1],[228,94,-1],[348,214,-1],[204,54,-1]]),[]);
  assert.deepEqual(sweep('culvert',at('canopy:0'),[[198,254,1],[376,254,-1],[380,214,-1]]),[]);
  assert.deepEqual(sweep('garden',at('garden:1'),[[780,182,1],[700,214,1],[560,254,1],[940,254,-1]]),[]);
});
test('the wheel stands far enough from the thorns that the wind that turns it does not carry into them',()=>{
  const o=rig('culvert',{abilities:['dash'],works:['archive:0','flow'],at:[90,254]});let far=0;for(let k=0;k<40;k++){o.tick({right:k<14,dash:k===2});far=Math.max(far,o.x);}
  assert.ok(o.log.some(l=>l[1]==='fill'));assert.ok(far<212,'at '+far);
  // (the map bot: from right beside it the wind does carry on to the bed, and the water is there first)
  for(let x=58;x<=150;x+=4)for(const n of [14,50]){const o=rig('culvert',{abilities:['dash'],works:['archive:0','flow'],at:[x-5,254]});for(let k=0;k<90;k++){o.tick({right:k<n,dash:k===2});assert.ok(!(o.W.water.to===276&&o.feet>=283&&!flooded(o.W,o.x)),`from ${x}, ${n} ticks: in the thorns at ${o.x|0}`);}}
});
test('while a pinwheel turns, what was about to go for somebody lets it be, and does not begin again',()=>{
  const r=GARDEN.garden,i=r.enemies.findIndex(e=>e.x===570),e=createFoe(r.enemies[i],i,r);let said='';
  for(let k=0;k<300&&said!=='windup';k++)said=stepFoe(e,1/60,{x:e.x+30,y:263,vx:0,stands:true},k/60);assert.equal(said,'windup');
  for(let k=0;k<240;k++){assert.equal(stepFoe(e,1/60,{x:e.x+30,y:263,vx:0,stands:true,busy:true,hidden:true},k/60),'');assert.equal(e.state,'walk');}
});
test('a pinwheel stills the room only while its way is still to be won (the design bot)',()=>{
  for(const id of ['garden','cellar']){
    const W=createWorks(id,GARDEN[id],sanitizeSave({})),of=W.shutters[0].by[0];assert.equal(asking(W),false);
    W.vanes[of].left=1;assert.equal(asking(W),true);for(const s of W.shutters)if(s.by.includes(of))s.free=true;assert.equal(asking(W),false);
  }
});
/** Every plain way from some places: a jump after n steps, held h, the wind's step d ticks after it. @returns how many end where they should not (or should) */
function hops(id,abilities,starts,goal){
  let n0=0;for(const [x,y,dir] of starts)for(let n=0;n<48;n+=3)for(const h of [6,14,24])for(const d of abilities.length?[-1,2,6,10,14,18,22,26,30,34]:[-1]){
    const o=rig(id,{abilities,at:[x-5,y-18]});for(let k=0;k<120;k++){const t=k-n,K={[dir>0?'right':'left']:true};if(t>=0&&t<h)K.jump=true;if(d>=0&&t===d)K.dash=true;o.tick(K);if(o.feet>283)break;if(o.hero.grounded&&goal(o)){n0++;break;}}
  }
  return n0;
}
test('v6.3 archive: legs climb by the shelves of the east only, and the far one is come by with the wind',()=>{
  const far=o=>o.feet===168&&o.x>684,long=o=>o.feet===208&&o.x<492&&o.x>420,from=[[590,232,1],[640,232,1],[508,200,1],[540,200,1],[430,208,1],[600,272,1],[660,272,1],[780,272,-1]];
  assert.equal(hops('archive',[],from,far),0);assert.ok(hops('archive',['dash'],from,far)>20);
  assert.equal(hops('archive',[],[[380,272,1],[430,272,1],[500,272,-1],[560,272,-1]],long),0);assert.ok(hops('archive',[],[[508,200,-1],[530,200,-1]],long)>10);
});
test('v6.3 culvert: the bed of the west is over the reach of legs, from the floor and from the ledge, and the wind goes over it both ways',()=>{
  const east=[[380,272,-1],[430,272,-1],[380,232,-1],[430,232,-1]],west=o=>o.x<214&&o.feet===272;
  assert.equal(hops('culvert',[],east,west),0);assert.ok(hops('culvert',['dash'],east,west)>50);assert.ok(hops('culvert',['dash'],[[150,272,1],[190,272,1]],o=>o.x>370&&o.feet===272)>50);
});
