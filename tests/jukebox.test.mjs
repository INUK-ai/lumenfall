// The pieces that are files (v6.4): what is played when, with a clock made of paper. The faults these look for are Codex's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Jukebox, Line, PLAYS, SINGS, closeLoop } from '../jukebox.js';
import { MIX } from '../music.js';

const man=JSON.parse(readFileSync(new URL('../audio/manifest.json',import.meta.url),'utf8'));
/** An AudioParam that remembers its line, so that a gain can be read at any time. */
class Param{
  constructor(ctx,v=1){this.ctx=ctx;this.v=v;this.e=[];}
  get value(){return this.at(this.ctx.currentTime);}set value(v){this.v=v;this.e=[];}
  at(t){let t0=0,v=this.v;for(const e of this.e){if(e.t<=t){v=e.v;t0=e.t;continue;}return e.ramp?v+(e.v-v)*(t-t0)/(e.t-t0):v;}return v;}
  setValueAtTime(v,t){this.e.push({v,t});this.e.sort((a,b)=>a.t-b.t);}linearRampToValueAtTime(v,t){this.e.push({v,t,ramp:true});}
  cancelScheduledValues(t){this.e=this.e.filter(e=>e.t<t);}                    // (what is left is the last value set: nothing is held for the caller)
}
class Ctx{
  constructor(){this.currentTime=0;this.made=[];}
  node(o={}){return {out:[],connect(x){this.out.push(x);},disconnect(){this.out=[];},...o};}
  createGain(){return this.node({gain:new Param(this)});}
  createBufferSource(){const s=this.node({start:(when=0,offset=0)=>{s.when=when;s.offset=offset;s.playing=true;},stop:()=>{s.playing=false;}});this.made.push(s);return s;}
}
const LIST={home:['bed','top','sleep','voice','voice2'],dawn:['bed','voice'],water:['bed','voice'],bell:['bed','voice'],root:['bed','voice'],toll:['one','two','three']};
const tape=(file='')=>({duration:21,file,length:21,sampleRate:1,numberOfChannels:0,getChannelData:()=>[]});
const wait=()=>new Promise(r=>setImmediate(r));
function box({max=3,grab}={}){
  const ctx=new Ctx(),b=new Jukebox(max),asked=[],list={};
  for(const id in LIST)list[id]={seconds:20,stems:Object.fromEntries(LIST[id].map(n=>[n,{file:id+'/'+n}]))};
  b.attach(ctx,ctx.node());b.shelf(list,file=>{asked.push(file);return grab?grab(file):Promise.resolve(tape(file));});
  const go=(s,step=.2)=>{const end=ctx.currentTime+s;while(ctx.currentTime<end-1e-9){ctx.currentTime=Math.min(end,ctx.currentTime+step);b.tick();}};
  return {b,ctx,asked,go,run:id=>b.pieces.get(id).run,loops:()=>ctx.made.filter(s=>s.loop&&s.playing)};
}

