// v5.14 (docs/decisions/0058): what is given is moulded. How it looks is judged by eye; here is what must hold of every drawing.
import test from 'node:test';import assert from 'node:assert/strict';
import { RELIC_NAMES, relic } from '../relic-art.js';
import { THINGS } from '../icons.js';
const grid=m=>{const G=Array.from({length:m.h},()=>Array(m.w).fill(-1));for(let k=0;k<m.runs.length;k+=5)for(let i=0;i<m.runs[k+2];i++)G[m.runs[k+1]][m.runs[k]+i]=m.runs[k+3];return G;};
const light=c=>(.299*(c>>16)+.587*(c>>8&255)+.114*(c&255))/255;
test('every thing is whole: inside its box, made once, few px left alone',()=>{
  for(const n of RELIC_NAMES){
    const m=relic(n),G=grid(m);assert.equal(relic(n),m);let all=0,alone=0;
    for(let k=0;k<m.runs.length;k+=5)assert.ok(m.runs[k]>=0&&m.runs[k]+m.runs[k+2]<=m.w&&m.runs[k+1]>=0&&m.runs[k+1]<m.h,n);
    G.forEach((r,j)=>r.forEach((c,i)=>{if(c<0)return;all++;if(![G[j-1]?.[i],G[j+1]?.[i],r[i-1],r[i+1]].includes(c))alone++;}));
    assert.ok(all>60,`${n}: ${all}`);assert.ok(alone/all<=.06,`${n}: ${alone} of ${all} px stand alone`);
  }
});
test('one grain: every tone lies in patches of two px by two and more, as the stone it stands on',()=>{
  for(const n of RELIC_NAMES){
    const G=grid(relic(n)),in2=(x,y)=>[[0,0],[-1,0],[0,-1],[-1,-1]].some(([a,b])=>[[0,0],[1,0],[0,1],[1,1]].every(([c,d])=>G[y+b+d]?.[x+a+c]===G[y][x]));
    let all=0,thin=0;G.forEach((r,y)=>r.forEach((c,x)=>{if(c<0)return;all++;if(!in2(x,y))thin++;}));assert.ok(thin<=Math.max(4,all*.06),`${n}: ${thin} of ${all} px are finer`);
  }
});
test('what can be held fits the same place in the page and in the hand',()=>{
  for(const n of new Set(Object.values(THINGS))){const m=relic(n);assert.ok(m&&m.w<=34&&m.h<=30,`${n} is ${m?.w}x${m?.h}`);}
});
test('what is given is brighter than what only stands about',()=>{
  for(const n of new Set(Object.values(THINGS))){const px=grid(relic(n)).flat().filter(c=>c>=0);assert.ok(Math.max(...px.map(light))>.62,`${n}: ${Math.max(...px.map(light)).toFixed(2)}`);}
});
test('the gifts of the three far lands and the two seals are told apart by shape',()=>{
  const shape=n=>{const G=grid(relic(n));return new Set(G.flatMap((r,j)=>r.flatMap((c,i)=>c<0?[]:[`${i-(r.length>>1)},${j-G.length}`])));};
  const L=['GIFT_REED','GIFT_DEW','GIFT_SEEDS','RELIC_BELL','RELIC_HEART','RELIC_LEAF','RELIC_WIND','RELIC_WINGS','SHARD','MEMORY'].map(n=>[n,shape(n)]);
  for(const [a,A] of L)for(const [b,B] of L)if(a<b){const both=[...A].filter(k=>B.has(k)).length;assert.ok(both/(A.size+B.size-both)<.8,`${a} and ${b}`);}
  const [a,b]=['SEAL_LEAF','SEAL_TIDE'].map(n=>grid(relic(n)));let apart=0;a.forEach((r,j)=>r.forEach((c,i)=>{if(b[j]?.[i]!==c)apart++;}));assert.ok(apart>30,`${apart} px`);
});
