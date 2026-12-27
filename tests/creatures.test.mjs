// v5.12 (docs/decisions/0056): the creatures are moulded. How they look is judged by eye; here is what must hold of every drawing.
import test from 'node:test';import assert from 'node:assert/strict';
import { CREATURE_NAMES, creature, eyeOf } from '../foe-art.js';
import { PROP_NAMES, TAKES, prop } from '../props-art.js';
const grid=m=>{const G=Array.from({length:m.h},()=>Array(m.w).fill(-1));for(let k=0;k<m.runs.length;k+=5)for(let i=0;i<m.runs[k+2];i++)G[m.runs[k+1]][m.runs[k]+i]=m.runs[k+4]?-2:m.runs[k+3];return G;};
const light=c=>(.299*(c>>16)+.587*(c>>8&255)+.114*(c&255))/255;
test('every drawing is whole: no px outside it, none left alone, and it stands on its foot',()=>{
  for(const n of CREATURE_NAMES){
    const m=creature(n),G=grid(m);assert.equal(creature(n),m,'made once');assert.equal(m.w%2,0,n);
    let all=0,alone=0;
    G.forEach((r,j)=>r.forEach((c,i)=>{if(c===-1)return;all++;if(c===-2)return;if(![G[j-1]?.[i],G[j+1]?.[i],r[i-1],r[i+1]].includes(c))alone++;}));
    assert.ok(all>120,`${n}: ${all} px`);assert.ok(alone/all<=.03,`${n}: ${alone} of ${all} px stand alone`);
    for(let k=0;k<m.runs.length;k+=5)assert.ok(m.runs[k]>=0&&m.runs[k]+m.runs[k+2]<=m.w&&m.runs[k+1]>=0&&m.runs[k+1]<m.h,n);
  }
});
test('it has form, not one tone; and the palest tones are left to the keeper, the ledges and the lights',()=>{
  for(const n of CREATURE_NAMES){
    const px=grid(creature(n)).flat().filter(c=>c>=0);assert.ok(new Set(px).size>=6,`${n}: ${new Set(px).size} tones`);
    const pale=px.filter(c=>light(c)>.8).length/px.length;assert.ok(pale<=(n.startsWith('GLASS')||n.startsWith('BELLOW')?.3:.06),`${n}: ${(pale*100).toFixed(0)} % pale`);
  }
});
test('what is awake has a light for an eye, on the side it looks to; what is spent or on its back has none that moves the mark',()=>{
  for(const n of ['CRAWLER_T','CRAWLER_C','SHELL_T','SHELL_C','SKIM_A','SKIM_C','POD_A','POD_B','MOTH_C','GLASS_C']){const [x,y]=eyeOf(creature(n));assert.ok(x>=0&&x<=18&&y<0&&y>-30,`${n}: ${x},${y}`);}
  assert.deepEqual(eyeOf(creature('POD_C')),[0,-8]);
});
test('a wingbeat moves the wings and not the body',()=>{
  for(const n of ['MOTH','GLASS','GLOOM']){const e=['_A','_M','_B'].map(s=>eyeOf(creature(n+s)));assert.deepEqual(e[0],e[1],n);assert.deepEqual(e[1],e[2],n);}
});
test('the things that stand about: four takes of each, no two the same, none as pale as what can be taken',()=>{
  for(const n of PROP_NAMES){
    const T=[...Array(TAKES).keys()].map(k=>prop(n,k)),seen=new Set(T.map(m=>m.px.runs.join()));assert.equal(prop(n,TAKES),T[0],'they come round');
    assert.ok(seen.size===TAKES||['SCONCE','LAMP'].includes(n),`${n}: ${seen.size} takes`);
    for(const m of T){
      const G=grid(m.px),px=G.flat().filter(c=>c>=0);assert.ok(m.w===Math.round(m.px.w*.75)&&px.length>25,n);assert.ok(G.at(-1).some(c=>c!==-1)||n==='SCONCE',`${n}: on the ground`);
      assert.ok(px.filter(c=>light(c)>.72).length/px.length<=(n==='LAMP'?.4:.06),`${n}: pale`);
    }
  }
});
