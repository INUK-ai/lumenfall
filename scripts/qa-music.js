// The pieces that are files (v6.4), checked without ears: every one decoded by the browser that will play it, then played by the game's own
// player through the game's own buses, and measured there. What this cannot tell: whether a piece is good, or how it sits on a real speaker.
(async()=>{
  const { GardenAudio }=await import('/audio.js'),{ PLAYS, closeLoop }=await import('/jukebox.js'),{ LEVEL }=await import('/music.js');
  const RATE=44100,results=[],check=(name,condition,evidence)=>results.push({name,pass:!!condition,evidence});
  const man=await(await fetch('/audio/manifest.json')).json(),credits=await(await fetch('/audio/CREDITS.md')).text(),dec=new OfflineAudioContext(2,1,RATE);
  const PART=+new URLSearchParams(location.search).get('part')||0,ids=Object.keys(man.pieces).filter((_,i)=>!PART||i%3===PART-1);
  const buffers={},bytes={};
  for(const id of ids){bytes[id]=0;await Promise.all(Object.values(man.pieces[id].stems).map(async s=>{const raw=await(await fetch('/audio/'+s.file)).arrayBuffer();bytes[id]+=raw.byteLength;buffers[s.file]=await dec.decodeAudioData(raw);}));}
  const measure=x=>{let peak=0,sum=0;for(const v of x){const a=Math.abs(v);if(a>peak)peak=a;sum+=v*v;}return {peak,rms:Math.sqrt(sum/x.length)};};
  const N=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],WHITE=['C','D','E','F','G','A','B'];
  const inKey=(x,n,names)=>{let on=0,all=0;for(let midi=36;midi<84;midi++){const f=440*Math.pow(2,(midi-69)/12),c=2*Math.cos(2*Math.PI*f/RATE);let a=0,b=0;for(let i=0;i<n;i++){const s=x[i]+c*a-b;b=a;a=s;}const e=a*a+b*b-c*a*b;all+=e;if(names.includes(N[midi%12]))on+=e;}return on/all;};
  const jump=(x,a=0,b=x.length)=>{let d=0;for(let i=Math.max(1,a);i<b;i++)d=Math.max(d,Math.abs(x[i]-x[i-1]));return d;};
  // the files
  const facts={},bad=[];
  for(const id of ids)for(const [name,s] of Object.entries(man.pieces[id].stems)){
    const b=buffers[s.file],song=name.startsWith('voice');if(!song)closeLoop(b,man.pieces[id].pad,man.pieces[id].seconds);const x=b.getChannelData(0),L=Math.round(man.pieces[id].seconds*RATE),P0=Math.round(man.pieces[id].pad*RATE);
    const f={over:b.length-s.samples,ch:b.numberOfChannels,seam:+Math.abs(song?x[x.length-1]:x[P0+L-1]-x[P0]).toFixed(4),key:+inKey(x,RATE*8,id==='dawn'?['D','E','F#','G','A','B','C#']:WHITE).toFixed(3),peak:+measure(x).peak.toFixed(2)};facts[id+'-'+name]=f;
    if(!(Math.abs(f.over)<=1024&&f.ch===(song?1:2)&&b.length>=L-1&&f.seam<=(song?.002:jump(x))&&f.key>(id==='nest'?.8:id==='toll'||id==='ian'||id==='beacon'?.84:.9)&&f.peak<.8&&credits.includes('audio/'+s.file)))bad.push([id,name,f]);
  }
  check('every part of every piece decodes to its own length, closes its loop, keeps to its scale and is in CREDITS',!bad.length,bad.length?bad:facts);
  if(!PART||PART===1)check('what is fetched first is no more than it was before the lands had their own (1.9 MB), and one piece is under 1.25 MB (a fight has three parts)',Object.values(bytes).every(b=>b<1.25e6)&&(bytes.home||0)<1.2e6,bytes);
  // the game's player
  const play=async(state,seconds,then,at=0)=>{
    const ctx=new OfflineAudioContext(2,Math.ceil(RATE*seconds),RATE),a=new GardenAudio();a.music.state=state;a.attach(ctx);a.enabled=true;
    const box=a.music.box;box.max=9;for(const id of ids){box.pieces.set(id,{id,seconds:man.pieces[id].seconds,pad:man.pieces[id].pad,stems:man.pieces[id].stems,status:'ready',buffers:Object.fromEntries(Object.entries(man.pieces[id].stems).map(([n,s])=>[n,buffers[s.file]])),at,run:null,used:0,retry:0});}
    box.resolve();if(then)then(a,ctx,box);
    const out=await ctx.startRendering();return {x:out.getChannelData(0),y:out.getChannelData(1),box};
  };
  const level={},states=Object.keys(PLAYS).filter(s=>ids.includes(PLAYS[s].piece));let loud=0,quiet=1;
  for(const st of states){const {x}=await play(st,14),m=measure(x.subarray(RATE*2));level[st]=[+m.peak.toFixed(4),+m.rms.toFixed(4)];loud=Math.max(loud,m.peak);quiet=Math.min(quiet,m.rms);}
  check('every mood is heard, and stays under the effects (peak at most 0.017 against their 0.02 and more)',quiet>.0008&&loud<=.017&&states.every(s=>level[s][0]>=.004),level);
  // a step no larger than the piece itself makes: doors, stages and the pause make no click
  const A=states[0],B=states.find(s=>PLAYS[s].piece!==PLAYS[A].piece);
  const still=Math.max(jump((await play(A,5)).x),jump((await play(B,5)).x));
  const turned=await play(A,7,(a,ctx)=>{for(const [t,s] of [[1,B],[1.3,A],[1.5,B],[3.6,A]])ctx.suspend(t).then(()=>{a.mood(s);ctx.resume();});ctx.suspend(5.2).then(()=>{a.pause(true);ctx.resume();});});
  check('a door crossed three times in half a second, and the pause, make no click',jump(turned.x)<=still*2+.0006,{still:+still.toFixed(5),turned:+jump(turned.x).toFixed(5)});
  // the loop's own seam, and the melody that sings one pass and rests the next
  const id=ids[0],P=man.pieces[id],st=states.find(s=>PLAYS[s].piece===id&&PLAYS[s].mix.voice)||states.find(s=>PLAYS[s].piece===id),end=P.seconds;
  const seam=await play(st,8,(a,ctx,box)=>{for(let t=1;t<8;t++)ctx.suspend(t).then(()=>{box.tick();ctx.resume();});},end-4);
  // the notes that code plays hand over to the files at the bar line: never a hole, never two at full strength
  if(ids.includes('home')){
    const both=async st=>{const ctx=new OfflineAudioContext(1,RATE*8,RATE),a=new GardenAudio(),box=a.music.box;a.music.state=st;a.attach(ctx);a.enabled=true;a.music.base=0;a.music.next=0;a.music.schedule(.01);
      const P=man.pieces.home;ctx.suspend(.2).then(()=>{box.pieces.set('home',{id:'home',seconds:P.seconds,pad:P.pad,stems:P.stems,status:'ready',buffers:Object.fromEntries(Object.entries(P.stems).map(([n,s])=>[n,buffers[s.file]])),at:0,run:null,used:0,retry:0});box.resolve();ctx.resume();});
      for(let t=1;t<8;t++)ctx.suspend(t).then(()=>{box.tick();ctx.resume();});const x=(await ctx.startRendering()).getChannelData(0),out=[];for(let i=0;i+RATE/2<=x.length;i+=RATE/2)out.push(+measure(x.subarray(i,i+RATE/2)).rms.toFixed(5));return out;};
    const day=await both('day'),dark=await both('sleep'),low=v=>Math.min(...v.slice(3,12)),high=v=>Math.max(...v);
    check('the files take over from the notes that code plays without a hole',low(day)>high(day)*.12&&low(dark)>high(dark)*.12,{day,dark});
  }
  check('the bar line where the loop begins again makes no click',jump(seam.x,RATE*3.5|0,RATE*4.6|0)<=still*2+.0006,{at:+jump(seam.x,RATE*3.5|0,RATE*4.6|0).toFixed(5)});
  if(P.stems.voice){
    const songs=async pass=>{let n=0;await play(st,2,(a,ctx,box)=>{ctx.suspend(1).then(()=>{n=box.pieces.get(id).run.songs.length;ctx.resume();});},end*pass+1);return n;};
    const sung=[await songs(0),await songs(1),await songs(2)];check('a melody sings one pass and rests the next',sung.join()==='1,0,1',sung);
  }
  // the warnings: in the band a warning is made of, it must stand over the loudest the piece has there
  const TELLS={boss1:['boss-ring-tell'],boss2:['boss-ring2-tell','boss-shard-tell','boss-orb-tell'],boss3:['boss-ring-tell','boss-root-tell','boss-shard-tell','boss-orb-tell','boss-roll-tell'],duel:['duel-fold-high'],duel2:['duel-fold-high','duel-fold-back'],duel3:['duel-fold-high','duel-fold-back','duel-fold-beacon','duel-fold-late'],
    'zone-bell':['hang-tell','foe-windup'],'zone-root':['mole-tell','foe-windup'],'zone-water':['skim-tell','foe-windup'],sky:['glass-tell','foe-windup'],'sky-trial':['sky-chime-0','sky-chime-4'],day:['foe-windup','foe-leap-tell'],salt:['foe-windup'],mint:['foe-windup'],dawn:['foe-windup'],'zone-shade':['bird-sees','walker-wakes'],nest1:['mother-draw','mother-shake'],nest2:['mother-draw','mother-shake'],nest3:['mother-draw','mother-shake'],'zone-tower':['beam-heat'],hollow1:['hollow-winds','beam-heat'],hollow2:['hollow-winds','beam-heat'],hollow3:['hollow-winds','beam-heat']};
  const F=Array.from({length:40},(_,k)=>70*Math.pow(70,k/39)),W=Math.round(RATE*.12),spectrum=(x,at)=>F.map(f=>{const c=2*Math.cos(2*Math.PI*f/RATE);let a=0,b=0;for(let i=0;i<W;i++){const s=x[at+i]*(.5-.5*Math.cos(2*Math.PI*i/W))+c*a-b;b=a;a=s;}return a*a+b*b-c*a*b;});
  const over={},heard=[],dress={files:{},notes:{}},need=new Set(states.flatMap(s=>TELLS[s]||[])),grab=async f=>dec.decodeAudioData(await(await fetch('/audio/'+f)).arrayBuffer());   // the warnings as they are heard: on the recordings
  await Promise.all([...Object.entries(man.sfx).filter(([k])=>need.has(k)).map(async([k,e])=>{dress.files[k]={takes:await Promise.all(e.files.map(grab)),gain:e.gain,fixed:e.fixed};}),...Object.entries(man.notes).map(async([k,l])=>{dress.notes[k]=await Promise.all(l.map(async n=>({f:n.f,buffer:await grab(n.file)})));})]);
  for(const st of states.filter(s=>TELLS[s])){
    const {x}=await play(st,12),top=F.map(()=>0);for(let at=RATE*2;at+W<x.length;at+=W*2)spectrum(x,at).forEach((e,k)=>{if(e>top[k])top[k]=e;});
    for(const id of TELLS[st]){
      const ctx=new OfflineAudioContext(1,RATE,RATE),a=new GardenAudio();a.attach(ctx);a.enabled=true;a.files=dress.files;a.notes=dress.notes;a.play(id);const y=(await ctx.startRendering()).getChannelData(0);
      let best=-99;for(let at=0;at+W<RATE*.6;at+=W>>1)spectrum(y,at).forEach((e,k)=>{best=Math.max(best,10*Math.log10(e/(top[k]+1e-9)));});
      over[st+' '+id]=+best.toFixed(1);heard.push(best);
    }
  }
  if(heard.length)check('every warning stands at least 6 dB over the loudest the music is in some band of its own',heard.every(v=>v>=6),over);
  check('the music still sits where it sat on the bus',LEVEL===.14,LEVEL);
  return {pass:results.every(r=>r.pass),results};
})()
