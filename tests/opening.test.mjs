import test from 'node:test';import assert from 'node:assert/strict';
import { OPENING as T, paneFirst, lightAt, lampAtTime, sparkAt, sleepingLight, wakingLight } from '../opening.js';
import { environment } from '../art.js';import { WORLD } from '../world.js';
test('the opening happens in its order and is short',()=>{
  const order=['line','lineOut','loose','hush','catch','eyes','ready','light','end'].map(k=>T[k]);
  for(let i=1;i<order.length;i++)assert.ok(order[i]>order[i-1],String(i));
  assert.ok(T.ready<=7.5&&T.end<=9.2);assert.ok(T.lineOut-T.heed>=3.39,'(the QA and the design bot) time to read it, once it stands there whole');assert.deepEqual(T.beats,[T.loose,T.catch,T.eyes,T.ready]);assert.ok(T.light+T.step*(T.steps-1)<T.end-.3);
});
test('its light only grows, in whole steps',()=>{
  let was=0;const all=new Set();for(let t=0;t<T.end;t+=1/60){const k=lightAt(t);assert.ok(k>=was);was=k;all.add(k);}
  assert.deepEqual([...all],[0,.25,.5,.75,1]);assert.equal(lampAtTime(T.catch-.01),0);assert.equal(lampAtTime(T.catch+1),1);
});
test('the spark leaves the lantern and reaches the lantern without a jump',()=>{
  const a=[270,204],b=[384,250];assert.equal(sparkAt(T.loose-.1,a,b),null);assert.equal(sparkAt(T.catch,a,b),null);let p=a;
  for(let t=T.loose;t<T.catch;t+=1/60){const q=sparkAt(t,a,b);if(!q)break;assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<5);p=q;}
  assert.ok(Math.hypot(p[0]-b[0],p[1]-b[1])<5);
});
test('the sleeping light is the day of the same room, dimmer, and wakes to exactly that day',()=>{
  const day=environment(WORLD.atrium),s=sleepingLight(day),w=wakingLight(day);
  assert.ok(s.sun.intensity<day.sun.intensity*.3&&s.dark>.8);
  for(const k in day)assert.deepEqual(w[k],day[k],k);assert.equal(w.dark,0);assert.deepEqual(Object.keys(s).sort(),Object.keys(w).sort());
});
test('the pieces of the wall cover it once, the round window first',()=>{
  const w=900,h=500,n=new Uint8Array(w*h),R=paneFirst(w,h);assert.deepEqual([R[0].x,R[0].y,R[0].w,R[0].h],T.round);
  for(const q of R)for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)n[y*w+x]++;
  assert.ok(n.every(v=>v===1));
});
