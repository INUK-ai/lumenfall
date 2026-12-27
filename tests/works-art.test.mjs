// What the ledges and the works are made of (v5.13, docs/decisions/0057): the picture has to keep to the rules it stands for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ledgeArt, LEDGE_KINDS, LEDGE_DEEP, lampPost } from '../ledge-art.js';
import * as M from '../works-mould.js';
import { drawWorks, drawLone, drawTremor } from '../works-art.js';
import { createWorks, ROOTS, BUD, RAFT } from '../works.js';
import { ROOMS, geometry } from '../world.js';
import { regionOf } from '../regions.js';
import { pen, S } from './pen.mjs';
const rows=m=>{const R=new Map();for(let k=0;k<m.runs.length;k+=5){const [x,y,n]=[m.runs[k],m.runs[k+1],m.runs[k+2]];if(!R.has(y))R.set(y,[]);R.get(y).push([x-m.w/2,x-m.w/2+n]);}return R;};
const span=a=>[Math.min(...a.map(q=>q[0])),Math.max(...a.map(q=>q[1]))];

test('a ledge ends where the rule ends: its stone is as wide as what holds one, and nothing of it stands over its top',()=>{
  for(const kind of LEDGE_KINDS)for(const w of [43,64,107,171])for(const s of [1,8]){
    const m=ledgeArt(kind,w,s),R=rows(m),top=m.h-LEDGE_DEEP;assert.ok(top>=0,kind);
    for(const y of R.keys())assert.ok(y>=top,`${kind} ${w}: over its top by ${top-y}`);
    const [a,b]=span([top+3,top+4,top+5].flatMap(y=>R.get(y)||[]));assert.ok(Math.abs(a+w/2)<=4&&Math.abs(b-w/2)<=4,`${kind} ${w}: ${a}..${b}`);
  }
});
test('every region has a ledge of its own form',()=>{
  const own=LEDGE_KINDS.filter(k=>k!=='road'),seen=new Set(own.map(k=>ledgeArt(k,107,4).runs.join()));assert.equal(seen.size,own.length);   // (the way home goes through the roots)
  for(const [id,room] of Object.entries(ROOMS))if(geometry(room).some(g=>g.kind==='ledge'))assert.ok(LEDGE_KINDS.includes(regionOf(room)),`${id}: ${regionOf(room)}`);
});
test('the open flower holds one as wide as it is drawn, its top on the line; the raft too',()=>{
  const m=M.flower(3,false),R=rows(m),y=m.h-M.FLOWER_FOOT,[a,b]=span(R.get(y));
  assert.ok(![...R.keys()].some(q=>q<y));assert.ok(Math.abs(b-a-BUD.half*2*S)<=6,`${a}..${b}`);
  const q=rows(M.raft()),[c,d]=span(q.get(M.raft().h-M.RAFT_DECK+2));assert.ok(Math.abs(d-c-RAFT.w*S)<=5,`${c}..${d}`);
});
test('what is shut shows its whole height, what is open none of it',()=>{
  for(const h of [53,85,181]){const m=M.grille(21,h),R=rows(m);assert.equal(m.h,h);assert.ok(R.has(0)&&R.has(h-3),`${h}`);}
  const at=o=>{const W=createWorks('t',{platforms:[],works:{vanes:[[96,250,3]],shutters:[{x:40,y:200,w:16,h:64,by:[0]}]}},{works:[]});W.shutters[0].open=o;const r=pen();drawWorks(r,W,1);return Math.max(...r.rects.filter(q=>q[0]<80).map(q=>q[1]+q[3]));};
  assert.ok(at(0)>=264*S-3&&at(1)<=200*S+2,`${at(0)} ${at(1)}`);
});
test('a wheel that turns is lit anew in each of its poses',()=>{
  for(const [f,n] of [[M.vane,M.VANE.n],[M.mill,M.MILL.n]])assert.equal(new Set([...Array(n).keys()].map(k=>f(k).runs.join())).size,n);
});
test('the works of every room are drawn on whole px, in all that they can be',()=>{
  for(const [id,room] of Object.entries(ROOMS)){
    if(!room.works)continue;
    for(const o of [0,.5,1]){
      const W=createWorks(id,room,{works:[]});for(const s of [...W.shutters,...W.vents])s.open=o;for(const v of [...W.vanes,...W.wheels])v.left=o*2,v.turn=o;for(const b of W.buds)b.open=o,b.on=o===1;
      for(const s of W.stones){s.open=o;s.left=o*2;s.y=272-(272-s.top)*o;}if(W.flower)W.flower.open=o;if(W.jar)W.jar.broken=o===1;if(W.raft)W.raft.v=o*200;
      for(const x of [0,400,900]){const r=pen();r.camera.x=x;drawWorks(r,W,1.3+o);}
    }
  }
  for(const k in ROOTS){const r=pen();drawTremor(r,ROOTS[k],.5,1);}for(const q of [.3,1.2,-1]){const r=pen();drawLone(r,60,272,2,q);assert.ok(r.rects.length>60);}
  assert.ok(lampPost(120).h>=119);
});
