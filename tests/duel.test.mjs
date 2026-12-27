// The duel's rules, played by the four bots of docs/decisions/0010 (tests/duel-bots.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDuel, stepDuel, resetDuel, setRules, choose, cueing, hurting, CUT, m3Gate, inRange, swingReady, weight, nextMisses, DUEL_LATE } from '../duel.js';
import { DUEL_RULES, DUEL_LAYERS, DUEL_HEAVY, DUEL_SWAY } from '../world.js';
import { BEACON, FLOOR, play, cueBot, turnMash, fixedMash, homeThumb, chaseThumb, learner, dodger } from './duel-bots.mjs';

test('the bot that reads the cue opens all three layers on every night',()=>{
  for(const rules of ['gentle','normal','harsh'])for(const seed of [1,2,3,4,5]){
    const n=play(rules,cueBot,120,{seed});
    assert.ok(n.won,`${rules} seed ${seed}: not won (${n.peel} layers, ${n.hit} hits, ${n.beacon} beacon)`);
    assert.equal(n.out,0,`${rules} seed ${seed}: the beacon went out`);
    if(rules==='normal')assert.ok(n.hit<=1,`normal seed ${seed}: ${n.hit} hits`);
  }
});
test('a perfect duel is about half a minute without its words (the balance bot: ~32 s with 7.5 s of words)',()=>{
  const times=[1,2,3,4,5].map(seed=>play('normal',cueBot,120,{seed}).t);
  const mean=times.reduce((a,b)=>a+b)/times.length;
  assert.ok(mean>12&&mean<40,`mean ${mean.toFixed(1)} s (${times.map(t=>t.toFixed(1)).join(', ')})`);
});
test('turning and mashing can win, but it spends more of his moves than reading the cue',()=>{
  let cue=0,mash=0;
  for(const seed of [1,2,3,4,5]){cue+=play('normal',cueBot,120,{seed}).folds.length;mash+=play('normal',turnMash,240,{seed}).folds.length;}
  assert.ok(mash>cue,`mash ${mash} folds, cue ${cue}`);
});
test('turning and mashing (eight phases of the press in each seed) is hit twice or more, or takes half as long again (the balance bot)',()=>{
  for(const rules of ['gentle','normal','harsh']){
    const cue=[1,2,3,4,5,6,7,8].map(seed=>play(rules,cueBot,240,{seed}));
    const mash=[];for(const seed of [1,2,3,4,5,6,7,8])for(let p=0;p<8;p++)mash.push(play(rules,turnMash,240,{seed,phase:p*DUEL_RULES[rules].whiff/8}));
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,ct=avg(cue.map(r=>r.t)),won=mash.filter(r=>r.won),mt=avg(won.map(r=>r.t)),mh=avg(mash.map(r=>r.hit));
    assert.ok(avg(cue.map(r=>r.hit))<=1,rules+': the cue bot is hit');
    assert.ok(mh>=2||mt>=1.5*ct,`${rules}: mashing ${mh.toFixed(1)} hits, ${mt.toFixed(1)} s against ${ct.toFixed(1)} s`);
  }
});
test('a blade held one way never parries his charge from behind',()=>{
  for(const seed of [1,2,3,4,5,6,7,8]){
    const n=play('normal',fixedMash,120,{seed});
    for(const p of n.parries)assert.ok(p.front>CUT.back,'parried from behind');      // (the design bot: read where he was as the blade met him)
    // its M2 parries (if any) are only the ones whose last charge came at its face
  }
});
test('only dodging: no parry in 90 s, and the duel does not end',()=>{
  for(const rules of ['gentle','normal','harsh']){
    const n=play(rules,dodger,90,{seed:3});
    assert.equal(n.parry,0);assert.equal(n.peel,0);assert.ok(!n.won);
  }
});
test('three M3 let through put the beacon out (two on the harsh night)',()=>{
  for(const [rules,steps] of [['gentle',3],['normal',3],['harsh',2]]){
    const d=createDuel({rules,beacon:BEACON,seed:2,layers:[{moves:['m3'],opens:'m3'}],firstRest:.5});
    const n=play(rules,()=>({x:340,facing:1,cut:false}),60,{duel:d,hx:340,keepOut:true});   // (160 px out: inside every night's M3 gate, out of its path)
    assert.ok(n.out>=1,`${rules}: never out (${n.beacon} steps)`);
    assert.equal(n.beacon,steps,`${rules}: ${n.beacon} steps before it went out`);
  }
});
test('each M3 ends in exactly one of parry, block or a step of the beacon',()=>{
  for(const bot of [cueBot,turnMash,dodger,(d,h)=>({x:BEACON[0]+(d.side||1)*24,facing:-(d.side||1),cut:false})])for(const seed of [1,2,3]){
    const d=createDuel({rules:'normal',beacon:BEACON,seed,layers:[{moves:['m1','m2','m3'],opens:'m3'}],firstRest:.5});
    const n=play('normal',bot,60,{duel:d,keepOut:true});
    const m3=n.folds.filter(m=>m==='m3').length,ended=n.parries.filter(p=>p.move==='m3').length+n.block+n.beacon;
    assert.ok(ended===m3||ended===m3-1,`${m3} M3, ${ended} outcomes`);      // (the last may still be on its way)
  }
});
test('his touch hurts only while he charges',()=>{
  for(const seed of [1,2,3]){const n=play('normal',fixedMash,90,{seed});for(const h of n.hits)assert.ok(h.leg==='charge'||h.leg==='charge2');}
  const d=createDuel({beacon:BEACON});assert.equal(hurting(d),false);
});
test('the selector: never a move three times in a row in a long sample, never M3 out of reach',()=>{
  const d=createDuel({rules:'normal',beacon:BEACON,seed:9,layers:[{moves:['m1','m2','m3'],opens:'m3'}],firstRest:.5});
  const n=play('normal',dodger,300,{duel:d,keepOut:true});
  const h=d.history;assert.ok(h.length>40,`${h.length} moves`);
  for(let i=2;i<h.length;i++)assert.ok(!(h[i]===h[i-1]&&h[i]===h[i-2]),`three ${h[i]} at ${i}`);
  for(const e of d.log)assert.ok(e.active[0]>e.at,'a window before its fold');
  const far=createDuel({beacon:BEACON,layers:[{moves:['m3'],opens:'m3'}]});
  assert.equal(choose(far,{hx:740,hy:FLOOR}),null);assert.equal(choose(far,{hx:520,hy:FLOOR}),'m3');
  const one=createDuel({layers:[{moves:['m1'],opens:'m1'}]});one.history=['m1','m1','m1'];
  assert.equal(choose(one,{hx:500,hy:FLOOR}),'m1','a layer of one move is never left with nothing');
});
test('a cut while he circles pushes him back once per move: no fold begins, his rest runs on, nothing opens',()=>{
  const d=createDuel({rules:'normal',beacon:BEACON,seed:4});d.phase='fight';d.leg='rest';d.timer=2;d.x=500;d.y=250;
  const k={hx:480,hy:FLOOR,facing:1,cut:1,dodge:false,safe:false};
  const ev=stepDuel(d,1/60,k);
  assert.deepEqual(ev.map(e=>e.type),['nudge']);assert.equal(d.leg,'rest');assert.ok(Math.abs(d.timer-(2-1/60))<1e-9,'the rest was cut short');assert.ok(d.x>500);
  d.x=500;assert.deepEqual(stepDuel(d,1/60,{...k,cut:2}).map(e=>e.type),[],'a second nudge in the same move');
  const n=play('normal',(d,h)=>({x:d.x,facing:Math.sign(d.x-h.x)||1,cut:!cueing(d)}),20,{duel:createDuel({rules:'normal',beacon:BEACON,seed:4})});
  assert.ok(n.nudge>0);assert.equal(n.peel,0);assert.ok(n.nudge<=n.folds.length+1,'more than one nudge in a move');
});
test('a change of night waits for the move to end; the beacon keeps what it lost',()=>{
  const d=createDuel({rules:'normal',beacon:BEACON});
  d.phase='fight';d.leg='fold';d.move='m1';d.beacon=2;
  setRules(d,'gentle');stepDuel(d,1/60,{hx:470,hy:FLOOR,facing:1,cut:-1});
  assert.equal(d.rules,'normal','changed inside a move');
  d.leg='rest';d.move=null;d.timer=5;stepDuel(d,1/60,{hx:470,hy:FLOOR,facing:1,cut:-1});
  assert.equal(d.rules,'gentle');assert.equal(d.beacon,2);assert.equal(d.R,DUEL_RULES.gentle);
  // (Codex) gentle asked for, then the ordinary night again before the move ended: the ordinary night stays
  const e=createDuel({rules:'normal',beacon:BEACON});e.phase='fight';e.leg='fold';e.move='m1';
  setRules(e,'gentle');setRules(e,'normal');e.leg='rest';e.move=null;e.timer=5;stepDuel(e,1/60,{hx:470,hy:FLOOR,facing:1,cut:-1});
  assert.equal(e.rules,'normal');assert.equal(e.pending,null);
});
test('M3 is cast only where a walk from rest reaches its path before he does (Codex: acceleration 1500, run 150)',()=>{
  for(const name of ['gentle','normal','harsh']){
    const R=DUEL_RULES[name],gate=m3Gate(R),across=R.m3Reach*Math.sqrt(1-.34*.34);
    // walk it: from the gate's edge, at rest, toward the beacon; he folds at once at his start point and comes down its slope
    let x=gate,v=0,t=0,blocked=false;const total=R.fold+R.m3;
    for(;t<=total+1e-9;t+=1/600){
      const his=t<R.fold?across:across*(1-(t-R.fold)/R.m3);   // his distance from the beacon along the floor
      if(x<=Math.max(12,his)+1e-6){blocked=true;break;}
      v=Math.min(150,v+1500/600);x-=v/600;
    }
    assert.ok(blocked,`${name}: from ${gate.toFixed(1)} px the keeper does not reach his path in time`);
    const d=createDuel({rules:name,beacon:BEACON});
    assert.ok(inRange(d,'m3',{hx:BEACON[0]+gate-1,hy:FLOOR}));assert.ok(!inRange(d,'m3',{hx:BEACON[0]-gate-2,hy:FLOOR}));
  }
});
test('a loss replays from the first layer with the beacon whole',()=>{
  const d=createDuel({rules:'harsh',beacon:BEACON});d.layer=2;d.beacon=0;d.phase='fight';d.history=['m1','m2'];
  resetDuel(d);assert.equal(d.layer,0);assert.equal(d.beacon,DUEL_RULES.harsh.beacon);assert.equal(d.phase,'intro');assert.deepEqual(d.history,[]);
});
test('the meeting: one layer of M1; a parry sends him off, or he goes by himself after three charges',()=>{
  const meet=()=>createDuel({rules:'normal',beacon:null,arena:[12,948],layers:[DUEL_LAYERS[0]],maxCharges:3,firstRest:4,x:700,y:180});
  const won=play('normal',cueBot,40,{duel:meet()});assert.ok(won.won);assert.equal(won.peel,1);
  const gone=play('normal',dodger,60,{duel:meet()});assert.ok(gone.retreat);assert.equal(gone.parry,0);
  assert.ok(!gone.folds.includes('m3')&&!gone.folds.includes('m2'));
});

