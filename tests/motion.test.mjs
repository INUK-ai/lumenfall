// What is seen of a body between two ticks (v4.0.1): a foot that is down does not slide, nothing turns or falls over in
// one tick, and every rect lies on whole px. The rules (foes.js, bell.js, duel.js) know nothing of any of it.
import test from 'node:test';import assert from 'node:assert/strict';
import { FOLK, MIST, LIFTS, folk, heightOf, poseOf } from '../folk.js';
import { CREATURES, betweenMap, mapRuns, narrowRuns } from '../sprites.js';
import { RAMPS, drawEnemy, drawIan, drawShade, shadeHeight } from '../art.js';
import { drawBellFight } from '../bell-art.js';
import { BELL, createBell, ringingShard, stepBell, stompBeside, stompOn } from '../bell.js';

/** A renderer that only writes down the rects it is given. */
function pen(){
  const rects=[],none=()=>{},take=(x,y,w,h,c)=>{for(const v of [x,y,w,h])assert.ok(Number.isInteger(v),`off the grid: ${[x,y,w,h]}`);if(w>0&&h>0)rects.push([x,y,w,h,c]);};
  return {rects,batch:{style:none,rect:take},fx:{style:none,rect:none,star:none,ring:none,ellipse:none},addLight:none,camera:{x:0,y:0}};
}
const rows=runs=>{const m=new Map();for(let k=0;k<runs.length;k+=4){const y=runs[k+1];if(!m.has(y))m.set(y,new Set());for(let i=0;i<runs[k+2];i++)m.get(y).add(runs[k]+i);}return m;};

