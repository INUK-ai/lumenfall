import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP, PIN_KINDS, PIN_ART, PIN_MAX, layoutOf, roomsFor, placesFor, sanitizeChart, emptyChart, walk, press, pinAt, roomAt, fullMask, columnsOf, drawAtlas, wayPath, INK } from '../atlas.js';
import { sanitizeSave, defaultSave } from '../world.js';

const MODES=['day','night','far'];
const ink=()=>{const px=new Map();return {px,rect:(x,y,w,h,c)=>{assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(w)&&Number.isInteger(h),'whole px');for(let j=0;j<h;j++)for(let i=0;i<w;i++)px.set((x+i)+','+(y+j),c);}};};

test('every room of a journey has its own place on the sheet, and none lies over another',()=>{
  for(const mode of MODES){
    const L=layoutOf(mode),ids=Object.keys(roomsFor(mode));
    assert.deepEqual(ids.filter(id=>!L[id]),[],mode);
    for(const id of ids){const b=L[id];assert.ok(b.x>=2&&b.y>=2&&b.x+b.w<=MAP.w-2&&b.y+b.h<=MAP.h-2,`${mode} ${id} ${JSON.stringify(b)}`);}
    for(const a of ids)for(const c of ids){if(a>=c)continue;const p=L[a],q=L[c];assert.ok(p.x+p.w<=q.x||q.x+q.w<=p.x||p.y+p.h<=q.y||q.y+q.h<=p.y,`${mode}: ${a} over ${c}`);}
  }
});
test('nothing is drawn of a room, or of the way to it, before it was walked',()=>{
  const chart=sanitizeChart({v:1,seen:{atrium:0}},'day',['atrium']),a=ink();
  drawAtlas(a.rect,{mode:'day',chart,save:defaultSave('day')});assert.equal(a.px.size,0);
  walk(chart,'day','atrium',400);const b=ink();drawAtlas(b.rect,{mode:'day',chart,save:defaultSave('day')});
  const L=layoutOf('day').atrium;for(const k of b.px.keys()){const [x,y]=k.split(',').map(Number);assert.ok(x>=L.x-1&&x<=L.x+L.w+1&&y>=L.y-20&&y<=L.y+L.h+1,k);}
  assert.ok(b.px.size>100&&b.px.size<L.w*L.h,'a part of the room, not all of it');
});
test('walking a room from end to end makes all of it known; standing still does not',()=>{
  for(const mode of MODES)for(const [id,r] of Object.entries(roomsFor(mode))){
    const c=emptyChart();walk(c,mode,id,r.spawn[0]);assert.equal(walk(c,mode,id,r.spawn[0]),false);
    if(r.width>500)assert.notEqual(c.seen[id],fullMask(r),id);
    for(let x=10;x<r.width;x+=20)walk(c,mode,id,x);assert.equal(c.seen[id],fullMask(r),id);assert.ok(columnsOf(r)<31);
  }
});
test('a journey from before there were charts knows the rooms it had visited, a new one knows none',()=>{
  const old=sanitizeChart(null,'day',['atrium','garden']);assert.equal(old.seen.garden,fullMask(roomsFor('day').garden));
  assert.deepEqual(sanitizeChart({v:1,seen:{},pins:[]},'day',['atrium']).seen,{atrium:0});
  assert.deepEqual(sanitizeChart({v:1,read:['atrium:0','atrium:0','belfry:0','atrium:0+','x','atrium:00x',4]},'day',['atrium']).read,['atrium:0','atrium:0+'],'the stones that were read');
});
test('a chart is cleaned: strange rooms, columns and marks are dropped',()=>{
  const c=sanitizeChart({v:1,seen:{atrium:-4,garden:3.5,archive:1e9,nowhere:3,__proto__:{x:1}},pins:[{r:'atrium',k:'star',x:40,y:9999},{r:'belfry',k:'star',x:1,y:1},{r:'atrium',k:'skull',x:1,y:1},{r:'atrium',k:'ring',x:NaN,y:1},null,7,...Array(90).fill({r:'atrium',k:'thorn',x:5,y:5})]},'day',['atrium','garden','archive']);
  assert.deepEqual(Object.keys(c.seen),['atrium','garden','archive']);assert.equal(c.pins.length,PIN_MAX);assert.equal(c.pins[0].y,320);assert.ok(c.pins.every(p=>p.r==='atrium'));
  for(const v of [undefined,'x',[],{seen:7,pins:'no'}])assert.ok(sanitizeChart(v,'day',['atrium']));
});
test('a press sets a mark, a press on it takes it away, and none stands where nothing is known',()=>{
  const c=sanitizeChart({v:1,seen:{atrium:4095}},'day',['atrium']),b=layoutOf('day').atrium;
  assert.equal(press(c,'day',b.x+30,b.y+12,'star'),'set');assert.equal(pinAt(c,'day',b.x+32,b.y+13),0);
  assert.equal(press(c,'day',b.x+32,b.y+13,'thorn'),'gone');assert.equal(c.pins.length,0);
  assert.equal(press(c,'day',b.x+b.w+60,b.y+12,'star'),'');assert.equal(roomAt(c,'day',b.x+b.w+60,b.y),null);
  for(let i=0;i<PIN_MAX+1;i++)c.pins.length<PIN_MAX&&c.pins.push({r:'atrium',k:'ring',x:10,y:10});
  assert.equal(press(c,'day',b.x+60,b.y+12,'star'),'full');
  assert.deepEqual(sanitizeChart(JSON.parse(JSON.stringify(c)),'day',['atrium']),c,'read back as it was written');
});
test('the four signs are 8 by 8, each its own shape and colour',()=>{
  assert.deepEqual(Object.keys(PIN_ART),PIN_KINDS);assert.equal(new Set(PIN_KINDS.map(k=>PIN_ART[k].color)).size,4);
  for(const k of PIN_KINDS){assert.equal(PIN_ART[k].rows.length,8);for(const r of PIN_ART[k].rows)assert.match(r,/^[.#]{8}$/);}
});
test('the sheet never gives away what lies in a room: two rooms with other things in them are drawn alike',()=>{
  const seen=Object.fromEntries(Object.entries(roomsFor('day')).map(([id,r])=>[id,fullMask(r)])),chart=sanitizeChart({v:1,seen},'day',Object.keys(seen));
  const shot=save=>{const a=ink();drawAtlas(a.rect,{mode:'day',chart,save});return JSON.stringify([...a.px]);};
  const base={...defaultSave('day')};
  assert.equal(shot(base),shot({...base,gems:['garden:0','archive:1']}));assert.equal(shot(base),shot({...base,abilities:['dash','double']}));
  assert.notEqual(shot(base),shot({...base,broken:['cellar:0'],abilities:['dash','double','stomp']}),'what the keeper broke is open');
});
test('a passage is one unbroken line of level and upright runs',()=>{
  for(const w of [{from:{x:0,y:0,dx:0,dy:1},to:{x:30,y:9,dx:0,dy:-1}},{from:{x:5,y:5,dx:1,dy:0},to:{x:20,y:5,dx:-1,dy:0}},{from:{x:50,y:5,dx:-1,dy:0},to:{x:20,y:5,dx:-1,dy:0}}]){
    const P=wayPath(w);assert.deepEqual(P[0],[w.from.x,w.from.y]);assert.deepEqual(P.at(-1),[w.to.x,w.to.y]);
    for(let i=1;i<P.length;i++)assert.ok(P[i][0]===P[i-1][0]||P[i][1]===P[i-1][1]);
  }
});
test('a sluice that is shut breaks the way off between two known rooms, and the seal joins it',()=>{
  const chart=emptyChart();for(const id of ['depths','culvert'])for(let x=20;x<1600;x+=60)if(x<roomsFor('day')[id].width)walk(chart,'day',id,x);
  const count=seals=>{const a=ink();drawAtlas(a.rect,{mode:'day',chart,save:{...defaultSave('day'),seals}});const L=layoutOf('day'),x0=L.depths.x+L.depths.w,x1=L.culvert.x;let n=0;for(let x=x0;x<x1;x++)if([...a.px.keys()].some(k=>k.split(',')[0]===String(x)))n++;return [n,x1-x0];};
  const [shut,gap]=count([]),[open]=count(['tide']);assert.ok(gap>8&&shut<open,`${shut} of ${gap} shut, ${open} open`);
});
test('the map in its two halves is the whole map',()=>{
  const chart=emptyChart();walk(chart,'day','atrium',400);const save=defaultSave('day'),o={mode:'day',chart,save,at:{id:'atrium',x:400,y:272}};
  const a=ink(),b=ink();drawAtlas(a.rect,o);drawAtlas(b.rect,{...o,part:'ground'});drawAtlas(b.rect,{...o,part:'marks'});assert.deepEqual([...a.px],[...b.px]);
});
test('v4.9: a map of the salt court made before it was turned about turns with it, once; no way is drawn that is shut by roots',()=>{
  const W=roomsFor('far').salt.width,n=columnsOf(roomsFor('far').salt),old={v:1,seen:{atrium:0,salt:0b111},pins:[{r:'salt',k:'star',x:100,y:200},{r:'atrium',k:'star',x:100,y:200}],read:[]};
  const c=sanitizeChart(old,'far',['atrium','salt']);
  assert.equal(c.seen.salt,0b111*2**(n-3));assert.deepEqual(c.pins.map(p=>p.x),[W-100,100]);
  assert.deepEqual(sanitizeChart(JSON.parse(JSON.stringify(c)),'far',['atrium','salt']),c,'and only once');
  const all=Object.fromEntries(Object.entries(roomsFor('far')).map(([id,r])=>[id,fullMask(r)])),L=layoutOf('far').mint,px=[];
  drawAtlas((x,y,w,h,col)=>px.push([x,y,w,h,col]),{mode:'far',chart:{...emptyChart(),seen:all},save:defaultSave('far'),part:'ground'});
  assert.ok(!px.some(([x,,,,col])=>col===INK.way&&x>L.x+L.w+1&&x<L.x+L.w+12),'a passage out of the wall behind the lighthouse');
});