test('every mood of the game has a piece, every part it names is a file, and code can play it too',()=>{
  assert.deepEqual(Object.keys(PLAYS).sort(),Object.keys(MIX).sort());
  for(const [s,P] of Object.entries(PLAYS)){const m=man.pieces[P.piece];assert.ok(m,s);for(const k in P.mix)if(k==='voice')assert.ok(m.stems.voice,s);else assert.ok(m.stems[k],s+' '+k);}
  for(const [id,m] of Object.entries(man.pieces)){
    assert.ok(Math.abs(m.seconds-m.bars*m.beats*60/m.bpm)<.012,id);
    for(const [n,s] of Object.entries(m.stems))assert.ok(existsSync(new URL('../audio/'+s.file,import.meta.url)),id+n);
    for(const n of SINGS[id]||[])if(n)assert.ok(m.stems[n],id+' sings '+n);
  }
});
test('no two lands share a home note, a metre and a pace, and no melody is in the fights',()=>{
  const lands=['home','water','bell','root','glass','salt','snow','mint'].map(id=>{const m=man.pieces[id];return [m.tonic,m.beats,m.bpm].join();});
  assert.equal(new Set(lands).size,lands.length);
  for(const id of ['ian','toll'])assert.ok(!Object.keys(man.pieces[id].stems).some(n=>n.startsWith('voice')),id);
});
test('only what is wanted is fetched at first, and it starts when it is here',async()=>{
  const {b,asked,run,go}=box();assert.ok(asked.every(f=>f.startsWith('home/')));
  await wait();assert.equal(b.current.id,'home');go(3);assert.ok(run('home').fade.gain.value>.99);assert.ok(asked.every(f=>f.startsWith('home/')));
});
test('a piece that arrives late is not played if it is not wanted any more',async()=>{
  const hold={};const {b,go}=box({grab:f=>f.startsWith('water')?new Promise(r=>{(hold[f]=()=>r(tape()));}):Promise.resolve(tape())});
  await wait();b.set('zone-water');b.set('day');for(const f in hold)hold[f]();await wait();go(1);
  assert.equal(b.current.id,'home');assert.equal(b.pieces.get('water').run,null);
});
test('a door crossed twice turns the same fade round: nothing starts again, the sound never jumps',async()=>{
  const {b,ctx,run}=box();await wait();b.set('zone-water');await wait();ctx.currentTime=4;b.tick();b.set('day');ctx.currentTime=8;b.tick();
  const made=ctx.made.length;b.set('zone-water');const started=ctx.made.length;assert.ok(started>made);
  let last=[run('home').fade.gain.value,run('water').fade.gain.value];
  for(let i=0;i<60;i++){
    ctx.currentTime+=.05;if(i===16)b.set('day');if(i===22)b.set('zone-water');b.tick();
    const v=['home','water'].map(id=>run(id)?.fade.gain.value??0);
    assert.ok(Math.abs(v[0]-last[0])<.13&&Math.abs(v[1]-last[1])<.13,JSON.stringify([i,last,v]));
    const power=v[0]**2+v[1]**2;assert.ok(power>.9&&power<1.1,'power '+power);last=v;
  }
  assert.equal(ctx.made.filter(s=>s.loop).length,ctx.made.slice(0,started).filter(s=>s.loop).length);
});
test('a piece goes on from where it was left, and keeps count of when it sings',async()=>{
  const {b,ctx,go}=box();b.set('zone-bell');await wait();go(27);const p=b.pieces.get('bell');
  b.set('day');await wait();go(3);assert.equal(p.run,null);const left=p.at;assert.ok(left>27&&left<30,String(left));   // (the second pass: a rest)
  go(5);const n=ctx.made.length;b.set('zone-bell');const mine=ctx.made.slice(n);
  assert.ok(Math.abs(mine.find(s=>s.loop).offset-(left-20))<1e-6);assert.ok(mine.every(s=>s.loop),'it came back singing in a pass of rest');
});
test('the melody is started at the bar line, one pass in two; the garden has two tunes',async()=>{
  const {ctx,go}=box();await wait();go(85);
  const songs=ctx.made.filter(s=>!s.loop).map(s=>[Math.round(s.when),s.buffer.file]);
  assert.deepEqual(songs.map(s=>s[1]),['home/voice','home/voice2','home/voice']);assert.deepEqual(songs.map(s=>s[0]),[0,40,80]);
});
test('the stages of a fight are one piece: nothing starts again between them',async()=>{
  const {b,ctx,go,run}=box();b.set('boss1');await wait();go(3);const made=ctx.made.length;
  for(const s of ['boss2','boss3','boss-end']){b.set(s);go(2);}
  assert.equal(ctx.made.length,made);assert.ok(run('toll').stem.three.gain.gain.value<.01);assert.ok(Math.abs(run('toll').stem.one.gain.gain.value-.55)<.01);
});
test('the dawn takes the garden\'s bars over at the same place',async()=>{
  const {b,ctx,go,run}=box();await wait();go(7.3);b.set('dawn');await wait();
  const zero=run('dawn').zero;assert.ok(Math.abs(zero-run('home').zero)<1e-9);assert.ok(ctx.currentTime-zero>6);
});
test('no more than three pieces lie in memory; what sounds and what is next door stays',async()=>{
  const {b,go}=box();await wait();b.beside(['zone-water','zone-bell']);go(.4);await wait();go(.4);await wait();go(.4);
  assert.deepEqual([...b.pieces.values()].filter(p=>p.status==='ready').map(p=>p.id).sort(),['bell','home','water']);
  b.beside(['zone-water','zone-bell','zone-root']);go(1);await wait();assert.equal(b.held(),3);assert.equal(b.pieces.get('root').status,'idle');
  b.set('zone-root');await wait();assert.equal(b.pieces.get('root').status,'ready');assert.equal(b.current.id,'root');go(4);assert.ok(b.held()<=3);
  assert.ok([...b.pieces.values()].every(p=>p.status!=='idle'||p.buffers===null));
});
test('a file that cannot be had: the garden\'s piece stands in, it is not asked for every tick, and it is asked for again later',async()=>{
  let broken=true;const {b,asked,go}=box({grab:f=>f.startsWith('water')&&broken?Promise.reject(new Error('404')):Promise.resolve(tape())});
  await wait();b.set('zone-water');await wait();go(5);assert.equal(b.current.id,'home');
  const n=asked.length;go(10);assert.equal(asked.length,n);broken=false;go(20);await wait();assert.equal(b.current.id,'water');
});
test('nothing can be had: code goes on playing',async()=>{
  const said=[];const {b,go}=box({grab:()=>Promise.reject(new Error('no net'))});b.onstart=on=>said.push(on);await wait();b.set('zone-bell');await wait();go(3);assert.equal(b.current,null);assert.deepEqual(said,[]);
});
test('another context: what the first one played is let go, and what it still fetches is thrown away',async()=>{
  const {b,ctx,loops,go}=box();await wait();go(5);const old=loops();assert.ok(old.length);
  const next=new Ctx();b.attach(next,next.node());assert.ok(old.every(s=>!s.playing));b.resolve();await wait();assert.equal(b.current.id,'home');assert.ok(next.made.length);assert.ok(ctx!==next);
});