test('every figure of mist stands, walks and raises a hand on the ground, in the tones of the mist',()=>{
  assert.equal(FOLK.length,10);
  for(const who of FOLK){
    const F=folk(who);assert.equal(F.walk.length,F.steps||1);assert.equal(F.lift.length,LIFTS+1);
    for(const f of [...F.stand,...F.walk,...F.lift]){
      const m=rows(f),ys=[...m.keys()];assert.ok(Math.max(...ys)>=-2&&Math.max(...ys)<=-1,`${who}: its feet are on the ground`);
      assert.ok(Math.min(...ys)<=-F.H+3&&Math.min(...ys)>=-F.H-12,`${who}: ${Math.min(...ys)} for ${F.H}`);
      for(let k=3;k<f.length;k+=4)assert.ok(MIST.includes(f[k]));
    }
    if(!F.hand)continue;                                              // (who never raises one in the memories)
    const first=rows(F.lift[0]),up=rows(F.lift[LIFTS]);assert.ok(up.get(F.hand[1])?.has(F.hand[0])||up.get(F.hand[1])?.has(F.hand[0]-1)||up.get(F.hand[1]+1)?.has(F.hand[0]),`${who}: the hand is where it is said to be`);
    assert.ok(F.hand[1]<-F.H*.75,'over its shoulder');assert.ok(first.size>0);
  }
  assert.ok(heightOf('child')<heightOf('elder'));for(const who of ['sera','mir','orin','taren'])assert.ok(heightOf(who)>=42,'the keepers are no smaller than the one who plays');
});
test('a figure that walks keeps the foot that is down where it is',()=>{
  for(const who of ['mir','worker','child','orin'])for(let x=0;x<40;x++){
    const at=n=>new Set([...(rows(poseOf(who,0,{walked:n})).get(-1)||[])].map(v=>v+n)),a=at(x),b=at(x+1);
    assert.ok([...a].some(v=>b.has(v)),`${who} at ${x}`);
  }
});
test('drawn in a room: a vision, one that lingers, one of that night, one far off',()=>{
  for(const [flip,lift,far,ember,walked] of [[false,0,false,false,null],[true,1,false,false,null],[false,.5,true,false,null],[true,0,false,true,null],[false,0,false,false,7.6]]){const r=pen();const n=[];r.fx.rect=(...a)=>{for(const v of a.slice(0,4))assert.ok(Number.isInteger(v));n.push(a);};drawShade(r,'mir',200.4,254,3.3,.7,flip,lift,far,ember,walked);assert.ok(n.length>40);}
  assert.equal(shadeHeight('sera'),heightOf('sera'));
});
const foe=(kind,more)=>({kind,x:300,y:272,hp:3,face:1,state:'walk',timer:0,phase:0,flash:0,vx:0,vy:0,fly:kind==='moth',...more});
test('a beetle walks by the ground it covers',()=>{
  for(const kind of ['ground','shell'])for(const face of [1,-1]){
    const e=foe(kind,{face});let last=null;
    for(let k=0;k<40;k++){
      const r=pen();drawEnemy(r,e,5+k/60);const feet=new Set();for(const [x,y,w,h] of r.rects)if(y+h===272&&y===271)for(let i=0;i<w;i++)feet.add(x+i);
      assert.ok(feet.size>=2,'it stands on something');if(last)assert.ok([...feet].some(v=>last.has(v)),`${kind} slid at step ${k}`);last=feet;e.x+=face;
    }
  }
});
test('the wings beat in three drawings, and go on while it looks and while it rests',()=>{
  for(const state of ['walk','notice','chase','rest']){const e=foe('moth',{state,y:150,timer:.2}),seen=new Set();for(let k=0;k<60;k++){const r=pen();drawEnemy(r,e,9+k/60);seen.add(r.rects.map(q=>q.slice(0,4).join()).join('|'));}assert.ok(seen.size>=3,`${state}: ${seen.size}`);}
  for(const n of ['MOTH','GLOOM']){const m=CREATURES[n+'_M'];assert.equal(m.rows.length,m.h);for(const row of m.rows)assert.equal(row.length,m.w);assert.ok(m.rows.join('').includes('*'),`${n}: its eye`);}
  assert.throws(()=>betweenMap(CREATURES.MOTH_A,CREATURES.GLOOM_A,'X'),/not of one size/);
  const s=mapRuns(CREATURES.MOTH_A,new Proxy({},{get:()=>[1,2]})),n=narrowRuns(s);assert.ok(n.w<s.w&&n.h===s.h&&(s.w-n.w)%2===0);assert.equal(narrowRuns(s),n);
});
test('what turns round passes through a narrow drawing',()=>{
  const e=foe('dart',{y:150});const width=t=>{const r=pen();drawEnemy(r,e,t);return Math.max(...r.rects.map(q=>q[0]+q[2]))-Math.min(...r.rects.map(q=>q[0]));};
  const full=width(1);e.face=-1;assert.ok(width(1+1/60)<full*.75);assert.ok(width(1+4/60)<full*.75);assert.ok(width(1.2)>=full*.9);
});
test('he is thrown in one tick and is seen to go there in ten',()=>{
  const d={x:300,y:150,layer:0,leg:'charge',phase:'fight',move:'m1',face:1,flash:0,timer:.2,R:{fold:.5,m2:[.4,.4]}},mid=t=>{const r=pen();drawIan(r,d,t,{});return r.rects.find(q=>q[4]===0xffe6ad&&q[2]===1&&q[3]===2)[0]+1;};   // (his eye: it is that the rules move)
  let was=mid(4);d.x+=36;d.y-=8;d.flash=.12;let most=0;
  for(let k=1;k<14;k++){const x=mid(4+k/60);most=Math.max(most,Math.abs(x-was));was=x;d.flash=Math.max(0,d.flash-1/60);}
  assert.ok(most<=13,`${most} px in one tick`);assert.equal(Math.round(was),336);
});
test('the bell comes from each pose to the next, on whole px, and the fight is not told',()=>{
  const far={x:470,y:272,facing:1,cut:-1,dodge:true,safe:true},modes=new Set(),BRONZE=RAMPS.TOLL;let drawn=0;
  const run=(d,act)=>{
    let was=null,mode='',plain=createBell({seed:3,stage:d.stage});plain=JSON.stringify({...plain,rng:0});
    for(let k=0;k<60*60&&d.mode!=='won';k++){
      act(d);stepBell(d,1/60,far);modes.add(d.mode);
      const keep=JSON.stringify({...d,rng:0}),r=pen();drawBellFight(r,d,k/60,{});assert.equal(JSON.stringify({...d,rng:0}),keep,'drawing changes nothing of the fight');
      // the body: everything as bronze as it is (the roots, marks and shards are of other colours)
      const B=r.rects.filter(q=>BRONZE.includes(q[4])&&q[3]<=2&&Math.abs(q[0]-d.x)<60&&q[1]>150);if(!B.length)continue;drawn++;
      const y0=Math.min(...B.map(q=>q[1]));if(was!==null&&!d.rings.length)assert.ok(Math.abs(y0-was)<=9,`${mode} to ${d.mode}: its top moved ${y0-was} px in one tick`);was=d.rings.length?null:y0;mode=d.mode;
    }
  };
  run(createBell({seed:3}),d=>{const s=ringingShard(d);if(s&&d.mode==='rest')stompBeside(d,s.x);if(d.mode==='open'&&d.timer<BELL.open-1)stompOn(d,d.x+d.side*BELL.lean,150,260);if(d.stage>0)d.mode='won';});
  run(createBell({seed:3,stage:2}),d=>{if(d.mode==='stuck'&&d.timer<2)stompBeside(d,d.x);if(d.mode==='high'&&d.timer<.5)stompOn(d,d.x,100,260);});
  for(const m of ['open','close','stuck','turn','rise','high'])assert.ok(modes.has(m),m);
  assert.ok(drawn>600,`its bronze was looked at in ${drawn} pictures`);
});
