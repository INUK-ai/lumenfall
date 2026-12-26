// From units to px (v5.2, docs/decisions/0044): one grid, and nothing rounded apart.
import test from 'node:test';import assert from 'node:assert/strict';
import { S, PX, RX, RY, anchor, free, drift, grain, held, lens, native, sheet, toUnit } from '../grow.js';
import { WORLD, FLOOR } from '../world.js';
import { pen } from './pen.mjs';

test('the picture shows what it always showed: 480 x 270 units of the room',()=>{assert.deepEqual(PX.map(v=>v/S),[480,270]);});
test('neighbours join: a row of units has neither a gap nor a px drawn twice, wherever it stands',()=>{
  for(const w of [1,3,5,8,13])for(let x0=0;x0<7;x0+=.5){const r=pen();for(let i=0;i<20;i++)r.batch.rect(x0+i*w,0,w,4,1);
    const R=r.rects;for(let i=1;i<R.length;i++)assert.equal(R[i][0],R[i-1][0]+R[i-1][2],`w ${w} at ${x0}`);}
});
test('small marks that make a line stay a line; a grain adrift keeps its size',()=>{
  for(let x0=0;x0<6;x0+=.5){const r=pen();for(let i=0;i<12;i++)r.fx.part(x0+i*2,i,2,1,1);const R=r.marks;for(let i=1;i<R.length;i++){assert.equal(R[i][0],R[i-1][0]+R[i-1][2]);assert.equal(R[i][1],R[i-1][1]+R[i-1][3]);}}
  for(let x=0;x<9;x+=.25){const r=pen();r.fx.rect(x,x,2,2,1);assert.deepEqual(r.marks[0].slice(2,4),[2,2]);}
});
test('a thing that moves keeps its parts and their sizes at every place',()=>{
  const thing=held((r,x,y)=>{r.batch.rect(Math.round(x)-7,Math.round(y)-20,5,20,1);r.batch.rect(Math.round(x)+2,Math.round(y)-11,9,3,2);},(x,y)=>[x,y]);let was=null;
  for(let x=100;x<112;x+=.25){const r=pen();thing(r,x,FLOOR);const [a,b]=r.rects,now=[a[2],a[3],b[2],b[3],b[0]-a[0],b[1]-a[1]].join();if(was)assert.equal(now,was,`at ${x}`);was=now;assert.equal(a[1]+a[3],RY(FLOOR));}
});
test('what is drawn px for px lands where its foot is, and says its place in units',()=>{
  native(100.4,FLOOR);const at=[RX(100),RY(FLOOR)];free();assert.deepEqual(at,[Math.round(100.4*S),Math.round(FLOOR*S)]);
  assert.equal(toUnit(100,100.4),Math.round(100.4*S)/S);
  let n=0;grain(10,20,30,w=>{n=w;assert.equal(RX(10)+0,Math.round(10*S));});assert.equal(n,40);assert.equal(RX(3),4,'and leaves nothing behind');
  anchor(1,1);free();assert.equal(RX(3),4);
});
test('the keeper stands on the px every ledge begins on',()=>{
  let n=0;
  for(const [id,room] of Object.entries(WORLD))for(const {x,y,w} of room.platforms){
    native(x+w/2,y);const foot=RY(Math.round(y));free();assert.equal(foot,RY(y),`${id} ${x},${y}`);n++;
  }
  assert.ok(n>150,`${n} ledges were looked at`);
});
test('a plane far behind moves by whole px and by no more than the picture does',()=>{
  for(const p of [.18,.42,.72]){let was=null;for(let c=0;c<200;c+=.75){const d=Math.round(drift(c,p)*S),on=Math.round(c*S)-d;assert.ok(Math.abs(drift(c,p)*S-d)<1e-6);if(was!==null)assert.ok(on-was>=0&&on-was<=2,`${p}: ${on-was}`);was=on;}}
});
