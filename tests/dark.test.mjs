// v6.8, the light that is laid down (docs/decisions/0069): the rules by themselves. The stretches as a hand plays them are in scripts/qa-dark.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DARK, WALKER, BIRD, createLamp, createDark, stepDark, stepLamp, pressLamp, takeLamp, sees, firm, mountDark, unmountDark, onDark, litAt } from '../dark.js';
import { GARDEN, WORLD, WORKS, sanitizeSave, canEnter, fallNight, breakDawn, geometry, FLOOR } from '../world.js';
const WARM='coldnest:warm',LIGHT='dawnwell:light',ABLE=['dash','double','glide','lantern'],dt=1/60,far={x:-500,y:-500};
const lampAt=(x,y)=>Object.assign(createLamp(),{held:false,x,y,on:true});
const run=(D,s,rects=[],body=far)=>{const all=[];for(let i=0;i<Math.round(s*60);i++)all.push(...stepDark(D,dt,body,rects).map(e=>e.type));return all;};

test('light goes in a straight line, as far as it reaches, and stone stops it',()=>{
  assert.ok(sees(0,0,100,0,[]));assert.ok(!sees(0,0,100,0,[[40,-10,10,20]]));assert.ok(sees(0,0,100,0,[[40,10,10,20]]));assert.ok(sees(0,0,40,0,[[40,-10,10,20]]),'up to the stone itself');
  const L=lampAt(0,0);assert.ok(litAt(L,DARK.reach,0,[]));assert.ok(!litAt(L,DARK.reach+1,0,[]));L.on=false;assert.ok(!litAt(L,5,0,[]));
});
test('roots draw back from the light at once and grow again after a breath of dark, cell by cell',()=>{
  const L=lampAt(0,0),D=createDark({beds:[[200,0,80,8]]},L);run(D,.1);const b=D.beds[0];assert.deepEqual(firm(b),[[200,0,80,8]],'dark: all of it bears, from the first moment');
  L.x=100;run(D,.1);const f=firm(b);assert.equal(f.length,1);assert.ok(f[0][0]>=240&&f[0][0]+f[0][2]===280,'only what lies out of reach bears');
  L.x=0;const e=run(D,DARK.wait*.5);assert.deepEqual(firm(b),f);assert.deepEqual(e,[]);run(D,DARK.wait+DARK.grow);assert.deepEqual(firm(b),[[200,0,80,8]]);
});
test('roots never close on whoever stands in them',()=>{
  const L=lampAt(20,20),D=createDark({beds:[[0,0,16,40]]},L);run(D,.3);assert.deepEqual(firm(D.beds[0]),[]);L.x=900;run(D,2,[],{x:3,y:10});
  assert.ok(D.beds[0].g[2]<DARK.solid);run(D,1);assert.equal(firm(D.beds[0]).length,2,'and close once they have gone');
});
test('the lantern: laid down it falls to the ground and lies, called it comes through stone and is on the back again',()=>{
  const L=createLamp(),k={x:100,feet:200},tops=[[0,272,400,0]];stepLamp(L,dt,k,[],tops);assert.equal(pressLamp(L,k.x,k.feet),'lay');
  let said=[];for(let i=0;i<60;i++)said.push(stepLamp(L,dt,k,[],tops));assert.ok(said.includes('lands'));assert.equal(L.y,272-DARK.rest);
  k.x=300;const wall=[[180,0,40,320]];assert.equal(pressLamp(L,k.x,k.feet),'call');assert.equal(pressLamp(L,k.x,k.feet),'','a second press does nothing');
  let dark=0;said=[];for(let i=0;i<60&&!L.held;i++){said.push(stepLamp(L,dt,k,wall,tops));if(!L.on)dark++;}assert.ok(said.includes('home')&&L.held);assert.ok(dark>2,'inside the stone it gives no light');
});
test('it does not stay behind, and is never lost over an edge',()=>{
  const k={x:100,feet:200};let L=createLamp();stepLamp(L,dt,k,[],[]);pressLamp(L,k.x,k.feet);let said=[];for(let i=0;i<240&&!L.held;i++)said.push(stepLamp(L,dt,k,[],[]));assert.ok(said.includes('far')&&L.held,'over a hole');
  L=createLamp();L.age=9;pressLamp(L,100,200);k.x=100+DARK.tether+5;said=[];for(let i=0;i<120&&!L.held;i++)said.push(stepLamp(L,dt,k,[],[[0,206,900,0]]));assert.ok(L.held,'farther than the tether');
});
test('it rides on what moves under it',()=>{
  const L=createLamp(),k={x:100,feet:200};L.age=9;pressLamp(L,100,200);let x=80;for(let i=0;i<120;i++){x+=.5;stepLamp(L,dt,k,[],[[x,206,40,.5]]);}assert.ok(L.x>155&&L.y===200&&!L.back);
});
test('a stilt-walker is stone in the light, wakes after a breath of dark, and keeps to its beat',()=>{
  const L=lampAt(100,240),D=createDark({beds:[],walkers:[{x:100,y:272,h:64,x0:60,x1:160}]},L),w=D.walkers[0];run(D,1);assert.ok(w.stone&&w.x===100);
  L.x=900;let e=run(D,WALKER.wake*.6);assert.ok(w.stone&&!e.length);e=run(D,.5);assert.ok(!w.stone&&e.includes('walker-wakes'));for(let i=0;i<900;i++){run(D,dt);assert.ok(w.x>=60&&w.x<=160);}
  L.x=w.x;e=run(D,.1);assert.ok(w.stone&&e.includes('walker-stone'));
});
test('a nest bird fetches a lantern laid near its perch to its nest, and lets go when it is called',()=>{
  const L=lampAt(100,100);L.age=1;const D=createDark({beds:[],birds:[{x:160,y:80,nest:[300,60]}]},L),b=D.birds[0],e=run(D,3);assert.deepEqual(e,['bird-sees','bird-takes','bird-nests']);assert.deepEqual([L.x,L.y],[300,60+BIRD.rest]);
  pressLamp(L,0,100);assert.ok(run(D,.1).includes('bird-loses'));run(D,3);assert.equal(b.state,'perch');assert.deepEqual([b.px,b.py],[160,80]);
  const far=lampAt(160+BIRD.see+20,80);far.age=1;assert.deepEqual(run(createDark({beds:[],birds:[{x:160,y:80,nest:[300,60]}]},far),1),[],'one it does not see it leaves');
  takeLamp(L);assert.deepEqual(run(D,1),[],'nor one that is carried');
});
test('what is grown bears and is taken away again, all of it',()=>{
  const all=new Set(),world={addSolid:(x,y,w,h,o)=>{const s={x,y,w,h,...o};all.add(s);return s;},removeSolid:s=>all.delete(s)},L=lampAt(900,900),D=createDark({beds:[[0,100,48,8],[100,40,16,40]],walkers:[{x:300,y:272,h:64}]},L);
  D.walkers[0].stone=true;run(D,.02);mountDark(D,world,far);assert.equal(all.size,1+2+0+(D.walkers[0].solid?1:0));assert.ok(onDark(D,20,100)&&!onDark(D,80,100));
  const n=all.size;mountDark(D,world,far);assert.equal(all.size,n,'no slab twice');unmountDark(D,world);assert.equal(all.size,0);
});
test('once the nest is warm the ledges stay, the bars are gone and nothing stirs',()=>{
  const D=createDark(GARDEN.stiltway.works.dark,lampAt(200,200),true);assert.deepEqual(run(D,2),[]);for(const b of D.beds)assert.equal(firm(b).length,b.ledge?1:0);assert.ok(D.walkers.every(w=>w.stone));
});
test('the three rooms: gates are heights, nothing lies in the stone, and nobody else is in the way',()=>{
  for(const id of ['shadecourt','stiltway','coldnest']){const r=GARDEN[id],q=r.works.dark,solid=geometry(r).filter(p=>!p.oneWay);
    for(const [x,y,w,h] of q.beds){assert.ok([x,y,w,h].every(v=>v%DARK.cell===0),`${id}: a bed off the grid`);assert.ok(x>=0&&x+w<=r.width&&y+h<=FLOOR);}
    for(const b of q.birds||[])for(const [x,y] of [[b.x,b.y],b.nest])assert.ok(!solid.some(p=>x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h),`${id}: a bird in the stone`);
    for(const w of q.walkers||[])assert.ok(w.y===FLOOR&&w.x0>=40&&w.x1<=r.width-40&&w.x>=w.x0&&w.x<=w.x1);
    // (v6.8) where the light is laid first there is nothing to read
    for(const l of r.lore)if(id==='shadecourt')assert.ok(l.x>800,'something to read beside the first puzzle');
    assert.deepEqual([r.enemies,r.gems,r.lamps],[[],[],[]]);}
});
test('the ways of it: only after the light of the well, shut at night, open again in the morning, and the ability is kept',()=>{
  const inn=GARDEN.dawnwell.doors.find(d=>d.to==='shadecourt'),day=sanitizeSave({abilities:ABLE,seals:['leaf','tide'],works:[LIGHT,WARM]}),none=sanitizeSave({abilities:ABLE});
  assert.ok(canEnter(inn,day)&&!canEnter(inn,none));assert.ok(WORKS.has(WARM)&&day.works.includes(WARM));
  assert.ok(!sanitizeSave({abilities:['dash','double','glide'],works:[WARM]}).works.includes(WARM),'nobody warmed it without the light');
  const night=fallNight(day);assert.ok(!canEnter(inn,night));const dawn=breakDawn({...night,seconds:9});assert.ok(canEnter(inn,dawn)&&dawn.works.includes(WARM)&&dawn.abilities.includes('lantern'));
  for(const [id,r] of Object.entries(WORLD))if(r.shade)assert.ok(['shadecourt','stiltway','coldnest','leanstair','hollowlamp'].includes(id));
});