// (v3.4.1, docs/decisions/0014) strokes that miss one after another grow heavier; his rests vary
test('misses in a row grow heavier up to a limit; a parry or a short wait starts over; never on the gentle night or in the meeting',()=>{
  for(const rules of ['normal','harsh']){
    const d=createDuel({rules,beacon:BEACON}),w=d.R.whiff;
    assert.equal(weight(d),w);assert.ok(Math.abs(weight(d,1)-w*1.35)<1e-9);assert.ok(Math.abs(weight(d,2)-w*1.7)<1e-9);assert.equal(weight(d,3),w*DUEL_HEAVY.max);assert.equal(weight(d,9),w*DUEL_HEAVY.max);
    assert.equal(nextMisses(d,weight(d,1)+.01,false,1),2,'pressed as soon as it is light');
    assert.equal(nextMisses(d,weight(d,1)+DUEL_HEAVY.calm-.01,false,1),2);assert.equal(nextMisses(d,weight(d,1)+DUEL_HEAVY.calm,false,1),0,'waited');
    assert.equal(nextMisses(d,.3,true,2),0,'parried');
    assert.ok(!swingReady(d,w+.01,false,1));assert.ok(swingReady(d,.25,true,5),'a parry always leaves the blade light');
  }
  for(const d of [createDuel({rules:'gentle',beacon:BEACON}),createDuel({rules:'harsh',beacon:null,haste:false})]){
    assert.equal(weight(d,9),d.R.whiff);assert.equal(nextMisses(d,d.R.whiff,false,3),0);
  }
});
test('his rests vary by 15% at most either way, and nothing a player answers to does: the folds keep their length',()=>{
  for(const rules of ['gentle','normal','harsh']){
    const d=createDuel({rules,beacon:BEACON,arena:[272,728],x:640,y:200,seed:3,firstRest:1}),R=d.R,rests=[];d.layer=2;let leg='',fold=0,folds=0,was=false,lates=0;
    for(let i=0;i<240*60;i++){
      stepDuel(d,1/60,{hx:470,hy:FLOOR,facing:1,cut:-1,dodge:false,safe:true});d.beacon=R.beacon;
      if(d.leg!==leg){
        if(d.leg==='rest'&&d.history.length&&leg!=='')rests.push(d.timer);
        if(leg==='fold'){folds++;const late=was?DUEL_LATE:0;lates+=was?1:0;assert.ok(Math.abs(fold/60-R.fold-late)<=2/60,`${rules}: a fold of ${(fold/60).toFixed(2)} s`);}
        fold=0;leg=d.leg;was=d.late;
      }
      if(d.leg==='fold')fold++;
    }
    assert.ok(lates>=3&&lates<folds/4,`${rules}: ${lates} held folds of ${folds}`);
    assert.ok(folds>20&&rests.length>20,`${rules}: ${folds} folds, ${rests.length} rests`);
    const lo=Math.min(...rests),hi=Math.max(...rests);
    assert.ok(lo>=R.rest*(1-DUEL_SWAY)-1e-9&&hi<=R.rest*(1+DUEL_SWAY)+1e-9,`${rules}: rests of ${lo.toFixed(2)} to ${hi.toFixed(2)} s`);
    assert.ok(hi-lo>R.rest*DUEL_SWAY,`${rules}: the rests do not vary`);
  }
});
test('a thumb that only mashes, by the beacon or after him, wins at most one first try in five; who is learning him loses next to nothing (the balance bot)',()=>{
  const first=(rules,make,ready)=>{let won=0,n=0;for(let seed=1;seed<=20;seed++)for(let p=0;p<4;p++){n++;if(play(rules,make(seed*31+p),240,{seed,firstTry:true,ready}).won)won++;}return 100*won/n;};
  const flat=(d,since,parried)=>swingReady(d,since,parried);          // the blade of v3.4.0
  for(const rules of ['normal','harsh']){
    for(const [name,make] of [['home',homeThumb],['chase',chaseThumb]]){const w=first(rules,make);assert.ok(w<=20,`${rules} ${name}: won ${w.toFixed(0)}%`);}
    const was=first(rules,learner,flat),now=first(rules,learner);assert.ok(was-now<=5,`${rules} learner: ${was.toFixed(0)}% to ${now.toFixed(0)}%`);
  }
});
