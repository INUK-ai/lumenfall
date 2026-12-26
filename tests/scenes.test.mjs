import test from 'node:test';import assert from 'node:assert/strict';
import { PLAYS, SCENES, LOOK, WINGS, wingAt, shadowAt, raisedAt } from '../scenes.js';
import { LINES, sanitizeStory, joinStories } from '../story.js';import { WORLD } from '../world.js';import { BELL } from '../bell.js';
test('every scene happens in its order, is short, and its line can be read',()=>{
  const lines={nightPrologue:[LINES.nightPrologue[1]],farPrologue:[LINES.farPrologue[0],LINES.farPrologueOpen[0]],duel:[LINES.nightEpilogue[1]]};
  for(const [id,T] of Object.entries(PLAYS)){
    assert.ok(T.ready<=7.5,id);assert.equal(T.beats.at(-1),T.ready,id);for(let i=1;i<T.beats.length;i++)assert.ok(T.beats[i]>T.beats[i-1],id);assert.ok(T.heed<=T.beats[0],id);
    if(lines[id])for(const l of lines[id])assert.ok(T.lineOut-T.line>=.7+l.replaceAll('*','').length*.075,`${id}: ${T.lineOut-T.line} s for ${l.length}`);
  }
});
test('the wings come from the dark, hang themselves up under the upper bars and stay; sent off, they are gone',()=>{
  for(let i=0;i<WINGS;i++){
    let p=null;for(let t=0;t<4;t+=1/60){const w=wingAt(i,t);if(!w)continue;if(p)assert.ok(Math.hypot(w.x-p.x,w.y-p.y)<12);else assert.ok(Math.abs(w.x)>200);p=w;}
    assert.ok(p.sit&&p.y<0&&Math.hypot(p.x,p.y)<70);assert.deepEqual(wingAt(i,99),wingAt(i,50));assert.equal(wingAt(i,99,2),null);
  }
  for(let i=0;i<WINGS;i++)for(let j=0;j<i;j++){const a=wingAt(i,99),b=wingAt(j,99);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>14,'none upon another');}
});
test('his way begins at the window and ends where he stands; the bell is raised once and ends whole',()=>{
  assert.deepEqual([shadowAt(0,[190,13]).x,shadowAt(0,[190,13]).y],[0,0]);const e=shadowAt(9,[190,13]);assert.equal(e.x,190);assert.ok(Math.abs(e.y-13)<1e-6);
  assert.equal(raisedAt(0),0);assert.equal(raisedAt(9),1.3);assert.ok(BELL.intro-raisedAt(9)<=.3+1e-9);
});
test('what was seen is kept: through a save, and into a new journey',()=>{
  const s=sanitizeStory({seen:[...SCENES,'nightPrologue','nothing']});assert.deepEqual(s.seen,[...SCENES,'nightPrologue']);
  assert.deepEqual(joinStories(s,sanitizeStory({turn:3})).seen,s.seen);
  for(const [id,x] of Object.entries(LOOK)){assert.ok(SCENES.includes(id));assert.ok(x>0&&x<WORLD[id].width);}
});
