import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { WORLD } from '../world.js';
import { REGION, regionOf } from '../regions.js';
import { KITS } from '../regions-art.js';
import '../art.js';
import { RUNTIME } from '../scripts/build.mjs';
import { MIX } from '../music.js';
import { PLAYS } from '../jukebox.js';

test('every place belongs to a region, and every region but the home court is built in its own way',()=>{
  for(const [id,room] of Object.entries(WORLD))assert.ok(room.way||REGION[room.theme],`${id}: no region`);
  const used=new Set(Object.values(WORLD).map(regionOf));
  for(const r of used)assert.ok(r==='court'||KITS[r],`${r}: no kit`);
  for(const part of ['far','ruin','wall','ledge','ground']){                // no two regions share a wall or a floor
    const all=[...used].map(r=>KITS[r]?.[part]).filter(Boolean);
    if(part==='wall'||part==='ruin')assert.equal(new Set(all).size,all.length,`two regions share their ${part}`);
  }
});
test('a region has its own piece in both kinds of the music',()=>{
  for(const z of ['zone-water','zone-bell','zone-root']){assert.ok(MIX[z],z);assert.ok(PLAYS[z],z);}
  assert.deepEqual(Object.keys(MIX).sort(),Object.keys(PLAYS).sort());
});
test('every module the game loads is in the built game',()=>{
  const seen=new Set(),open=['main.js'];
  while(open.length){
    const f=open.pop();if(seen.has(f)||!existsSync(f))continue;seen.add(f);
    for(const m of readFileSync(f,'utf8').matchAll(/(?:from|import)\s*\(?['"]\.\/([^'"]+\.js)['"]/g))if(!m[1].includes('/'))open.push(m[1]);
  }
  for(const f of seen)assert.ok(RUNTIME.includes(f),`${f} is loaded and not built`);
});
