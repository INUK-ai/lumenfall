import test from 'node:test';
import assert from 'node:assert/strict';
import { drawIanPerson } from '../art.js';
import { ianBox } from '../ian.js';

// (v4.3) Ian drawn without a page: a renderer that only notes the colours laid down
function stub(){
  const inks=new Set(),b={style(){},rect(x,y,w,h,c){assert.ok([x,y,w,h].every(Number.isInteger),`whole px: ${x},${y},${w},${h}`);inks.add(c);}};
  const fx=new Proxy({},{get:()=>()=>{}});
  return {inks,r:{batch:b,fx,camera:{x:0,y:0},addLight(){}}};
}
let T=1;
/** Draw him `n` ticks in a pose; his height each tick. */
function hold(s,x,pose,n){const out=[];for(let i=0;i<n;i++){T+=1/60;drawIanPerson(s.r,x,272,T,{a:1,...pose},true);out.push([...ianBox()]);}return out;}
const rise=(s,x)=>{T+=1/60;drawIanPerson(s.r,x,272,T,{k:'fold',a:1},true);const o=[];for(let i=0;i<40;i++)o.push(...hold(s,x,{k:'kneel',rise:Math.min(1,i/27)},1));return o.map(b=>b[3]);};

test('Ian comes out of the cloak on one knee and rises, whatever he did there before',()=>{
  const s=stub(),first=rise(s,530);
  hold(s,530,{k:'look'},60);const again=rise(s,530);
  assert.ok(again.every((h,i)=>Math.abs(h-first[i])<=1),`${again} / ${first}`);   // (1 px: his breath)
  assert.ok(first.at(-1)-first[0]>=4,`rises: ${first[0]} -> ${first.at(-1)}`);
});
test('Ian: from one way of standing to another in a few drawings, each held, always on his feet, and seen anew already as he is',()=>{
  const s=stub();let last=null,held=99;
  for(const pose of [{k:'stand'},{k:'sit'},{k:'stand'},{k:'shield',spark:true},{k:'shield'},{k:'stand'},{k:'look'}])for(const b of hold(s,476,pose,60)){
    assert.equal(b[1]+b[3],272,`${pose.k}: on the floor`);assert.ok(b[2]<=42&&b[3]>=28&&b[3]<=44,`${pose.k}: ${b}`);
    if(last&&Math.abs(b[3]-last[3])>1){assert.ok(held>=3,`${pose.k}: a drawing of ${held} ticks`);held=0;}held++;last=b;}
  for(const k of ['sit','look','stand']){T+=5;const h=hold(s,476,{k},40).map(b=>b[3]);assert.ok(Math.max(...h)-Math.min(...h)<=1,`${k}: ${h}`);}
});
test('Ian: the firelit edge of the cloak goes with the spark',()=>{
  const lit=stub(),dark=stub();T+=5;hold(lit,476,{k:'shield',spark:true},30);hold(dark,476,{k:'shield'},30);
  const only=[...lit.inks].filter(c=>!dark.inks.has(c));assert.ok(only.length>0);
  const again=stub();hold(again,476,{k:'shield'},5);assert.deepEqual([...again.inks].filter(c=>only.includes(c)),[]);
});
