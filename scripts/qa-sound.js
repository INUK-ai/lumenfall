// Sound, checked without ears (v2.3; v2.5 with the shared bus). Every sound of audio.js is rendered through an
// OfflineAudioContext with the game's own GardenAudio code and buses (room, echo, master, limiter), and its samples are measured: it is not silent, it does not clip, it
// lasts about as long as the code says, and most of its energy lies in the band of pitches the code asks for.
// What this cannot tell: whether it is pleasant, or how it sits against the score on a real speaker.
(async()=>{
  const { GardenAudio }=await import('/audio.js');
  const RATE=44100,results=[],CUE=.02;                              // a cue must peak at least as high as one tone of the score (.08 x .26)
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  // id, seconds until its last tone ends, [lowest, highest] pitch it is built from (Hz)
  // (the band now takes in the noise each sound is given; the fourth number is the tail its room or echo may leave)
  const SOUNDS=[['foe-notice',.17,[392,622],.15],['foe-windup',.28,[146,2200],.15],['foe-lunge',.16,[78,1100],.15],['jump',.13,[260,520],.15],['double',.34,[440,880],.15],['dash',.2,[65,2600],.15],['swing',.13,[50,1800],.15],['whiff',.12,[60,880],.2],['whiff:1',.15,[58,740],.2],['whiff:2',.19,[54,620],.2],['heft',.07,[82,420],.2],['hit',.15,[35,2400],.15],
    ['hurt',.32,[50,1200],.15],['gem',.35,[880,1320],.8],['save',.84,[330,660],1.2],['upgrade',1.9,[294,1174],1.3],['land',.08,[35,420],.15],
    ['kindle',.78,[392,784],1.3],['wake',1.96,[196,784],1.4],['deny',.2,[90,140],.15],['gloom',.4,[180,1400],.15],['bell',3.2,[98,541],1.4],['clink',.23,[940,6000],.15],
    // v5.4 (the sound bot): the opening's two, close and small on purpose
    ['dry-wings',.85,[1200,1600],1.6,.008],['first-spark',1.5,[587,880],1.6,.006],['first-light',1.85,[293,2600],1.6,.006],
    ['memory',1.2,[587,1174],1.4],                                                 // v2.8: a memory comes back (the echo's breath of v2.8 gave way to the keepers' own phrases)
    // v2.9 (the sound bot): four keepers' phrases, three beds under a vision, the close of a remembered room
    ['voice-sera',1.73,[293,440],1.5],['voice-mir',1.68,[293,587],1.5],['voice-orin',1.39,[110,520],1.4],['voice-taren',1.8,[329,659],1.6],['rest',1.79,[293,587],1.6],
    // (a bed lies under the play and under the memory's chime: the fifth number is the least it must peak at, half a cue's)
    ['vision-ago',3.65,[293,659],1.6,.01],['vision-night',3.8,[146,380],1.6,.01],['vision-after',3.85,[196,587],1.6,.01],
    // v2.10 (the sound bot): the last story's scenes
    ['truth-bloom',2.75,[293,880],1.6],['truth-gather',5.85,[110,659],1.8],['truth-turn',.53,[293,440],1.2],['truth-lights',6.15,[146,1480],1.8],
    // v3.0 (the sound bot): the far road. The three sounds of a gust are quiet on purpose (they lie under the keeper's
    // own sounds and outside their band), so their floor is a bed's; the rest are cues.
    ['gust-rise',.4,[110,680],.9,.006],['gust-blow',1.3,[320,2400],.9,.006],['gust-fall',.55,[82,540],.9,.006],
    ['ember-take',.47,[293,2800],.9],['ember-low',.14,[440,1900],.7,.01],['ember-out',.4,[110,2600],.9],['ember-back',.51,[293,2200],.9],
    ['warm-stone',.44,[220,1300],.9],['mint-cut',.15,[587,3200],.6],
    ['far-light-salt',3,[146,2400],1.8],['far-light-snow',3,[146,2400],1.8],['far-light-mint',3,[146,2400],1.8],
    // v3.4 (the sound bot): the duel and the meeting before it
    ['duel-dim',1.38,[146,1800],1.4],['duel-fold-high',.42,[523,2200],.6],['duel-fold-back',.25,[100,1400],.3],['duel-fold-beacon',.5,[293,2400],.9],
    ['duel-peel-1',.9,[293,810],1.3],['duel-peel-2',1.1,[440,1318],1.6],['duel-peel-3',1.4,[587,1174],1.8],['duel-beacon-dim',.55,[220,1600],.9],
    ['duel-call-name',1.6,[293,587],1.6],['duel-question',1.25,[329,440],1.4],['duel-reset',1.05,[110,1800],1.2],
    ['encounter-glimpse',.4,[196,700],.8,.01],['encounter-appear',.9,[146,1200],1.2],['encounter-retreat',.7,[220,900],1.2],
    // v3.7 (the sound bot): the stomp, the slabs, the shards of the bell, the pod and its seed
    ['stomp-draw',.09,[220,2100],.2],['stomp',.51,[41,900],1.2],['stomp-bounce',.16,[196,392],.3],['slab-stir',.11,[82,680],.2],['slab',.36,[46,1500],.4],
    ['chime-hum',1.5,[293,440],1.4,.01],['chime-still',1.75,[293,587],1.6],['pod-swell',.5,[174,1050],.2],['pod-spit',.1,[150,1300],.25],['seed-back',.12,[880,3600],.3],['seed-burst',.08,[120,1200],.2],
    // v3.8 (the sound bot): the cracked toll
    ['boss-wake',1.5,[100,420],1.4],['boss-ring-tell',.5,[140,300],.6],['boss-ring2-tell',.5,[140,335],.6],['boss-ring',.32,[70,520],.6],['boss-ring-2',.32,[78,520],.6],['boss-root-tell',.33,[600,3200],.3],['boss-root',.9,[700,3200],.8],
    ['boss-shard-tell',.42,[860,1200],.8],['boss-shard-land',.16,[290,6000],.3],['boss-orb-tell',.49,[218,900],.7],['boss-orb-throw',.12,[260,1700],.6],['boss-roll-tell',.55,[108,720],.3],['boss-roll',.45,[95,460],.3],
    ['boss-wall',.47,[49,760],.7],['boss-open',.63,[290,600],.8],['boss-crack-0',1.2,[146,300],1.4],['boss-crack-1',1.27,[146,450],1.5],['boss-crack-2',1.34,[146,600],1.6],['boss-still',2.98,[146,600],1.8],
    // v3.9 (the sound bot): the way home. The dark far off is quieter than a cue on purpose; at the keeper's back it is one
    ['dark-near:0',.28,[73,1000],1,.01],['dark-near:1',.28,[73,1300],1],['dark-burn',.14,[82,1700],.3],['dark-hold',.68,[82,1500],1.3],['dark-resume',.35,[98,600],.8],
    ['bell-faint',1.8,[98,300],1.6,.01],...[0,1,2,3,4,5,6,7,8].map(k=>['far-answer-'+k,.75,[146,2300],1.4]),['home-beacon',3,[146,2300],1.8],
    // v4.0 (the sound bot): over the greenhouse. A column of wind far off is quieter than a cue on purpose
    ['updraft:0.35',.32,[293,1500],1.2,.006],['updraft:1',.32,[293,2000],1.2],['glide-open',.14,[392,2500],1],['glide-shut',.08,[293,1900],.2],...[587.33,698.46,880,1046.5,1174.66].map((f,k)=>['sky-chime-'+k,.95,[f,f*2.8],1.7]),
    ['sky-chime-done',2.2,[293,1200],1.8],['sky-chime-drop',.28,[293,440],1.1],['glass-tell',.48,[1300,4800],1.1],['glass-dive',.18,[440,3700],.2],['glass-lock',.09,[1500,2700],.6],['glass-stick',.14,[392,2500],.2],
    // v4.7 (the sound bot): the dawn buds, the stroke that comes down the root, the shard that rings by itself
    ['bud-bloom',.43,[587,2800],1],['bud-quiver',.09,[494,1700],.6],['bud-shut',.16,[349,1300],.7],['sap-flow',.26,[440,1900],1],['shard-lone',1.1,[587,880],1.6,.01],['shard-calm',1.7,[293,888],1.6],['bell-pulse:0.2',.5,[60,600],1.2,.006],['bell-pulse:1',.6,[60,600],1.4],['bellow-in',.55,[196,1100],1],['bellow-out',.75,[110,1300],1.1],
    // v4.8 (the sound bot): the clean ring
    ['plate-ring',.8,[73,900],1.6],['plate-tap',.26,[290,1200],1.2],['stone-rise:0',.38,[280,900],1.3],['stone-rise:3',.38,[280,1800],1.3],['stone-sink:0',.18,[100,560],1],['ring-cancel',.5,[290,1600],1.3],['ring-chord',.95,[290,1200],1.8],['ring-miss',.24,[300,960],1],
    // v5.6 (the sound bot): what a region says by itself, under everything else on purpose
    ['amb-water',.09,[880,1320],1.6,.005,.0004],['amb-root',.2,[90,300],1.2,.005,.0004],['amb-glass',.55,[1170,3300],1.4,.005,.0004],['amb-bell',1.2,[290,297],1.5,.005],
    // v5.7 (the sound bot): the three that came with the regions, the beetle's spring, Ian's held fold
    ['foe-leap-tell',.24,[220,2400],.3],['skim-tell',.36,[220,1750],1],['skim-slide',.35,[146,1450],1],['skim-bonk',.14,[82,950],1],['hang-tell',.27,[580,3400],1.1],['hang-drop',.3,[65,540],1.1],
    ['mole-dig',.22,[73,320],.8,.01],['mole-tell',.32,[110,820],.9],['mole-pop',.16,[146,1100],.9],['duel-fold-late',.3,[440,1300],1]];
  async function render(play,seconds){
    const ctx=new OfflineAudioContext(1,Math.ceil(RATE*seconds),RATE),a=new GardenAudio();
    a.attach(ctx);a.enabled=true;
    play(a,ctx);
    return (await ctx.startRendering()).getChannelData(0);
  }
  // energy between two pitches as a share of all of it: a plain DFT at 96 log-spaced pitches from 25 Hz to 6 kHz
  function share(x,lo,hi){
    const n=Math.min(x.length,RATE*2);let inside=0,all=0;
    for(let k=0;k<96;k++){
      const f=25*Math.pow(240,k/95),w=2*Math.PI*f/RATE,c=2*Math.cos(w);let s1=0,s2=0;
      for(let i=0;i<n;i++){const s0=x[i]+c*s1-s2;s2=s1;s1=s0;}                       // Goertzel
      const e=s1*s1+s2*s2-c*s1*s2;all+=e;if(f>=lo&&f<=hi)inside+=e;
    }
    return all>0?inside/all:0;
  }
  const measure=x=>{let peak=0,sum=0,last=0;for(let i=0;i<x.length;i++){const v=Math.abs(x[i]);if(v>peak)peak=v;sum+=v*v;if(v>.0015)last=i;}return {peak,rms:Math.sqrt(sum/x.length),seconds:last/RATE};};
  // (v4.0) ?part=1..3 runs a third of it in a page of its own: 1 and 2 every other effect, 3 all the rest; without it, everything
  const PART=+new URLSearchParams(location.search).get('part')||0;
  for(const [id,dur,[lo,hi],tail,floor=CUE,least=.0008] of SOUNDS.filter((_,i)=>!PART||i%2===PART-1)){
    const x=await render(a=>a.play(...id.split(':')),dur+tail+.3),m=measure(x),band=share(x,lo*.8,hi*1.25);
    const evidence={peak:+m.peak.toFixed(3),rms:+m.rms.toFixed(4),seconds:+m.seconds.toFixed(2),expected:dur,inBand:+band.toFixed(2)};
    check(`sound "${id}" is heard over the score, clean, no longer than written and at its pitch`,m.peak>=floor&&m.peak<.95&&m.rms>least&&m.seconds>dur*.2&&m.seconds<dur+tail&&band>.6,evidence);
  }
  if(PART===1||PART===2)return {pass:results.every(r=>r.pass),results};
  // the fifteen notes of the dawn rise: each one's energy sits at its own pitch
  const scale=[294,330,392,440,494];let rising=true,prev=0;const pitches=[];
  for(let i=0;i<15;i++){
    const f=scale[i%5]*(i>=10?4:i>=5?2:1),x=await render(a=>a.note(i),.7);
    pitches.push(f);if(share(x,f*.94,f*1.06)<.6)rising=false;
    if(i%5&&f<=prev)rising=false;prev=f;
  }
  check('the dawn\'s fifteen notes each sound at their own pitch and climb within each octave',rising,pitches);
  // the loudest moment the game can make: a hit, a hurt, a room waking and the bell at once
  const pile=measure(await render(a=>{a.play('hit');a.play('hurt');a.play('wake');a.play('bell');a.play('kindle');a.play('gem');},3.6));
  check('the loudest pile of sounds stays far under the ceiling',pile.peak<.45,{peak:+pile.peak.toFixed(3)});
  // the ceiling itself: transparent where the game plays, and nothing gets past full scale
  const through=async amp=>{const ctx=new OfflineAudioContext(1,RATE*.3,RATE),a=new GardenAudio();a.attach(ctx);const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440;g.gain.value=amp;o.connect(g);g.connect(a.limiter);o.start();return measure((await ctx.startRendering()).getChannelData(0)).peak;};
  const low=await through(.05),over=await through(3);
  check('the ceiling is transparent at the levels the game plays at, and nothing passes full scale',Math.abs(low-.05)<.002&&over<.8&&over>.7,{at0_05:+low.toFixed(4),at3:+over.toFixed(3)});
  // off means off
  const off=await render(a=>{a.enabled=false;a.play('bell');a.note(3);},.5);
  check('with sound off nothing is played',measure(off).peak===0,measure(off).peak);
  // no two plays are quite alike, but what is tuned stays in the music's key
  const j1=await render(a=>a.play('jump'),.4),j2=await render(a=>{a.rand();a.rand();a.rand();a.play('jump');},.4);
  let differ=0;for(let i=0;i<j1.length;i++)differ+=Math.abs(j1[i]-j2[i]);
  const g1=await render(a=>a.play('gem'),.6),g2=await render(a=>{a.rand();a.play('gem');},.6);
  check('two plays of an effect differ a little, and a tuned one keeps its pitch',differ>.5&&share(g1,835,930)>.25&&share(g2,835,930)>.25&&share(g1,835,1400)>.9&&share(g2,835,1400)>.9,{differ:+differ.toFixed(2),gemAt880:[+share(g1,835,930).toFixed(2),+share(g2,835,930).toFixed(2)]});
  // a file stands in for an effect when the manifest names one (here: a 1 kHz tone put where "hit" is)
  const stood=await render((a,ctx)=>{const b=ctx.createBuffer(1,Math.floor(RATE*.12),RATE),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=.4*Math.sin(2*Math.PI*1000*i/RATE);a.files.hit={buffer:b,gain:1,fixed:false};a.play('hit');},.4);
  check('a file named for an effect is played instead of its synthesis',share(stood,930,1075)>.85&&measure(stood).peak>.02,{at1kHz:+share(stood,930,1075).toFixed(2),peak:+measure(stood).peak.toFixed(3)});
  // the music steps back for the bell, and comes back
  let dip=1,back=0;
  await render((a,ctx)=>{a.play('bell');ctx.suspend(.1).then(()=>{dip=a.music.ducked.gain.value;ctx.resume();});ctx.suspend(1.9).then(()=>{back=a.music.ducked.gain.value;ctx.resume();});},2.2);
  check('the music steps back about 3 dB for the bell and returns',dip<.8&&dip>.6&&back>.98,{dip:+dip.toFixed(3),back:+back.toFixed(3)});
  // ---- the music (music.js): read as data, then rendered bar by bar through the same graph the game builds
  const { Music, SCORE, MIX, barNotes, LEVEL }=await import('/music.js');
  const { noteFreq }=await import('/engine/pixelcore.js');
  const BAR=240/SCORE.bpm,STATES=Object.keys(MIX);
  async function music(state,bars,then){
    const ctx=new OfflineAudioContext(1,Math.ceil(RATE*BAR*bars),RATE),master=ctx.createGain();master.gain.value=.26;master.connect(ctx.destination);
    const m=new Music();m.state=state;m.attach(ctx,master);m.base=0;m.next=0;m.schedule(BAR*bars-.01);
    if(then)then(m,ctx);
    return (await ctx.startRendering()).getChannelData(0);
  }
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  check('the music is a pure function of the bar: a bar is always the same notes, and nothing repeats before 16 bars',STATES.every(st=>same(barNotes(3,st),barNotes(3,st))&&same(barNotes(0,st),barNotes(SCORE.period,st))&&same(barNotes(5,st),barNotes(5+SCORE.period*3,st)))&&!same(barNotes(0,'day'),barNotes(SCORE.bars,'day')),SCORE.period);
  const pcs=st=>new Set(Array.from({length:SCORE.period},(_,b)=>barNotes(b,st)).flat().filter(n=>n.note).map(n=>n.note.replace(/-?\d+$/,'')));
  const within=(set,scale)=>[...set].every(p=>scale.includes(p)),DORIAN=['D','E','F','G','A','B','C'],MAJOR=['D','E','F#','G','A','B','C#'];
  check('the three states of the night and the day and the regions of the day stay in D Dorian; the dawn is the same bars lifted to D major',within(pcs('day'),DORIAN)&&within(pcs('sleep'),DORIAN)&&within(pcs('awake'),DORIAN)&&['zone-water','zone-bell','zone-root'].every(z=>within(pcs(z),DORIAN))&&within(pcs('dawn'),MAJOR)&&pcs('dawn').has('F#')&&pcs('dawn').has('C#'),{day:[...pcs('day')],dawn:[...pcs('dawn')]});
  const voices=st=>[...new Set(Array.from({length:SCORE.period},(_,b)=>barNotes(b,st)).flat().map(n=>n.layer))].sort().join();
  const count=(st,layer,b=0)=>barNotes(b,st).filter(n=>n.layer===layer).length;
  check('the dark room is the same piece with the light gone: no melody, no shaker, two notes of the chord, the arpeggio thinned, the pad shut down',!/lead|shaker/.test(voices('sleep'))&&count('sleep','pad')===2&&count('day','pad')===4&&Array.from({length:8},(_,b)=>count('sleep','arp',b)).reduce((a,b)=>a+b,0)<count('day','arp')*8/3&&MIX.sleep.cutoff<MIX.day.cutoff,{sleep:voices('sleep'),day:voices('day')});
  check('the dawn has a voice no other state has',/harmonic/.test(voices('dawn'))&&STATES.filter(st=>/harmonic/.test(voices(st))).length===1,voices('dawn'));
  const sung=Array.from({length:SCORE.period},(_,b)=>barNotes(b,'day').filter(n=>n.layer==='lead').reduce((s,n)=>s+n.len,0));
  check('the melody rests: it sings less than half of the time and stays silent for a whole pass in two',sung.reduce((a,b)=>a+b,0)/(SCORE.period*4)<.5&&sung.filter(v=>v===0).length>=SCORE.bars,{beatsSung:sung.reduce((a,b)=>a+b,0),of:SCORE.period*4});
  const level={};let quietest=1,loudest=0;
  for(const st of STATES){
    const x=await music(st,4),mm=measure(x);level[st]={peak:+mm.peak.toFixed(4),rms:+mm.rms.toFixed(4)};
    quietest=Math.min(quietest,mm.rms);loudest=Math.max(loudest,mm.peak);
  }
  check('every state of the music is heard, and its loudest bar stays under the effects (peak 0.006 to 0.016 against their 0.02 and more)',quietest>.0008&&loudest>=.006&&loudest<=.016,level);
  // where the energy lies in the first bar (D minor 9th): on the tones of that chord and of the melody over it
  const first=(await music('day',1)).subarray(0,Math.floor(RATE*BAR)),tones=new Set(barNotes(0,'day').filter(n=>n.note).map(n=>n.note.replace(/-?\d+$/,'')));
  const NAMES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];let on=0,all=0;
  for(let midi=36;midi<84;midi++){
    const f=440*Math.pow(2,(midi-69)/12),w=2*Math.PI*f/RATE,c=2*Math.cos(w);let s1=0,s2=0;
    for(let i=0;i<first.length;i++){const s0=first[i]+c*s1-s2;s2=s1;s1=s0;}
    const e=s1*s1+s2*s2-c*s1*s2;all+=e;if(tones.has(NAMES[midi%12]))on+=e;
  }
  check('the first bar\'s energy lies on its chord and its melody',on/all>.85,{share:+(on/all).toFixed(2),tones:[...tones]});
  // the light changes in the middle of a bar: no click (the largest step between two samples stays what it was)
  const jump=x=>{let d=0;for(let i=1;i<x.length;i++)d=Math.max(d,Math.abs(x[i]-x[i-1]));return d;};
  const steady=jump(await music('day',2)),turned=jump(await music('day',2,(m,ctx)=>{ctx.suspend(BAR*.6).then(()=>{m.setState('sleep');ctx.resume();});ctx.suspend(BAR*1.3).then(()=>{m.muffle(true);ctx.resume();});}));
  check('changing the light or pausing in the middle of a bar makes no click',turned<=steady*1.5+.0005,{steady:+steady.toFixed(5),turned:+turned.toFixed(5)});
  // the loudest the game can be: the dawn's music under the pile of effects
  const both=measure(await (async()=>{
    const ctx=new OfflineAudioContext(1,Math.ceil(RATE*BAR*2),RATE),a=new GardenAudio();
    a.music.state='dawn';a.attach(ctx);a.enabled=true;a.music.base=0;a.music.next=0;a.music.schedule(BAR*2-.01);
    a.play('hit');a.play('hurt');a.play('wake');a.play('bell');a.play('kindle');a.play('gem');
    return (await ctx.startRendering()).getChannelData(0);
  })());
  check('music and the loudest pile of effects together do not clip',both.peak<.98,{peak:+both.peak.toFixed(3)});
  // a gap (a hidden tab, a suspended context) is not filled with late notes: the music picks up ahead of now
  { const m=new Music(),fake={currentTime:100,state:'running',sampleRate:RATE};let made=0;m.ctx=fake;m.out={gain:{cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},value:LEVEL}};m.schedule=function(until){made++;this.count++;this.next=this.base+this.count*this.barSeconds;};
    m.next=3;m.tick(false);const ahead=m.base;m.tick(true);const hidden=made;fake.currentTime=140;m.tick(false);
    check('after a gap the music starts ahead of now, and nothing is scheduled while the page is hidden',ahead>100&&ahead<100.3&&hidden===made-1&&m.base>140,{ahead,base:m.base,made}); }
  // ---- the files (audio/manifest.json, made by the sound bot from this score): decoded and measured here, not taken on report
  const { STEM_MIX }=await import('/music.js');
  const man=await(await fetch('/audio/manifest.json')).json(),credits=await(await fetch('/audio/CREDITS.md')).text(),dec=new OfflineAudioContext(2,1,RATE);
  let bytes=0;const grab=async path=>{const raw=await(await fetch('/audio/'+path)).arrayBuffer();bytes+=raw.byteLength;return dec.decodeAudioData(raw);};
  const SYNTH=Object.fromEntries(SOUNDS.map(s=>[s[0],s[1]])),sfx={},stems={},bad=[];
  for(const [id,e] of Object.entries(man.sfx)){
    const b=await grab(e.file),x=b.getChannelData(0),m=measure(x);let first=0;while(first<x.length&&Math.abs(x[first])<.003)first++;
    sfx[id]={buffer:b,gain:e.gain,fixed:e.fixed};
    if(!(b.duration<=SYNTH[id]+.03&&first/RATE<.005&&m.peak<=.708&&m.peak>.2&&credits.includes(e.file)))bad.push({id,sec:+b.duration.toFixed(3),lead:+(first/RATE*1000).toFixed(1),peak:+m.peak.toFixed(3)});
  }
  check('the nine effect files decode, are no longer than what they replace, start at once, peak under -3 dBFS and are in CREDITS',Object.keys(sfx).length===9&&!bad.length,bad.length?bad:Object.keys(sfx));
  const pitchShare=(x,n,names)=>{const N=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];let on=0,all=0;for(let midi=36;midi<84;midi++){const f=440*Math.pow(2,(midi-69)/12),c=2*Math.cos(2*Math.PI*f/RATE);let s1=0,s2=0;for(let i=0;i<n;i++){const s0=x[i]+c*s1-s2;s2=s1;s1=s0;}const e=s1*s1+s2*s2-c*s1*s2;all+=e;if(names.includes(N[midi%12]))on+=e;}return on/all;};
  const facts={};let stemsOk=true;
  for(const [name,s] of Object.entries(man.stems)){
    const b=await grab(s.file),x=b.getChannelData(0),key=name==='dawn'?['D','E','F#','G','A','B','C#']:['D','E','F','G','A','B','C'];
    stems[name]=b;
    const f={samples:b.length,seam:+Math.abs(x[b.length-1]-x[0]).toFixed(4),inKey:+pitchShare(x,RATE*10,key).toFixed(3),peak:+measure(x).peak.toFixed(3)};facts[name]=f;
    if(!(b.length===s.loopSamples&&Math.abs(b.duration-8*BAR)<.001&&b.numberOfChannels===2&&f.seam<.01&&f.inKey>.95&&credits.includes(s.file)))stemsOk=false;
  }
  check('the five stems are exactly eight bars, close their loop without a step, stay in their key (D Dorian; the dawn in D major) and are in CREDITS',Object.keys(stems).length===5&&stemsOk,facts);
  check('everything the sound bot made fits the 2 MB budget and its scripts are kept as proof',bytes<=2000000&&(await fetch('/audio/proof/generate_sfx.py')).ok&&(await fetch('/audio/proof/generate_bgm.py')).ok,{bytes});
  // in the game's mix: each file at the gain the manifest gives it
  const mixed={};let placed=true;
  for(const id of Object.keys(sfx)){
    const p=measure(await render(a=>{a.files[id]=sfx[id];a.play(id);},SYNTH[id]+.4)).peak;mixed[id]=+p.toFixed(3);
    if(!(p>=CUE&&p<=.11))placed=false;
  }
  check('each effect file sits where its synthesis sat in the mix (peak 0.02 to 0.11 at the output)',placed,mixed);
  const stemLevel={};let stemLoud=0,stemQuiet=1;
  const withStems=async(state,seconds,then)=>{
    const ctx=new OfflineAudioContext(2,Math.ceil(RATE*seconds),RATE),a=new GardenAudio();a.music.state=state;a.attach(ctx);a.enabled=true;
    a.music.useStems(stems,man.stems);a.music.startStems(0,0);if(then)then(a,ctx);
    return {x:(await ctx.startRendering()).getChannelData(0),a};
  };
  for(const st of STATES){const r=await withStems(st,BAR*3),mm=measure(r.x);stemLevel[st]={peak:+mm.peak.toFixed(4),rms:+mm.rms.toFixed(4)};stemLoud=Math.max(stemLoud,mm.peak);stemQuiet=Math.min(stemQuiet,mm.rms);}
  check('the music from files is heard in every state and stays under the effects (loudest peak 0.006 to 0.016)',stemQuiet>.0006&&stemLoud>=.006&&stemLoud<=.016,stemLevel);
  const steadyS=jump((await withStems('day',BAR*2)).x),turnedS=jump((await withStems('day',BAR*2,(a,ctx)=>{ctx.suspend(BAR*.6).then(()=>{a.mood('sleep');ctx.resume();});ctx.suspend(BAR*1.3).then(()=>{a.pause(true);ctx.resume();});})).x);
  check('with the files too, changing the light or pausing makes no click',turnedS<=steadyS*1.5+.0005,{steady:+steadyS.toFixed(5),turned:+turnedS.toFixed(5)});
  // the melody's own stem: open for one pass of the eight bars, shut for the next (two passes rendered; the game's
  // timer is played by one look after the first bar line)
  let open=-1,shut=-1,again=-1;
  const two=await withStems('day',BAR*17,(a,ctx)=>{
    const g=()=>a.music.stem.lead_dorian.pass.gain.value;
    ctx.suspend(BAR*4).then(()=>{open=g();ctx.resume();});
    ctx.suspend(BAR*8+.3).then(()=>{a.music.followPass(ctx.currentTime);ctx.resume();});
    ctx.suspend(BAR*12).then(()=>{shut=g();ctx.resume();});
    ctx.suspend(BAR*16+.3).then(()=>{again=g();ctx.resume();});
  });
  check('the melody sings one pass of the eight bars and rests the next, and the bar line makes no click',open===1&&shut===0&&again===1&&jump(two.x)<=steadyS*1.5+.0005,{open,shut,again,step:+jump(two.x).toFixed(5)});
  { const m=new Music(),fake={currentTime:50,state:'running',sampleRate:RATE};let at=null;m.ctx=fake;m.out={gain:{cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},value:LEVEL}};
    m.bar=11;m.next=50.5;m.base=50.5-11*m.barSeconds;m.count=11;m.startStems=function(when,bar){at=[when,bar];this.playing=true;};m.useStems(stems,man.stems);m.tick(false);const once=at&&at.join();m.tick(false);
    check('the files take over at a bar line, at the place in the eight bars where the synthesised music is, and only once',once==='50.5,11'&&m.playing&&Math.abs(m.loopSeconds-8*BAR)<.0001&&Object.keys(STEM_MIX.day).every(n=>n in stems),{at,loop:m.loopSeconds}); }
  return {pass:results.every(r=>r.pass),results};
})()