// ---- what Codex found in the first writing of it
test('three pieces on the move at once: the power holds',async()=>{
  const {b,ctx,run}=box();await wait();ctx.currentTime=4;b.tick();b.set('zone-water');await wait();ctx.currentTime+=.8;b.tick();b.set('zone-bell');await wait();
  for(let i=0;i<40;i++){ctx.currentTime+=.05;const power=['home','water','bell'].reduce((s,id)=>s+(run(id)?.fade.gain.value??0)**2,0);assert.ok(power>.9&&power<1.1,i+' '+power);b.tick();}
});
test('room for two: a third is not fetched while two are fading, and is fetched as soon as one is over',async()=>{
  const {b,go}=box({max:2});await wait();go(2);b.set('zone-water');await wait();go(.2);b.set('zone-bell');await wait();
  assert.equal(b.held(),2);assert.equal(b.pieces.get('bell').status,'idle');
  for(let i=0;i<20;i++){go(.2);await wait();assert.ok(b.held()<=2);}
  assert.equal(b.current.id,'bell');
});
test('no melody goes on over a fight that is still being fetched, nor stands in for a trial that has none',async()=>{
  let hold;const {b,go,run}=box({grab:f=>f.startsWith('toll')?new Promise(r=>{hold=r;}):Promise.resolve(tape())});
  await wait();go(2);b.set('boss1');go(1);assert.equal(run('home').voice.gain.value,0);assert.ok(run('home').stem.bed.gain.gain.value>.9);assert.ok(hold);b.set('day');go(2);assert.ok(run('home').voice.gain.value>.9);
  const lost=box({grab:f=>f.startsWith('water')?Promise.reject(new Error('404')):Promise.resolve(tape())});await wait();lost.b.pieces.get('toll').status='failed';lost.b.pieces.get('toll').retry=99;lost.b.set('boss1');lost.go(2);assert.equal(lost.run('home').voice.gain.value,0);
});
test('a fade that ended behind a hidden tab leaves the piece where it was last heard',async()=>{
  const {b,ctx,go}=box();await wait();go(3);b.set('zone-water');await wait();ctx.currentTime=70;b.tick();
  const at=b.pieces.get('home').at;assert.ok(at>4&&at<5,String(at));
});
test('the dawn knows the garden\'s place even when another land lay between them',async()=>{
  const {b,go,run,ctx}=box();await wait();go(7);b.set('zone-water');await wait();go(3);const at=b.pieces.get('home').at;b.set('dawn');await wait();
  assert.ok(at>8);assert.ok(Math.abs(ctx.currentTime+.05-run('dawn').zero-at)<1e-6);
});
test('what could not be had is asked for again, wherever it was wanted from',async()=>{
  let down=true;const {b,asked,go}=box({grab:()=>down?Promise.reject(new Error('x')):Promise.resolve(tape())});await wait();b.set('zone-water');await wait();
  down=false;for(let i=0;i<20;i++){go(2);await wait();}assert.equal(b.current.id,'water');
  b.beside(['zone-bell']);b.pieces.get('bell').status='failed';b.pieces.get('bell').retry=ctxNow(b)+5;go(4);assert.ok(!asked.some(f=>f.startsWith('bell')));go(3);await wait();assert.equal(b.pieces.get('bell').status,'ready');
});
const ctxNow=b=>b.now;
test('a line that is turned round half way begins where it is, and one that waits holds its value',()=>{
  const c=new Ctx(),p=new Param(c),l=new Line(p,1);l.to(0,1.6,0);c.currentTime=.8;l.to(1,.4,.8,1.2);
  assert.ok(Math.abs(p.at(.81)-.5)<.02);assert.ok(Math.abs(p.at(1.19)-.5)<.02);assert.equal(p.at(1.6),1);
});
test('the end of a loop is turned over into the moment before its beginning',()=>{
  const x=Float32Array.from({length:8000},(_,i)=>Math.sin(i*.05)+(i>5000?.4:0)),b={sampleRate:1000,length:8000,numberOfChannels:1,getChannelData:()=>x},first=x[1000],before=x[999];
  closeLoop(b,1,5);assert.ok(Math.abs(x[5999]-before)<1e-6);assert.ok(Math.abs(x[5999]-first)<.06);assert.equal(x[6000],Math.fround(Math.sin(300)+.4));
});
test('left for another before its first bar line: the notes of the code step aside for that one, not later',async()=>{
  const told=[];const {b,ctx,run,go}=box();b.lead=id=>id==='home'?{when:3.2,at:0}:null;b.onstart=(on,at)=>told.push([on,+at.toFixed(2)]);
  await wait();assert.deepEqual(told,[[true,3.2]]);ctx.currentTime=.3;b.set('zone-water');await wait();
  assert.equal(told.length,2);assert.equal(told[1][0],true);assert.ok(told[1][1]<.5,JSON.stringify(told));go(3);assert.ok(run('water').fade.gain.value>.99);
});
test('and for its twin: that one waits for the same bar line',async()=>{
  const {b,ctx,run}=box();b.lead=()=>({when:3.2,at:0});await wait();ctx.currentTime=.3;b.set('dawn');await wait();
  assert.equal(run('dawn').from,3.2);assert.ok(Math.abs(run('dawn').zero-3.2)<1e-9);
});
test('one take that cannot be had does not silence the others, and a few files are asked for at a time',async()=>{
  const {GardenAudio}=await import('../audio.js'),was=globalThis.fetch,tries={};let open=0,most=0;
  const list={sfx:{foot:{files:['a1','a2','a3'],gain:1},hit:{files:['h1','h2'],gain:1}},notes:{bar:[{file:'n1',f:300},{file:'n2',f:400},{file:'n3',f:500}]},pieces:{}};
  globalThis.fetch=async u=>{const f=String(u).split('/').pop();if(f==='manifest.json')return {ok:true,json:async()=>list};tries[f]=(tries[f]||0)+1;most=Math.max(most,++open);await new Promise(r=>setTimeout(r,5));open--;return f==='a2'||f==='n2'||f==='h1'&&tries[f]<2?{ok:false}:{ok:true,arrayBuffer:async()=>f};};
  try{const a=new GardenAudio();a.ctx={decodeAudioData:async f=>f};await a.load();
    assert.deepEqual(a.files.foot.takes.sort(),['a1','a3']);assert.deepEqual(a.files.hit.takes.sort(),['h1','h2']);assert.equal(a.notes.bar.length,2);assert.equal(tries.a2,2);assert.ok(most<=6,String(most));
  }finally{globalThis.fetch=was;}
});
