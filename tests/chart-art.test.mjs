// v5.15 (docs/decisions/0059): the sheet of the map, its washes and the title. How they look is judged by eye; here is what must hold.
import test from 'node:test';import assert from 'node:assert/strict';
import { WASH, toneAt, greatAt, vellum, border } from '../chart-art.js';
import { TITLE, title } from '../title-art.js';
import { MAP, INK, layoutOf } from '../atlas.js';
import { regionOf } from '../regions.js';
import { WORLD, FLOOR } from '../world.js';
const light=c=>(.299*(c>>16)+.587*(c>>8&255)+.114*(c&255))/255,F=Math.round(FLOOR/MAP.scale);
test('every region has its wash, no two alike, and none as bright as a floor or a mark',()=>{
  const used=new Set(Object.values(WORLD).map(regionOf));for(const r of used)assert.equal(WASH[r]?.length,4,r);
  assert.equal(new Set(Object.values(WASH).map(w=>w[1])).size,Object.keys(WASH).length);
  for(const [r,w] of Object.entries(WASH)){for(const c of w)assert.ok(light(c)<light(INK.floor)-.03,`${r} ${c.toString(16)}`);assert.ok(light(w[0])<light(w[1])&&light(w[1])<light(w[2])&&light(w[2])<light(w[3]),r);}
});
test('each room is drawn as its region is built, whole and always the same',()=>{
  const L=layoutOf();
  for(const [id,room] of Object.entries(WORLD)){
    const g=greatAt(id,room),mid=g===null?null:Math.round(g/MAP.scale),seen=new Set();
    for(let y=0;y<L[id].h;y++)for(let x=0;x<L[id].w;x++){const t=toneAt(id,regionOf(room),x,y,F,room.seed,mid);assert.ok(t>=0&&t<=3&&Number.isInteger(t),`${id} ${t}`);assert.equal(t,toneAt(id,regionOf(room),x,y,F,room.seed,mid));seen.add(t);}
    assert.ok(seen.has(1)&&seen.has(2),`${id}: ${[...seen]}`);assert.equal(seen.has(3),mid!==null,`${id}: its great thing`);
    if(g!==null)assert.ok(g>0&&g<room.width,id);
  }
});
test('the vellum comes round without a seam, and stays darker than all that is drawn on it',()=>{
  for(let i=0;i<256;i+=5){assert.equal(vellum(i,3),vellum(i+256,3));assert.equal(vellum(9,i),vellum(9,i-256));}
  for(let y=0;y<256;y+=3)for(let x=0;x<256;x+=3)assert.ok(light(vellum(x,y))<.16);
});
test('the border and the title keep to their boxes, in whole px',()=>{
  const inside=(w,h)=>(x,y,a,b)=>assert.ok([x,y,a,b].every(Number.isInteger)&&x>=0&&y>=0&&x+a<=w&&y+b<=h,`${x},${y} ${a}x${b} in ${w}x${h}`);
  for(const [w,h] of [[60,60],[159,70],[320,152]])for(const worn of [true,false])border(inside(w,h),w,h,worn);
  title(inside(TITLE.w,TITLE.h));
});
test('no name lies on a passage of the sheet, and none on another room', async () => {
  const {nameAt,layoutOf,sanitizeChart,fullMask,drawAtlas,INK}=await import('../atlas.js');const {WORLD,defaultSave}=await import('../world.js');
  const all=Object.keys(WORLD),chart=sanitizeChart({v:1,laid:2,seen:Object.fromEntries(all.map(i=>[i,fullMask(WORLD[i])]))},all),save=defaultSave('far'),L=layoutOf(),ways=[];
  drawAtlas((x,y,w,h,c)=>{if(c===INK.way)ways.push([x+1,y+1]);},{chart,save,part:'ground'});assert.ok(ways.length>50);
  for(const id of all){
    const b=L[id],half=(WORLD[id].name||id).length*2.6+3,[m,foot]=nameAt(chart,save,id,b.x+b.w/2,half);
    assert.ok(!ways.some(([x,y])=>y>foot-9&&y<Math.min(foot,b.y)+1&&Math.abs(x-m)<half&&foot===b.y),`${id}: its name lies on a passage`);
    for(const [i,r] of Object.entries(L))if(i!==id&&r.y===b.y)assert.ok(!(m>r.x&&m<r.x+r.w),`${id}: its name stands over ${i}`);
  }
});
