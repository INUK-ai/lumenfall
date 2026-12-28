import test from 'node:test';
import assert from 'node:assert/strict';
import { joinCharts, MAP, PIN_KINDS, PIN_ART, PIN_MAX, layoutOf, sanitizeChart, emptyChart, walk, press, pinAt, roomAt, fullMask, columnsOf, drawAtlas, wayPath, INK, spread, nameAt } from '../atlas.js';
import { WORLD, sanitizeSave, defaultSave, fallNight } from '../world.js';

const ink=()=>{const px=new Map();return {px,rect:(x,y,w,h,c)=>{assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(w)&&Number.isInteger(h),'whole px');for(let j=0;j<h;j++)for(let i=0;i<w;i++)px.set((x+i)+','+(y+j),c);}};};

test('every room has its own place on the one sheet, and none lies over another',()=>{
  const L=layoutOf(),ids=Object.keys(WORLD);
  assert.deepEqual(ids.filter(id=>!L[id]),[]);
  for(const id of ids){const b=L[id];assert.ok(b.x>=2&&b.y>=2&&b.x+b.w<=MAP.w-2&&b.y+b.h<=MAP.h-2,`${id} ${JSON.stringify(b)}`);}
  for(const a of ids)for(const c of ids){if(a>=c)continue;const p=L[a],q=L[c];assert.ok(p.x+p.w<=q.x||q.x+q.w<=p.x||p.y+p.h<=q.y||q.y+q.h<=p.y,`${a} over ${c}`);}
});
test('nothing is drawn of a room, or of the way to it, before it was walked',()=>{
  const chart=sanitizeChart({v:1,seen:{atrium:0}},['atrium']),a=ink();
  drawAtlas(a.rect,{chart,save:defaultSave('day')});assert.equal(a.px.size,0);
  walk(chart,'atrium',400);const b=ink();drawAtlas(b.rect,{chart,save:defaultSave('day')});
  const L=layoutOf().atrium;for(const k of b.px.keys()){const [x,y]=k.split(',').map(Number);assert.ok(x>=L.x-1&&x<=L.x+L.w+1&&y>=L.y-20&&y<=L.y+L.h+1,k);}
  assert.ok(b.px.size>100&&b.px.size<L.w*L.h,'a part of the room, not all of it');
});
test('walking a room from end to end makes all of it known; standing still does not',()=>{
  for(const [id,r] of Object.entries(WORLD)){
    const c=emptyChart();walk(c,id,r.spawn[0]);assert.equal(walk(c,id,r.spawn[0]),false);
    if(r.width>500)assert.notEqual(c.seen[id],fullMask(r),id);
    for(let x=10;x<r.width;x+=20)walk(c,id,x);assert.equal(c.seen[id],fullMask(r),id);assert.ok(columnsOf(r)<31);
  }
});
test('a journey from before there were charts knows the rooms it had visited, a new one knows none',()=>{
  const old=sanitizeChart(null,['atrium','garden']);assert.equal(old.seen.garden,fullMask(WORLD.garden));
  assert.deepEqual(sanitizeChart({v:1,seen:{},pins:[]},['atrium']).seen,{atrium:0});
  assert.deepEqual(sanitizeChart({v:1,read:['atrium:0','atrium:0','belfry:0','atrium:0+','x','atrium:00x',4]},['atrium']).read,['atrium:0','atrium:0+'],'the stones that were read');
});
test('a chart is cleaned: strange rooms, columns and marks are dropped',()=>{
  const c=sanitizeChart({v:1,seen:{atrium:-4,garden:3.5,archive:1e9,nowhere:3,__proto__:{x:1}},pins:[{r:'atrium',k:'star',x:40,y:9999},{r:'belfry',k:'star',x:1,y:1},{r:'atrium',k:'skull',x:1,y:1},{r:'atrium',k:'ring',x:NaN,y:1},null,7,...Array(90).fill({r:'atrium',k:'thorn',x:5,y:5})]},['atrium','garden','archive']);
  assert.deepEqual(Object.keys(c.seen),['atrium','garden','archive']);assert.equal(c.pins.length,PIN_MAX);assert.equal(c.pins[0].y,320);assert.ok(c.pins.every(p=>p.r==='atrium'));
  for(const v of [undefined,'x',[],{seen:7,pins:'no'}])assert.ok(sanitizeChart(v,['atrium']));
});
test('a press sets a mark, a press on it takes it away, and none stands where nothing is known',()=>{
  const c=sanitizeChart({v:1,seen:{atrium:4095}},['atrium']),b=layoutOf().atrium;
  assert.equal(press(c,b.x+30,b.y+12,'star'),'set');assert.equal(pinAt(c,b.x+32,b.y+13),0);
  assert.equal(press(c,b.x+32,b.y+13,'thorn'),'gone');assert.equal(c.pins.length,0);
  assert.equal(press(c,b.x+b.w+60,b.y+12,'star'),'');assert.equal(roomAt(c,b.x+b.w+60,b.y),null);
  for(let i=0;i<PIN_MAX+1;i++)c.pins.length<PIN_MAX&&c.pins.push({r:'atrium',k:'ring',x:10,y:10});
  assert.equal(press(c,b.x+60,b.y+12,'star'),'full');
  assert.deepEqual(sanitizeChart(JSON.parse(JSON.stringify(c)),['atrium']),c,'read back as it was written');
});
test('the four signs are 8 by 8, each its own shape and colour',()=>{
  assert.deepEqual(Object.keys(PIN_ART),PIN_KINDS);assert.equal(new Set(PIN_KINDS.map(k=>PIN_ART[k].color)).size,4);
  for(const k of PIN_KINDS){assert.equal(PIN_ART[k].rows.length,8);for(const r of PIN_ART[k].rows)assert.match(r,/^[.#]{8}$/);}
});
test('the sheet never gives away what lies in a room: two rooms with other things in them are drawn alike',()=>{
  const seen=Object.fromEntries(Object.entries(WORLD).map(([id,r])=>[id,fullMask(r)])),chart=sanitizeChart({v:1,seen},Object.keys(seen));
  const shot=save=>{const a=ink();drawAtlas(a.rect,{chart,save});return JSON.stringify([...a.px]);};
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
  const chart=emptyChart();for(const id of ['depths','culvert'])for(let x=20;x<1600;x+=60)if(x<WORLD[id].width)walk(chart,id,x);
  const count=seals=>{const a=ink();drawAtlas(a.rect,{chart,save:{...defaultSave('day'),seals}});const L=layoutOf(),x0=L.depths.x+L.depths.w,x1=L.culvert.x;let n=0;for(let x=x0;x<x1;x++)if([...a.px.keys()].some(k=>k.split(',')[0]===String(x)))n++;return [n,x1-x0];};
  const [shut,gap]=count([]),[open]=count(['tide']);assert.ok(gap>8&&shut<open,`${shut} of ${gap} shut, ${open} open`);
});
test('the map in its two halves is the whole map',()=>{
  const chart=emptyChart();walk(chart,'atrium',400);const save=defaultSave('day'),o={chart,save,at:{id:'atrium',x:400,y:272}};
  const a=ink(),b=ink();drawAtlas(a.rect,o);drawAtlas(b.rect,{...o,part:'ground'});drawAtlas(b.rect,{...o,part:'marks'});assert.deepEqual([...a.px],[...b.px]);
});
test('v4.9: a map of the salt court made before it was turned about turns with it, once; no way is drawn that is shut by roots',()=>{
  const W=WORLD.salt.width,n=columnsOf(WORLD.salt),old={v:1,seen:{atrium:0,salt:0b111},pins:[{r:'salt',k:'star',x:100,y:200},{r:'atrium',k:'star',x:100,y:200}],read:[]};
  const c=sanitizeChart(old,['atrium','salt'],true);
  assert.equal(c.seen.salt,0b111*2**(n-3));assert.deepEqual(c.pins.map(p=>p.x),[W-100,100]);
  assert.deepEqual(sanitizeChart(JSON.parse(JSON.stringify(c)),['atrium','salt'],true),c,'and only once');
  const all=Object.fromEntries(Object.entries(WORLD).map(([id,r])=>[id,fullMask(r)])),L=layoutOf().mint,px=[];
  drawAtlas((x,y,w,h,col)=>px.push([x,y,w,h,col]),{chart:{...emptyChart(),seen:all},save:defaultSave('far'),part:'ground'});
  assert.ok(!px.some(([x,,,,col])=>col===INK.way&&x>L.x+L.w+1&&x<L.x+L.w+12),'a passage out of the wall behind the lighthouse');
});
test('v5.0: the maps of the three journeys of before are one: what was walked in any, every mark and every stone, and a night\'s stone is read apart from the day\'s',()=>{
  const v=['atrium','garden','salt'],c=joinCharts({day:{raw:{v:1,laid:2,seen:{atrium:1,garden:3},pins:[{r:'garden',k:'ring',x:9,y:9}],read:['atrium:0']},visited:['atrium','garden']},
    night:{raw:{v:1,laid:2,seen:{atrium:4},pins:[],read:['garden:0','atrium:0']},visited:['atrium','garden']},far:{raw:{v:1,laid:2,seen:{salt:1,atrium:0},pins:[{r:'salt',k:'star',x:5,y:5}],read:['atrium:0']},visited:['atrium','salt']}},v);
  assert.equal(c.seen.atrium,5);assert.ok(c.seen.garden&3);assert.equal(c.seen.salt,1);assert.deepEqual(c.pins.map(p=>p.r),['salt','garden']);
  assert.deepEqual([...c.read].sort(),['atrium:0','atrium:8','atrium:9','garden:9']);
  const many=k=>({raw:{v:1,laid:2,seen:{atrium:1},pins:Array(PIN_MAX).fill({r:'atrium',k,x:5,y:5}),read:[]},visited:['atrium']});
  assert.ok(joinCharts({day:many('ring'),night:many('star'),far:null},['atrium']).pins.length<=PIN_MAX);assert.deepEqual(joinCharts({},['atrium']).pins,[]);
});
test('v5.0: at night the sheet shows where the day\'s shards were found, and only those not picked up again',()=>{
  const chart=sanitizeChart({v:1,seen:{garden:fullMask(WORLD.garden)}},['garden']),night=fallNight(sanitizeSave({gems:['garden:0','garden:1'],seals:['leaf','tide'],visited:['garden']}));
  const lit=save=>{const a=ink();drawAtlas(a.rect,{chart,save});return [...a.px.values()].filter(c=>c===INK.lit).length;};
  const bare=lit({...night,past:{...night.past,gems:[]}});assert.equal(lit(night)-bare,4);assert.equal(lit({...night,gems:['garden:0']})-bare,2);
});
test('(v6.7) names that would run into each other give way, over their own room or not at all',()=>{
  const L=layoutOf(),a=L.silverhall,b=L.canopy,c=sanitizeChart({v:1,seen:{silverhall:0,canopy:0}},['silverhall','canopy']);walk(c,'silverhall',889);walk(c,'canopy',60);
  const at=(id,mid)=>{const [x,y]=nameAt(c,defaultSave('day'),id,mid,24),q=L[id];return {x,y,half:24,lo:q.x,hi:q.x+q.w};};
  const N=[at('silverhall',a.x+a.w-9),at('canopy',b.x+9)],was=N[0].x;assert.ok(Math.abs(N[0].x-N[1].x)<48,'side by side they would');spread(N,10);
  assert.equal(N[0].x,was);assert.ok(N[1].x-N[0].x>=51&&N[1].x<=b.x+b.w);
  assert.equal(spread([{x:50,y:9,half:20,lo:0,hi:90},{x:52,y:9,half:20,lo:40,hi:60}],10)[1].x,null);assert.equal(spread([{x:50,y:9,half:20,lo:0,hi:90},{x:52,y:30,half:20,lo:40,hi:60}],10)[1].x,52);
});
test('(v6.7) the way from the well down into the archive is on the sheet only once the light has come',()=>{
  const seen={archive:fullMask(WORLD.archive),dawnwell:fullMask(WORLD.dawnwell)},chart=sanitizeChart({v:1,seen},Object.keys(seen)),save=defaultSave('day');
  const n=works=>{const a=ink();drawAtlas(a.rect,{chart,save:{...save,works}});return [...a.px.values()].filter(c=>c===INK.way).length;};assert.ok(n(['dawnwell:light'])>n([]));
});
