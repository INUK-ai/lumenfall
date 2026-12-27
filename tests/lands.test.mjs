import test from 'node:test';import assert from 'node:assert/strict';
import { FAR, FAR_COURTS, GIFTS, WORKS, ROOM_HEIGHT, inNook, sanitizeSave, GEM_TOTAL, EMBER, geometry } from '../world.js';
import { createWorks, stepWorks, ring, shut, plateAt, drawnTo, bloom } from '../works.js';
const far=(more={})=>sanitizeSave({mode:'far',visited:['atrium',...FAR_COURTS],...more},'far');
const still={x:-99,y:0,px:-99,dash:false,grounded:false,dir:1,riding:false,swimming:false,gust:0};
const run=(W,sec,k={})=>{const said=[];for(let i=0;i<Math.round(sec*60);i++)said.push(...stepWorks(W,1/60,{...still,...k}).map(e=>e.type));return said;};
/** Every 4 units a body 10 x 18 can be at, from (x, y), through the air and past no wall. */
function reach(id,W,from){
  const solid=[...geometry(FAR[id]).filter(p=>!p.oneWay),...W.shutters.filter(shut)],free=(x,y)=>x>=0&&x+10<=FAR[id].width&&y>=0&&y+18<=ROOM_HEIGHT&&!solid.some(b=>x<b.x+b.w&&x+10>b.x&&y<b.y+b.h&&y+18>b.y);
  const seen=new Set(),q=[from];while(q.length){const [x,y]=q.pop(),k=x+','+y;if(seen.has(k)||!free(x,y))continue;seen.add(k);q.push([x+4,y],[x-4,y],[x,y+4],[x,y-4]);}
  return (gx,gy)=>[...seen].some(k=>{const [x,y]=k.split(',').map(Number);return Math.hypot(x+5-gx,y+18-gy)<20;});
}
test('each far garden has one thing of its keeper beside the way, and it adds no shard',()=>{
  assert.deepEqual(Object.keys(GIFTS),FAR_COURTS);for(const id of FAR_COURTS){assert.ok(FAR[id].gift&&FAR[id].works,id);assert.equal(FAR[id].gems.length,0);}assert.equal(GEM_TOTAL,24);
});
test('the nooks are shut on every side: only their own shutter lets anybody in',()=>{
  for(const id of ['salt','snow']){
    const g=FAR[id].gift,W=createWorks(id,FAR[id],far()),from=id==='salt'?[904,240]:[668,240];
    assert.equal(reach(id,W,from)(g.x,g.y),false,id+' shut');W.shutters[0].open=1;assert.equal(reach(id,W,from)(g.x,g.y),true,id+' open');
    assert.ok(inNook(FAR[id],g.x,g.y)&&!inNook(FAR[id],g.x,272),id+': no shelter for who walks under it');
  }
});
test('salt: only the gust turns the pinwheel; the wind of a keeper does not',()=>{
  const W=createWorks('salt',FAR.salt,far()),v=W.vanes[0];
  run(W,.3,{x:v.x-5,y:v.y-9,px:v.x-20,dash:true});assert.equal(v.left,0);assert.ok(shut(W.shutters[0]));
  run(W,EMBER.gustBlow,{gust:1});assert.ok(!shut(W.shutters[0]));run(W,1.2);assert.ok(shut(W.shutters[0]),'it falls when the air is still');
});
test('snow: the warmth of the stone lifts the step and the shutter, long enough to climb, and both come down again',()=>{
  const W=createWorks('snow',FAR.snow,far()),p=W.plates[0],s=FAR.snow.stones[p.warm];assert.deepEqual([p.x,p.y],s);
  assert.equal(plateAt(W,s[0],s[1]),0);assert.equal(ring(W,s[0],s[1]),'ring');run(W,1.1);
  assert.ok(W.stones[0].open===1&&!shut(W.shutters[0]));run(W,1.6);assert.ok(!shut(W.shutters[0]));run(W,2.5);assert.ok(shut(W.shutters[0])&&W.stones[0].open===0);
});
test('mint: a moth that comes near leaves the fire for the flower, and it stays open',()=>{
  const W=createWorks('mint',FAR.mint,far()),f=W.flower;assert.ok(!drawnTo(W,FAR.mint.lure[0],FAR.mint.lure[1]));assert.ok(drawnTo(W,f.x+30,f.y-24)&&!drawnTo(W,f.x+80,f.y-24)&&!drawnTo(W,f.x,112));
  // no lantern keeps the moths off it
  for(const [x,y] of FAR.mint.lamps)assert.ok(Math.hypot(x-f.x,y-(f.y-30))>92+30,'a lantern at '+x);
  assert.equal(bloom(W),true);assert.equal(bloom(W),false);run(W,1);assert.equal(f.open,1);
  assert.equal(createWorks('mint',FAR.mint,far({works:['mint:bloom']})).flower.open,1);
});
test('the record keeps what was found, only in the morning and only what there is',()=>{
  for(const k of ['salt:0','snow:0','mint:bloom'])assert.ok(WORKS.has(k),k);
  assert.deepEqual(far({gifts:['salt','salt','moon',3]}).gifts,['salt']);assert.deepEqual(far().gifts,[]);assert.deepEqual(far({gifts:'x'}).gifts,[]);
  assert.ok(far({works:['salt:0']}).works.includes('salt:0'));assert.ok(!sanitizeSave({mode:'day',abilities:['dash'],works:['salt:0']},'day').works.includes('salt:0'));
});
