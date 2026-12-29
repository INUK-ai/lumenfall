import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ICONS, THINGS, iconPx, posePx, useSprites, usePoses } from '../icons.js';
import { STRIPS, SKILL, SKILL_SAY, RELIC } from '../signs.js';
import { relic } from '../relic-art.js';
import { POSES, KEEPER_INK } from '../keeper-art.js';
import { ABILITIES } from '../world.js';
useSprites(relic);usePoses(POSES,KEEPER_INK);
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8'),main=readFileSync(new URL('../main.js',import.meta.url),'utf8');

test('every picture has only inks of the garden and no empty rim',()=>{
  for(const n of Object.keys(ICONS)){
    const s=iconPx(n),rows=ICONS[n];assert.ok(s.w<=13&&s.h<=13,`${n} is ${s.w}x${s.h}`);
    const inked=rows.join('').replace(/\./g,'').length;assert.equal(s.px.length/3,inked,`${n}: a letter that is no ink`);assert.ok(inked>8,n);
  }
});
test('the things of the room serve as pictures, and what is lacking is told from what is held',()=>{
  for(const n of Object.keys(THINGS)){const a=iconPx(n),b=iconPx(n,true);assert.ok(a.px.length&&b.px.length,n);assert.notDeepEqual(a.px,b.px);}
});
test('the empty places of the two seals differ in shape, not only in hue (the QA bot)',()=>{
  const lit=n=>{const s=iconPx(n,true),m=new Map();for(let k=0;k<s.px.length;k+=3)m.set(s.px[k]+','+s.px[k+1],s.px[k+2]!==0x101c22);return m;};
  const a=lit('leaf'),b=lit('tide');let apart=0;for(const [k,v] of a)if(b.get(k)!==v)apart++;assert.ok(apart>=12,`${apart} px`);
});
test('every pose a strip shows is a drawing of the keeper, and fits',()=>{
  const names=new Set([...readFileSync(new URL('../signs.js',import.meta.url),'utf8').matchAll(/pose\('(\w+)'\)/g),...main.matchAll(/P\('(\w+)'\)/g)].map(m=>m[1]));assert.ok(names.size>=3);
  for(const n of names){const s=posePx(n);for(let k=0;k<s.px.length;k+=3)assert.ok(s.px[k]>=0&&s.px[k]<s.w&&s.px[k+1]>=0&&s.px[k+1]<s.h,`${n} leaves its place`);assert.ok(s.px.length/3>90,n);}
});
test('every help that is given has its strip, every skill its motion, every find its picture',()=>{
  for(const [,k] of main.matchAll(/\b(?:wall|hint)\('([\w-]+)'/g))assert.ok(STRIPS[k],`no strip for ${k}`);
  for(const a of ABILITIES)assert.ok(RELIC[a]&&THINGS[RELIC[a]],a);
  for(const a of ['dash','double','stomp','glide','lantern','ember'])assert.ok(SKILL[a]&&SKILL_SAY[a]&&SKILL_SAY[a].length<=48,a);
  // (v6.9, the user) how a gift is used is said when it is found, and not again in the play: no help that comes up there shows one
  assert.deepEqual(Object.keys(STRIPS).sort(),['first','foe','ledge','moth','mothHold','trial-air','upJump']);
});
test('the page asks only for pictures there are, and each button still has a name',()=>{
  for(const [,n] of page.matchAll(/data-ic="([\w-]+)"/g))assert.ok(ICONS[n]||THINGS[n],n);
  for(const [b] of page.matchAll(/<button[^>]*data-action[^>]*>/g))assert.match(b,/aria-label="[^"]+"/);
});
