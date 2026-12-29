// The journey's picture (v6.1, docs/decisions/0062): what is lit in it is what was lit, and what was never walked is not shown.
import test from 'node:test';import assert from 'node:assert/strict';
import { LANDS, BAND, journey, vault } from '../journey-art.js';
import { WORLD } from '../world.js';
import { regionOf } from '../regions.js';
const paint=(f,w,h)=>{const px=new Map();f((x,y,n,m,c)=>{for(let j=0;j<m;j++)for(let i=0;i<n;i++){assert.ok(x+i>=0&&y+j>=0&&x+i<w&&y+j<h,`(${x+i},${y+j}) lies in ${w}x${h}`);px.set((y+j)*w+x+i,c);}});return px;};
const O={w:46,rise:511,known:LANDS,beyond:112,answered:true,lit:true,lamps:15,all:15,courts:[true,true,true]},W=511+8+112,P=o=>paint(r=>journey(r,{...O,...o}),W,BAND);
const FIRE=0xffe6ad,count=(px,x0,x1,y1=36,c=FIRE)=>[...px].filter(([p,v])=>v===c&&p%W>=x0&&p%W<x1&&(p/W|0)<y1).length,land=id=>[LANDS.indexOf(id)*46,LANDS.indexOf(id)*46+46];
test('the same journey is the same picture',()=>assert.deepEqual([...P()],[...P()]));
test('fifteen lanterns burn, or as many as were lit',()=>{assert.equal(count(P(),...land('night')),60);assert.equal(count(P({lamps:4}),...land('night')),16);assert.equal(count(P({lit:false}),...land('night')),0);});
test('a far lighthouse burns only if it was lit',()=>{const px=P({courts:[true,false,true]});assert.ok(count(px,...land('salt'))>9);assert.equal(count(px,...land('snow')),0);assert.ok(count(px,...land('mint'))>9);});
test('the nine others answer, or stay dark',()=>{assert.equal(count(P(),519,W),36);assert.equal(count(P({answered:false}),519,W),0);});
test('a land that was never walked shows nothing of itself',()=>{
  const all=P(),less=P({known:LANDS.filter(l=>l!=='root')}),[a,b]=land('root'),tones=px=>new Set([...px].filter(([p])=>p%W>=a&&p%W<b&&(p/W|0)<34).map(([,c])=>c));
  assert.ok(tones(all).size>4);for(const c of tones(less))assert.ok([0x1c2627,0x151d20].includes(c),c.toString(16));
});
test('it can be as narrow as a phone asks, and any land can be the head of a leaf',()=>{const w=26;paint(r=>journey(r,{...O,w,rise:0,beyond:w}),w*12,BAND);for(const id of LANDS)for(const n of [60,233,400])paint(r=>vault(r,id,n,{lit:true,lamps:3,all:15,court:true}),n,41);});
test('wherever one rests, the leaf has a head: every room lies in a land that can be drawn',()=>{for(const id of new Set(Object.values(WORLD).map(regionOf))){const n=paint(r=>vault(r,id,120,{lit:true,lamps:0,all:15,court:false}),120,41).size;assert.ok(n>120*41*.7,id);}});
