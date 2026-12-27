// v5.10 (docs/decisions/0053): the grates that let the wind out, the pinwheel a breath turns, the bell of glass, and the nest
// once its seal is won. The rules alone; scripts/qa-high.js answers the rooms with real inputs.
import test from 'node:test';import assert from 'node:assert/strict';
import { HIGH, KEPT, ROOMS, WORKS, gemsIn, sanitizeSave, GEM_TOTAL, FALLEN, geometry, ROOM_HEIGHT } from '../world.js';
import { createWorks, stepWorks, shut, inJar, breakJar, inReach, VENT } from '../works.js';
import { BREATH } from '../foes.js';
import { ENCORE, createEncore, strikeEncore, stepEncore, windAt, TRIAL, GLIDE } from '../sky.js';
const day=(more={})=>sanitizeSave({mode:'day',...more}),still={x:-99,y:0,px:-99,dash:false,grounded:false,dir:1,riding:false,swimming:false,gust:0};
const run=(W,sec,k={})=>{const said=[];for(let i=0;i<Math.round(sec*60);i++)said.push(...stepWorks(W,1/60,{...still,...k}).map(e=>e.type));return said;};
test('a grate lets its wind out only while its pinwheel turns',()=>{
  const W=createWorks('glassroof',HIGH.glassroof,day()),v=W.vanes[0];assert.equal(W.air.length,0);
  stepWorks(W,1/60,{...still,x:v.x-5,y:v.y-9,px:v.x+4,dash:true,dir:-1});assert.ok(run(W,.2).includes('vent-open'));assert.deepEqual(W.air,[HIGH.glassroof.works.vents[0].wind]);
  assert.ok(run(W,v.hold+.2).includes('vent-shut'));assert.equal(W.air.length,0);assert.ok(W.vents[0].open<VENT.blows);
});
test('there is time to ride it: from the ground to its head, and half a second over',()=>{
  for(const id of ['glassroof','mistspan']){const w=HIGH[id].works,[,,top]=w.vents[0].wind,rise=(272-(HIGH[id].platforms.at(-1).y-8))/GLIDE.rise;assert.ok(w.vanes[0][2]>rise+.5+(id==='mistspan'?1:0),id);assert.ok(top<=80);}
});
test('the pinwheel in its niche: a breath turns it, the wind\'s step does not, and it lies on the other side of the flower from its grate',()=>{
  const W=createWorks('mistspan',HIGH.mistspan,day()),v=W.vanes[0],[g]=W.shutters,[n]=W.niches,f=HIGH.mistspan.enemies.find(e=>e.kind==='bellow'),[x0,x1]=W.vents[0].wind;
  assert.ok(n[0]<v.x-11&&n[0]+n[2]>v.x+11&&n[1]<v.y-11&&n[1]+n[3]>v.y+11);assert.ok(x1<f.x-60&&v.x>f.x+30&&v.x<f.x+BREATH.reach-40);assert.ok(Math.abs(v.y-(f.y-14))<BREATH.high);
  stepWorks(W,1/60,{...still,x:v.x-5,y:v.y-9,px:v.x-14,dash:true,dir:1});assert.equal(v.left,0);
  run(W,.5,{breath:()=>0});assert.equal(v.left,0);run(W,.1,{breath:()=>120});assert.ok(v.left>0&&v.dir===1);run(W,.4,{breath:()=>120});assert.ok(!shut(g)&&x0>0);
  assert.ok(WORKS.has('mistspan:0')&&!WORKS.has('mistspan:1'));
});
test('the cells are shut on every side but for their grille',()=>{
  for(const [id,from] of [['glassroof',[340,200]],['mistspan',[640,200]]]){
    const W=createWorks(id,HIGH[id],day()),[gx,gy]=Object.values(KEPT).find(([r])=>r===id)[1];
    const reach=()=>{const solid=[...geometry(HIGH[id]).filter(p=>!p.oneWay),...W.shutters.filter(shut)],free=(x,y)=>x>=0&&x+10<=HIGH[id].width&&y>=0&&y+18<=ROOM_HEIGHT&&!solid.some(b=>x<b.x+b.w&&x+10>b.x&&y<b.y+b.h&&y+18>b.y),seen=new Set(),q=[from];
      while(q.length){const [x,y]=q.pop(),k=x+','+y;if(seen.has(k)||!free(x,y))continue;seen.add(k);if(Math.abs(x+5-gx)<14&&Math.abs(y+7-gy)<21)return true;q.push([x+4,y],[x-4,y],[x,y+4],[x,y-4]);}return false;};
    assert.equal(reach(),false,id);W.shutters[0].open=1;assert.equal(reach(),true,id);
  }
});
test('the bell of glass: what is under it is out of reach until it is broken, once and for good',()=>{
  const W=createWorks('seedloft',HIGH.seedloft,day()),g=KEPT['archive:5'][1];assert.ok(inJar(W,...g)&&!inReach(W,g));
  assert.equal(breakJar(W),true);assert.equal(breakJar(W),false);assert.ok(!inJar(W,...g)&&inReach(W,g));
  assert.ok(createWorks('seedloft',HIGH.seedloft,day({abilities:['double'],works:['seedloft:jar']})).jar.broken);
  assert.deepEqual(day({works:['seedloft:jar','windnest:encore']}).works,[],'nobody was up there without the wings');
  const j=HIGH.seedloft.works.jar,l=HIGH.seedloft.platforms.find(p=>p.oneWay&&p.y===j.y+j.h&&j.x>=p.x&&j.x<p.x+p.w);assert.ok(l&&l.x+l.w-(j.x+j.w)<10,'no standing behind it');
});
test('the nest after its seal: a chime out of the air calls its wind, coming down ends it',()=>{
  const n=HIGH.windnest,E=createEncore(n.columns);assert.equal(strikeEncore(E,0,true),false);assert.equal(E.winds.length,0);
  assert.equal(strikeEncore(E,0,false),true);const [x]=n.windchimes[0];assert.ok(windAt(E.winds,x,150));
  // from the head of each wind the chimes of the next height are within a stroke
  for(const [a,b] of [[0,2],[3,1],[1,4],[2,4]])assert.ok(ENCORE.tops[a]-9-n.windchimes[b][1]<TRIAL.reachY,a+' to '+b);
  stepEncore(E,ENCORE.hold/2,false);assert.equal(E.winds.length,1);stepEncore(E,ENCORE.hold,false);assert.equal(E.winds.length,0);
  strikeEncore(E,1,false);stepEncore(E,1/60,true);assert.equal(E.winds.length,0);
});
test('the shards are still twenty-four, each somewhere by day and by night, and no record is lost',()=>{
  for(const mode of ['day','night']){const s=day({mode}),all=[...Object.keys(ROOMS),...Object.keys(HIGH),'cellar','culvert','bellroot'].flatMap(id=>gemsIn(s,id).map(g=>g.id));assert.equal(new Set(all).size,GEM_TOTAL,mode);assert.equal(all.length,GEM_TOTAL,mode);}
  assert.ok(Object.values(FALLEN).every(([r])=>!HIGH[r]));for(const g of ['canopy:6','belfry:5','archive:5','canopy:4'])assert.ok(day({gems:[g]}).gems.includes(g));
});
