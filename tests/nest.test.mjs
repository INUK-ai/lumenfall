// v6.8, the mother of the cold nests (docs/decisions/0069): her rules by themselves. Whole fights with a keeper in the room: scripts/qa-dark.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NEST, createMother, wakeMother, stepMother, motherHurts, motherCut, closed } from '../nest.js';
import { createLamp, createDark, stepDark, stepLamp, pressLamp, sees } from '../dark.js';
import { GARDEN, FLOOR, geometry } from '../world.js';
const ROOM=GARDEN.coldnest,dt=1/60,rects=geometry(ROOM).filter(p=>!p.oneWay&&!p.see).map(p=>[p.x,p.y,p.w,p.h]),tops=geometry(ROOM).map(p=>[p.x,p.y,p.w,0]);
function fight(seed,think,s=60){
  const L=Object.assign(createLamp(),{tether:2000}),D=createDark(ROOM.works.dark,L),M=createMother(ROOM.nest,seed),k={x:600,feet:FLOOR},log=[];let hurt=0,safe=0;wakeMother(M);
  for(let i=0;i<s*60&&!M.over;i++){
    const press=think({M,L,k,t:i*dt,D});if(press)pressLamp(L,k.x,k.feet);stepLamp(L,dt,k,rects,tops);stepDark(D,dt,{x:k.x-5,y:k.feet-18},rects);
    for(const e of stepMother(M,dt,k,L,D.beds,rects))log.push([+(i*dt).toFixed(2),e.type]);
    safe=Math.max(0,safe-dt);if(!safe&&motherHurts(M,k.x,k.feet-9)){hurt++;safe=1;}
  }
  return {M,L,D,log,hurt,types:log.map(l=>l[1])};
}
const go=(k,x,v=150)=>{const d=Math.max(-v*dt,Math.min(v*dt,x-k.x));k.x=Math.max(30,Math.min(730,k.x+d));};
const STONE=[244,476,516];                                                        // behind the stone nearest to each nest
/** lays it, walks out of its reach from the nest she sits on, and calls it when she has settled. */
const knows=({M,L,k})=>{
  if(L.held)return M.state==='roam'&&!M.fury&&M.t>.2;
  const n=M.nest>=0?ROOM.nest.nests[M.nest]:[L.x];
  if(M.nest>=0&&M.done>=2){const x=STONE[M.nest];go(k,x);return M.state==='nest'&&M.t>.4&&Math.abs(k.x-x)<4;}
  go(k,n[0]>380?n[0]-330:n[0]+330);
  return M.state==='nest'&&M.t>.5&&Math.abs(k.x-M.x)>200;
};
test('she sleeps until she is woken, and carries nothing off while the lantern is on the back',()=>{
  const M=createMother(ROOM.nest),L=createLamp();for(let i=0;i<120;i++)stepMother(M,dt,{x:600,feet:FLOOR},L,[],rects);assert.equal(M.state,'sleep');
  const f=fight(3,()=>false,20);assert.ok(!f.types.includes('mother-takes')&&f.types.filter(t=>t==='mother-dives').length>=4);assert.equal(f.M.done,0);
});
test('laid down she takes it to a nest; called from far off the roots hold her; three nests and it is over',()=>{
  let over=0;for(let s=1;s<=6;s++){const f=fight(s,knows);if(f.M.over)over++;assert.deepEqual(f.types.filter(t=>t==='mother-bound').length,f.M.done);if(f.M.over)assert.deepEqual(f.M.spent,[true,true,true]);}
  assert.equal(over,6);
});
test('the third time distance is not enough: only stone takes the light away as fast as she is',()=>{
  const f=fight(3,s=>s.M.done<2?knows(s):(()=>{const {M,L,k}=s;if(L.held)return M.state==='roam'&&!M.fury&&M.t>.2;const n=M.nest>=0?ROOM.nest.nests[M.nest]:[L.x];go(k,n[0]>380?n[0]-300:n[0]+300);return M.state==='nest'&&M.t>.5&&Math.abs(k.x-M.x)>280;})(),90);
  assert.equal(f.M.done,2);assert.ok(f.types.includes('mother-breaks'));
});
test('left with her it is thrown out again, and she is no nearer to rest',()=>{
  const f=fight(5,({M,L,k})=>{go(k,60);return L.held&&M.state==='roam'&&!M.fury;},40);assert.ok(f.types.includes('mother-tosses'));assert.equal(f.M.done,0);
});
test('called to a keeper who stands in sight of the nest, its light keeps the roots open, and she breaks out',()=>{
  const f=fight(5,({M,L,k})=>{if(L.held)return M.state==='roam'&&!M.fury;const n=M.nest>=0?ROOM.nest.nests[M.nest]:[k.x,FLOOR];go(k,n[0]+30);k.feet=n[1];return M.state==='nest'&&M.t>.4&&Math.abs(k.x-n[0])<60;},40);
  assert.ok(f.types.includes('mother-breaks'));assert.equal(f.M.done,0);
});
test('only the stoop hurts, and it is seen before: the fold first, the aim held for the last part of it',()=>{
  const M=createMother(ROOM.nest),L=createLamp(),k={x:600,feet:FLOOR};wakeMother(M);let aim=null,from=0,seen=0;
  for(let i=0;i<900;i++){stepMother(M,dt,k,L,[],rects);if(M.state==='draw'&&M.aim){seen+=dt;if(M.t>=NEST.windup[0]*.6){if(!aim)aim=[...M.aim];assert.deepEqual(M.aim,aim);k.x-=2;}}else{if(M.state!=='dive')assert.equal(motherHurts(M,M.x,M.y),null,M.state);aim=null;}}
  assert.ok(seen>NEST.windup[0]);
});
test('the blade is no way through her: it only sends her up',()=>{
  const M=createMother(ROOM.nest);M.state='skid';assert.equal(motherCut(M,()=>true),'up');M.state='nest';assert.equal(motherCut(M,()=>true),'soft');M.state='roam';assert.equal(motherCut(M,()=>true),'');assert.equal(M.done,0);
});
test('from every nest there is a place on the floor where its roots grow over with the lantern on a back there',()=>{
  for(const [i,b] of ROOM.works.dark.beds.slice(0,ROOM.nest.nests.length).entries()){let free=0;for(let x=30;x<=730;x+=20){const L=createLamp(),D=createDark({beds:[b]},L);stepLamp(L,dt,{x,feet:FLOOR},rects,tops);for(let t=0;t<60;t++)stepDark(D,dt,{x:-99,y:-99},rects);if(closed(D.beds[0])>=NEST.held)free++;}
    assert.ok(free>=8,`nest ${i}: ${free}`);assert.ok(ROOM.nest.nests[i][0]>b[0]&&ROOM.nest.nests[i][0]<b[0]+b[2]);}
});
