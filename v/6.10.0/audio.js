// The game's sound (v2.5, after the sound bot's plan). Effects are synthesised here from tones and filtered noise and
// go through one shared bus: a small room (reverb), a short echo, the master, and a soft ceiling that only ever bends
// what would clip. The music of music.js sits on the same master and steps back 3 dB for the moments that must be heard.
// Any effect can be replaced by files without touching the game: put them in audio/manifest.json and they are played
// instead of its synthesis, in turn (audio/CREDITS.md records where every sound comes from). Audio starts only after a gesture.
// (v6.4) What the keeper does is recorded cloth, boots, stone and metal; every tuned note that only rings is a struck bar or a
// harp string from the same instruments as the music. The synthesis stays under both, for as long as a file is not here.
import { Music, makeImpulse } from './music.js';
import { noiseBuffer } from './engine/pixelcore.js';

// tanh over the shaper's input range (-1..1): slope 1 at rest, so quiet sound passes unchanged, and a ceiling of 0.76
const CEILING=Float32Array.from({length:2049},(_,i)=>Math.tanh((i-1024)/1024));
// The keepers' phrases, the beds of the visions and the close of a remembered room (v2.9). Every number is the sound
// bot's: D Dorian round D, E, G and A so that they sit on the score, 1.4 to 1.9 s for a voice, 3.4 to 3.8 s for a bed
// that stays under the memory's own chime.
const VOICES={
  'voice-sera':[[440,.45,'sine',.09,0,{room:.45,echo:.25}],[392,.4,'sine',.085,.3,{room:.45,echo:.25}],[329.63,.45,'sine',.08,.58,{room:.5,echo:.3}],[293.66,.85,'sine',.09,.88,{room:.6,echo:.35}]],
  'voice-mir':[[293.66,.38,'triangle',.085,0,{lp:1600,room:.5,echo:.3}],[329.63,.38,'triangle',.085,.18,{lp:1800,room:.5,echo:.3}],[392,.42,'sine',.09,.36,{room:.55,echo:.35}],[440,.48,'sine',.095,.56,{room:.55,echo:.35}],[587.33,.9,'sine',.085,.78,{cents:4,room:.65,echo:.4}]],
  'voice-orin':[[146.83,.5,'sawtooth',.1,0,{lp:520,lpEnd:260,room:.35}],[110,.45,'triangle',.11,.32,{lp:420,lpEnd:220,room:.35}],[146.83,.75,'sawtooth',.1,.64,{lp:480,lpEnd:200,room:.45,echo:.2}]],
  'voice-taren':[[440,1.05,'triangle',.085,0,{lp:2200,lpEnd:650,room:.7,echo:.4}],[659.25,.85,'sine',.055,.01,{cents:12,room:.7}],[329.63,1.25,'triangle',.09,.55,{lp:1800,lpEnd:500,room:.75,echo:.45}],[493.88,1,'sine',.05,.56,{cents:-10,room:.75}]],
  rest:[[293.66,.55,'sine',.09,0,{room:.6,echo:.3}],[329.63,.55,'sine',.085,.14,{room:.6,echo:.3}],[440,.7,'triangle',.08,.28,{lp:1600,room:.7,echo:.35}],[587.33,1.35,'sine',.095,.44,{cents:4,room:.8,echo:.45}]],
};
const VISIONS={
  'vision-ago':[[293.66,3.4,'sine',.065,0,{room:.75,echo:.3}],[440,3.2,'triangle',.045,.15,{lp:900,lpEnd:1400,cents:5,room:.8}],[659.25,2.8,'sine',.035,.45,{room:.85,echo:.4}]],
  'vision-night':[[146.83,3.5,'triangle',.065,.05,{lp:420,lpEnd:200,room:.75}],[311.13,2.6,'sine',.035,.35,{room:.8,echo:.35},293.66]],
  'vision-after':[[196,3.6,'sine',.055,0,{room:.8}],[293.66,3.4,'sine',.055,.25,{cents:-4,room:.8,echo:.35}],[587.33,2.9,'sine',.035,.65,{room:.85,echo:.45}]],
};
/** When each of the twelve far lighthouses answers, in seconds from the first (the picture lights them by this). */
export const LIGHT_TIMES=[0,.34,.66,.96,1.24,1.5,1.74,1.96,2.16,2.34,2.5,2.66];
const LIGHT_NOTES=[[293.66,.9,.07],[369.99,.9,.07],[440,.9,.072],[554.37,.9,.072],[587.33,.95,.075],[659.25,.95,.075],[739.99,.95,.078],[880,1,.078],[987.77,1,.075],[1108.73,1.05,.072],[1174.66,1.15,.075],[1479.98,1.4,.07]];
const LIGHT_CHORD=[[146.83,3.2,'sine',.075,2.95,{room:.8}],[293.66,3.1,'triangle',.065,2.96,{lp:1100,room:.8}],[369.99,3,'sine',.06,2.97,{cents:4,room:.85,echo:.35}],[440,3,'sine',.06,2.98,{room:.85,echo:.35}],[659.25,2.9,'sine',.048,3,{cents:-4,room:.85,echo:.4}]];
const TRUTH_BLOOM=[[293.66,2.4,'triangle',.075,.05,{lp:700,lpEnd:1800,room:.7,echo:.3}],[329.63,2.2,'sine',.065,.25,{room:.75,echo:.35},369.99],[587.33,2,'sine',.06,.6,{cents:4,room:.8,echo:.4}],[880,1.8,'sine',.045,.95,{room:.85,echo:.45}]];
// (the sound bot wrote .075 and .08: measured, the pair peaked just under one tone of the score, so both are a fifth louder)
// v3.0 (the sound bot): a far lighthouse is lit. One frame for the three (a low D, the first notes of the home chord)
// and one note of each garden's own on top of it, then the close.
const FAR_LIGHT=[[146.83,2.8,'sine',.08,0,{room:.75,fixed:true}],[293.66,.9,'sine',.075,.28,{room:.75,echo:.3,fixed:true}],[369.99,.9,'sine',.075,.54,{room:.75,echo:.3,fixed:true}],[440,.95,'sine',.078,.78,{room:.75,echo:.35,fixed:true}],
  [587.33,1.55,'sine',.075,1.45,{room:.85,echo:.45,fixed:true}],[880,1.45,'sine',.055,1.5,{room:.85,echo:.45,fixed:true}]];
const FAR_OWN={salt:[[659.25,1.45,'sine',.085,1.05,{cents:5,room:.85,echo:.4,fixed:true}]],snow:[[554.37,1.45,'sine',.085,1.05,{room:.85,echo:.4,fixed:true}]],mint:[[739.99,1.45,'sine',.085,1.05,{cents:-4,room:.85,echo:.4,fixed:true}]]};
const TRUTH_TURN=[[440,.24,'triangle',.09,0,{lp:1400,lpEnd:700,room:.55}],[293.66,.44,'sine',.096,.09,{room:.65,echo:.25}]];
// v4.7 (the sound bot): the dawn flowers, the shard that rings by itself. A flower opens a breath after the wingbeat that opened it.
const BLOOM={
  'bud-bloom':[['n',.1,.09,.05,{f:1400,fEnd:2800,q:1.5,room:.45}],[587.33,.26,'triangle',.085,.05,698.46,{lp:2200,fixed:true,room:.55}],[880,.34,'sine',.06,.09,880,{fixed:true,room:.6,echo:.25}]],
  'bud-quiver':[['n',.07,.085,0,{f:1200,fEnd:1700,q:2,room:.35}],[523.25,.09,'sine',.085,0,493.88,{fixed:true,room:.35}]],
  'bud-shut':[['n',.11,.08,0,{f:1300,fEnd:520,q:1.4,room:.4}],[587.33,.16,'sine',.08,0,349.23,{fixed:true,room:.45}]],
  'sap-flow':[['n',.26,.1,0,{f:900,fEnd:1900,q:2.2,room:.55}],[440,.12,'sine',.08,0,587.33,{fixed:true,room:.55}],[587.33,.14,'sine',.08,.1,698.46,{fixed:true,room:.55,echo:.25}]],
  'shard-lone':[[587.33,1.1,'sine',.04,0,587.33,{fixed:true,cents:-14,room:.7,echo:.3}],[880,.9,'sine',.022,.02,880,{fixed:true,cents:17,room:.7}]],
  // v6.7: glass that turns in brass; the same, only touched; the shell of what eats light, and its wings; what grows and what falls dry
  'mirror-turn':[['n',.09,.07,0,{f:2400,fEnd:900,q:2.4,room:.4}],[880,.42,'sine',.06,.03,1174.66,{fixed:true,room:.6,echo:.25}],[1760,.3,'sine',.022,.05,1760,{fixed:true,cents:6,room:.65}]],
  'mirror-ring':[[1174.66,.22,'sine',.035,0,1174.66,{fixed:true,room:.55}]],
  'eater-off':[['n',.05,.1,0,{f:900,fEnd:500,q:2,room:.3}],['n',.32,.06,.05,{f:260,fEnd:420,q:6,room:.35}],[293.66,.1,'triangle',.06,0,220,{fixed:true,room:.3}]],
  'ray-leaves':[['n',.42,.045,0,{f:1500,fEnd:3000,q:1.2,room:.5}],[587.33,.3,'sine',.035,.04,880,{fixed:true,room:.6,echo:.2}]],
  'ray-wither':[['n',.5,.04,0,{f:1900,fEnd:600,q:1.1,room:.45}]],
  'shard-calm':[[583,.32,'triangle',.085,.04,587.33,{lp:1800,fixed:true,room:.65}],[888,.32,'sine',.06,.04,880,{fixed:true,room:.7}],[293.66,1.4,'sine',.07,.28,293.66,{fixed:true,room:.7}],[440,1.3,'sine',.055,.34,440,{fixed:true,room:.75,echo:.35}]],
};
export class GardenAudio {
  constructor(){this.enabled=false;this.ctx=null;this.timer=null;this.music=new Music();this.files={};this.notes={};this.seed=20240;this.pitch=1;this.gain=1;}
  /** (v4.7) The stroke that could not end, once more on its way down the roots: d 0 in the belfry .. 1 where it is held. */
  pulse(d){
    this.tone(146.83,.62+.13*d,'triangle',.035+.04*d,0,146.83,{fixed:true,cents:-3-13*d,lp:380+380*d,room:.65});
    this.tone(d<.5?293.66:220,.52+.13*d,'sine',.02+.022*d,.02,d<.5?293.66:220,{fixed:true,cents:4+14*d,room:.7});
    if(d>=.5)this.noise(.35,.06*(d-.4)/.6,0,{f:340,fEnd:190,q:1.2,room:.6});
  }
  /** A seeded coin for the small differences between two plays of one sound (the same run sounds the same). */
  rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
  /** Build the buses on a context (the game's, or an OfflineAudioContext in a test). */
  attach(ctx,out=ctx.destination){
    this.ctx=ctx;
    // The ceiling. The browser's compressor node was measured and is not used: it adds its own make-up gain (a quiet
    // tone came out 46 % louder) and held short sounds at a third of their level. A tanh curve is the identity where
    // the game plays (peaks near 0.03 to 0.2) and bends only what would otherwise clip.
    this.limiter=ctx.createWaveShaper();this.limiter.curve=CEILING;this.limiter.oversample='2x';this.limiter.connect(out);
    this.master=ctx.createGain();this.master.gain.value=.26;this.master.connect(this.limiter);
    this.fx=ctx.createGain();this.fx.connect(this.master);
    this.room=ctx.createConvolver();this.room.buffer=makeImpulse(ctx,1.3,211);this.roomOut=ctx.createGain();this.roomOut.gain.value=.5;this.room.connect(this.roomOut);this.roomOut.connect(this.master);
    this.echo=ctx.createDelay(.5);this.echo.delayTime.value=.17;this.echoBack=ctx.createGain();this.echoBack.gain.value=.28;this.echo.connect(this.echoBack);this.echoBack.connect(this.echo);this.echo.connect(this.master);
    this.music.attach(ctx,this.master);
  }
  unlock(){
    if(!this.ctx){
      const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
      this.attach(new Audio());
      // five looks a second are enough: the music is scheduled a bar at a time on the context's own clock
      this.timer=setInterval(()=>{this.music.on=this.enabled;this.music.tick(document.hidden);},200);
      this.load();
    }
    this.ctx.resume().catch(()=>{});
  }
  /** Files that replace synthesised effects and music (audio/manifest.json, made by the sound bot), fetched and
   *  decoded after the first gesture; until one is ready, and for every id without a file, the synthesis plays. */
  async load(){
    try{
      const res=await fetch(new URL('audio/manifest.json',import.meta.url));if(!res.ok)return;
      const man=await res.json(),get=async path=>{
        const res=await fetch(new URL('audio/'+path,import.meta.url),globalThis.AbortSignal?.timeout?{signal:AbortSignal.timeout(30000)}:{});if(!res.ok)throw new Error(path);
        return this.ctx.decodeAudioData(await res.arrayBuffer());};
      this.music.shelf(man.pieces,get);                                // (v6.4: first the piece of the place one stands in; it does not wait for the effects)
      // an entry is a path, or { file, gain, fixed }: gain sets the file where its synthesis sat in the mix (the files
      // come much hotter), fixed keeps a tuned sound at its pitch
      // one take of every sound first, then the notes, then the other takes; a few at a time, and what fails is asked for once more
      const first=[],rest=[],strings=[];
      for(const [id,e] of Object.entries(man.sfx||{})){const o=typeof e==='string'?{file:e}:e;
        (o.files||[o.file]).forEach((path,k)=>(k?rest:first).push(async()=>{const take=await get(path),f=this.files[id]||={takes:[],gain:o.gain??1,fixed:!!o.fixed};f.takes.push(take);}));}
      for(const [kind,list] of Object.entries(man.notes||{})){const got=[];let due=list.length;
        for(const n of list)strings.push(async last=>{try{got.push({f:n.f,buffer:await get(n.file)});}catch(e){if(!last)throw e;}if(!--due&&got.length*2>list.length)this.notes[kind]=got;});}
      const jobs=[...first,...strings,...rest],again=[],work=async(list,last)=>{for(let j;j=list.shift();)try{await j(last);}catch{if(!last)again.push(j);}},hands=(list,last)=>Promise.all(Array.from({length:6},()=>work(list,last)));
      await hands(jobs,false);if(again.length){await new Promise(r=>setTimeout(r,3000));await hands(again,true);}
    }catch{}
  }
  set(on){this.enabled=on;if(on)this.unlock();if(this.master)this.master.gain.setTargetAtTime(on?.26:0,this.ctx.currentTime,.1);}
  /** Where a voice goes: the dry bus, and as much of the room and of the echo as it asks for. */
  route(node,o){
    node.connect(this.fx);
    if(o.room){const g=this.ctx.createGain();g.gain.value=o.room;node.connect(g);g.connect(this.room);}
    if(o.echo){const g=this.ctx.createGain();g.gain.value=o.echo;node.connect(g);g.connect(this.echo);}
  }
  /** One tone: an oscillator that may glide, through an optional low-pass that may move, with a fast attack and an
   *  exponential fall. o: { lp, lpEnd (Hz), cents (detune), room, echo (sends 0..1), fixed (no pitch variation) }. */
  tone(freq,duration=.25,type='sine',volume=.12,delay=0,endFreq=freq,o={}){
    if(!this.enabled||!this.ctx)return;
    const bank=o.fixed&&endFreq===freq&&duration>=.2&&freq>=120&&this.notes[type==='sine'?'bar':type==='triangle'?'string':''];
    if(bank){this.struck(bank,freq,duration,volume,delay,o);return;}
    const ctx=this.ctx,t=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain(),p=o.fixed?1:this.pitch;
    osc.type=type;osc.frequency.setValueAtTime(freq*p,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq*p),t+duration);
    if(o.cents)osc.detune.value=o.cents;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume*this.gain,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    let last=osc;
    if(o.lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lpEnd)f.frequency.exponentialRampToValueAtTime(o.lpEnd,t+duration);osc.connect(f);last=f;}
    last.connect(gain);this.route(gain,o);
    osc.start(t);osc.stop(t+duration+.04);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  /** The same note on something that was recorded: the nearest of a few, read faster or slower. It rings as long as the tone would. */
  struck(bank,freq,duration,volume,delay,o){
    const ctx=this.ctx,t=ctx.currentTime+delay,src=ctx.createBufferSource(),gain=ctx.createGain();
    const n=bank.reduce((a,b)=>Math.abs(Math.log(b.f/freq))<Math.abs(Math.log(a.f/freq))?b:a);
    src.buffer=n.buffer;src.playbackRate.value=freq/n.f*Math.pow(2,(o.cents||0)/1200);
    const v=volume*this.gain/.62;gain.gain.setValueAtTime(v,t);gain.gain.setValueAtTime(v,t+duration*.45);gain.gain.exponentialRampToValueAtTime(v*.004,t+duration*1.08);
    let last=src;
    if(o.lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lpEnd)f.frequency.exponentialRampToValueAtTime(o.lpEnd,t+duration);src.connect(f);last=f;}
    last.connect(gain);this.route(gain,o);src.start(t);src.stop(t+duration*1.08+.02);src.onended=()=>{src.disconnect();gain.disconnect();};
  }
  /** A burst of seeded noise through one filter that may sweep: the air, the grit and the strike that a tone lacks.
   *  o: { type ('bandpass'), f, fEnd (Hz), q, room }. */
  noise(duration,volume,delay=0,o={}){
    if(!this.enabled||!this.ctx)return;
    const ctx=this.ctx,t=ctx.currentTime+delay,src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=noiseBuffer(ctx);src.loop=true;
    f.type=o.type||'bandpass';f.Q.value=o.q??.8;f.frequency.setValueAtTime(o.f||1000,t);if(o.fEnd)f.frequency.exponentialRampToValueAtTime(o.fEnd,t+duration);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume*this.gain,t+.004);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    src.connect(f);f.connect(gain);this.route(gain,o);
    src.start(t,this.rand()*.5);src.stop(t+duration+.03);src.onended=()=>{src.disconnect();gain.disconnect();};
  }
  /** A file that stands in for an effect; where there are several takes, never the same one twice running. */
  sample(id,scale=1){
    const ctx=this.ctx,src=ctx.createBufferSource(),gain=ctx.createGain();
    const f=this.files[id],k=f.takes.length;if(k>1)f.last=((f.last??0)+1+Math.floor(this.rand()*(k-1)))%k;src.buffer=f.takes[f.last??0];src.playbackRate.value=f.fixed?1:this.pitch;gain.gain.value=this.gain*f.gain*scale;
    src.connect(gain);gain.connect(this.fx);src.start();src.onended=()=>{src.disconnect();gain.disconnect();};
  }
  /** (v6.8) The light that is laid down and what lives by it: until the recordings are here. */
  dusk(id){
    const F=o=>({fixed:true,...o}),flap=(n,gap,v,f)=>{for(let k=0;k<n;k++)this.noise(.09,v*(1-.1*(k%2)),k*gap,{f,fEnd:f*.5,q:.9});};
    if(id==='lamp-lay'){this.tone(440,.45,'triangle',.09,.01,440,F({lp:1800,room:.4}));this.noise(.06,.10,0,{f:900,fEnd:400});return;}
    if(id==='lamp-land'){this.tone(220,.12,'triangle',.10,0,130,{lp:900});this.noise(.05,.07,0,{f:900,fEnd:500});return;}
    if(id==='lamp-call'){this.tone(659.26,.45,'sine',.10,.02,659.26,F({room:.5}));this.noise(.28,.14,0,{f:500,fEnd:1900,q:1.2});return;}
    if(id==='lamp-home'){this.tone(440,.4,'triangle',.08,0,440,F({lp:1800,room:.4}));this.tone(659.26,.45,'sine',.06,.06,659.26,F({room:.5}));return;}
    if(id==='roots-grow'){for(let k=0;k<4;k++)this.noise(.10,.52,k*.07,{f:420+k*130,fEnd:300+k*90,q:2.2});return;}
    if(id==='roots-shrink'){this.noise(.16,.44,0,{f:900,fEnd:420,q:1.2});return;}
    if(id==='walker-stone'){this.tone(130.81,.18,'triangle',.12,0,82,{lp:600});this.noise(.14,.14,0,{f:620,fEnd:320,q:1.1});return;}
    if(id==='walker-wakes'){this.noise(.24,.66,0,{f:380,fEnd:700,q:1.4});return;}
    if(id==='bird-sees'){this.tone(659.26,.09,'sine',.09,0,659.26,F());this.tone(880,.12,'sine',.10,.11,880,F());return;}
    if(id==='bird-takes'){flap(5,.062,.22,1300);this.tone(880,.11,'sine',.08,.02,880,F());return;}
    if(id==='bird-loses'){for(const [f,at] of [[880,0],[659.26,.10],[587.33,.21]])this.tone(f,.12,'sine',.09,at,f,F());return;}
    if(id==='bird-nests'){this.tone(587.33,.10,'sine',.10,.06,587.33,F());this.tone(659.26,.16,'sine',.11,.2,659.26,F());return;}
    if(id==='mother-coo'){this.tone(246.94,.26,'sine',.13,0,246.94,F({room:.5}));this.tone(196,.5,'sine',.14,.30,196,F({room:.6}));return;}
    if(id==='mother-take'){flap(3,.13,.28,520);this.tone(246.94,.24,'sine',.11,.04,246.94,F({room:.4}));return;}
    if(id==='mother-sit'){this.noise(.3,.16,0,{f:420,fEnd:200});this.tone(164.81,.5,'sine',.10,.2,164.81,F({room:.5}));return;}
    if(id==='mother-start'){this.tone(698.46,.12,'triangle',.10,0,698.46,F({lp:2600}));this.tone(659.26,.22,'triangle',.12,.05,659.26,F({lp:2600,room:.4}));flap(2,.08,.20,900);return;}
    if(id==='mother-draw'){this.noise(.6,.15,0,{f:240,fEnd:700,q:1});this.tone(174.61,.6,'triangle',.09,0,174.61,F({lp:900}));this.tone(164.81,.6,'triangle',.08,0,164.81,F({lp:900}));return;}
    if(id==='mother-dive'){this.noise(.5,.24,0,{f:1100,fEnd:260,q:.8});return;}
    if(id==='mother-shake'){flap(7,.075,.29,700);return;}
    if(id==='mother-wakes'){this.noise(.4,.2,0,{f:700,fEnd:220,q:1});for(const f of [164.81,174.61])this.tone(f,1,'triangle',.10,0,f,F({lp:900,room:.5}));this.tone(246.94,.6,'sine',.09,.2,246.94,F({room:.6}));return;}
    if(id==='mother-tear'){for(let k=0;k<3;k++)this.noise(.14,.35-.04*k,k*.07,{f:1100-k*200,fEnd:500,q:1});this.noise(.2,.20,.2,{f:600,fEnd:260});return;}
    if(id==='mother-bound'){for(let k=0;k<4;k++)this.noise(.12,.16,k*.09,{f:360+k*60,fEnd:260,q:2});this.tone(329.63,1.3,'sine',.10,.36,329.63,F({room:.7,echo:.3}));this.tone(246.94,1,'triangle',.08,.36,246.94,F({lp:1400,room:.6}));return;}
    if(id==='mother-soft'){this.noise(.13,.45,0,{f:600,fEnd:280});return;}
    if(id==='mother-feather'){this.noise(.08,.26,0,{f:1800,fEnd:900,q:1.2});}
  }
  /** (v6.9) The lamps that look for a fire, the great one with nothing in it, and the ember that stays: until the recordings are here. */
  tower(id,k){
    const F=o=>({fixed:true,...o});
    if(id==='beam-sees'){this.tone(659.26,.18,'sine',.09,0,659.26,F({room:.4}));this.tone(783.99,.22,'sine',.10,.08,783.99,F({room:.4}));return;}
    if(id==='beam-loses'){this.tone(783.99,.14,'sine',.095,0,783.99,F({room:.4}));this.tone(587.33,.2,'sine',.105,.07,587.33,F({room:.4}));return;}
    if(id==='beam-heat'){k=k||1;this.noise(.18,.22*k,0,{f:1800,fEnd:3200,q:1.4});this.tone(659.26,.18,'sine',.12*k,0,659.26,F());return;}
    if(id==='beam-burns'){this.noise(.16,.30,0,{type:'highpass',f:2200});return;}
    if(id==='hollow-wakes'){this.noise(.5,.3,0,{f:360,fEnd:220,q:2});this.tone(65.41,1,'triangle',.14,.1,65.41,F({lp:420}));this.tone(261.63,1.2,'sine',.13,.14,261.63,F({room:.6}));return;}
    if(id==='hollow-winds'){this.noise(1,.34,0,{f:900,fEnd:2800,q:1.2});this.tone(523.25,1,'sine',.08,0,783.99,F({room:.4}));return;}
    if(id==='hollow-flares'){this.noise(.46,.42,0,{f:2600,fEnd:400,q:.7});this.tone(98,.4,'triangle',.18,0,49,{lp:700});this.tone(392,.7,'sine',.09,0,392,F({room:.5}));return;}
    if(id==='hollow-rests'){this.noise(.35,.40,0,{f:600,fEnd:220,q:1});return;}
    if(id==='hollow-cut'){this.noise(.10,.34,0,{type:'highpass',f:2000});this.noise(.2,.26,.04,{f:1100,fEnd:500});this.tone(82,.5,'triangle',.24,.42,46);return;}
    if(id==='hollow-warm'){[[261.63,.1],[392,.34],[587.33,.6],[659.26,.9]].forEach(([f,at])=>this.tone(f,1.2,'triangle',.12,at,f,F({lp:2400,room:.5})));return;}
    if(id==='ember-stays'){this.noise(.2,.16,0,{f:2400,fEnd:1200,q:1});this.tone(392,.4,'triangle',.07,.03,392,F({lp:2000}));return;}
    if(id==='ember-fades')this.noise(.24,.28,0,{f:1300,fEnd:400,q:1});
  }
  /** The cracked toll's own sounds (v3.8). */
  toll(id){
    const F=o=>({fixed:true,...o});
    if(id==='wake'){this.tone(146.83,1.5,'triangle',.11,0,146.83,F({cents:-16,lp:900,room:.6}));this.tone(220,1.4,'sine',.06,.06,220,F({cents:19,room:.6,echo:.3}));this.noise(.5,.08,0,{type:'lowpass',f:420});return;}
    if(id==='ring-tell'){this.tone(294,.5,'triangle',.1,0,147,{lp:700});this.tone(196,.45,'sine',.06,.05,196,F({cents:-18,room:.4}));return;}
    if(id==='ring2-tell'){for(const [u,at] of [[1,0],[9/8,.26]]){this.tone(294*u,.26,'triangle',.1,at,147*u,{lp:700});this.tone(196*u,.24,'sine',.06,at+.03,196*u,F({cents:-18,room:.4}));}return;}   // two of them are coming, the second a tone higher
    if(id==='ring'||id==='ring-2'){const u=id==='ring-2'?165/147:1;this.tone(147*u,.32,'triangle',.1,0,73*u);this.tone(235*u,.28,'sine',.055,0,196*u,F({room:.4}));this.noise(.22,.095,0,{f:480,fEnd:240,q:1.2});return;}
    if(id==='root-tell'){for(let k=0;k<3;k++)this.noise(.06,.34,k*.14,{f:1800+k*350,q:2.2});this.tone(620,.18,'triangle',.07,.1,780,{lp:1400});return;}
    if(id==='root'){for(let k=0;k<4;k++)this.noise(.34,.22-.02*k,k*.19,{f:2400-k*330,fEnd:1700-k*260,q:1.3,room:.3});return;}
    if(id==='shard-tell'){for(let k=0;k<3;k++){const f=[988,880,1175][k];this.tone(f,.16,'sine',.09,k*.13,f,F({cents:k%2?18:-15,room:.5}));}return;}
    if(id==='shard-land'){this.noise(.06,.08,0,{type:'highpass',f:2200});this.tone(587,.16,'triangle',.078,0,294,{lp:1800});return;}
    if(id==='orb-tell'){this.tone(220,.48,'triangle',.1,0,440,{lp:800,lpEnd:1800,room:.4});this.tone(440,.45,'sine',.05,.04,880,{cents:16,room:.45});return;}
    if(id==='orb-throw'){this.tone(523,.12,'triangle',.11,0,261,{room:.3});this.noise(.05,.1,0,{f:1600,fEnd:700,q:1.4});return;}
    if(id==='roll-tell'){this.tone(110,.55,'sawtooth',.11,0,165,{lp:380,lpEnd:720});this.noise(.5,.1,0,{f:360,fEnd:620,q:1.5});return;}
    if(id==='roll'){this.noise(.45,.12,0,{f:420,fEnd:260,q:.9});this.tone(130,.4,'triangle',.1,0,98);return;}
    if(id==='wall'){this.tone(98,.32,'triangle',.14,0,49);this.noise(.18,.15,0,{type:'lowpass',f:750});this.tone(235,.45,'sine',.055,.02,235,F({cents:-20,room:.5}));return;}
    if(id==='open'){this.tone(392,.28,'triangle',.1,.06,294);this.tone(587.33,.45,'sine',.07,.18,587.33,F({room:.6}));return;}
    if(id.startsWith('crack-')){                                     // each crack that goes dark leaves one more true note
      const n=+id.slice(6);this.tone(146.83,1.1,'triangle',.08,0,146.83,F({lp:900,room:.5}));
      [293.66,440,587.33].slice(0,n+1).forEach((f,k)=>this.tone(f,1.2,'sine',.085-.015*k,k*.07,f,F({room:.65,echo:.3})));this.music.duck(-3,1.2);return;}
    if(id==='still'){                                                // two notes that never agreed come together, and only then ring out
      this.tone(291.3,.45,'triangle',.095,.04,293.66,F({lp:1400,room:.65}));this.tone(444.3,.45,'sine',.075,.04,440,F({room:.7}));
      [146.83,293.66,440,587.33].forEach((f,k)=>this.tone(f,2.6-.1*k,'sine',.075-.012*k,.38,f,F({room:.85,echo:.45})));return;}
  }
  /** What a region says by itself, seldom and under everything else (v5.6, the sound bot): a drop, earth settling, a pane, bronze. */
  ambient(id){
    if(id==='amb-water')this.tone(880,.09,'sine',.04,0,1320,{fixed:true,room:.85,echo:.35});
    else if(id==='amb-root'){this.noise(.45,.055,0,{f:260,fEnd:150,q:1.4,room:.65});this.tone(110,.35,'triangle',.03,0,98,{lp:280,room:.6});}
    else if(id==='amb-glass'){this.noise(.32,.035,0,{f:2200,fEnd:3200,q:2.6,room:.75});this.tone(1174.66,.55,'sine',.022,0,1174.66,{fixed:true,room:.8});}
    else if(id==='amb-shade'){this.noise(.5,.045,0,{f:420,fEnd:240,q:1.3,room:.7});this.tone(174.61,.4,'sine',.022,.1,174.61,{fixed:true,room:.8});}
    else if(id==='amb-bell')this.tone(293.66,1.2,'sine',.025,0,293.66,{fixed:true,room:.85});
  }
  /** Over the greenhouse (v4.0, the sound bot): the leaf opens and shuts; a column of rising wind breathes, quicker the
   *  nearer it is (p: 0..1), one breath at a time; five glass chimes, D F A C D; the glasswing and the bellowbloom. */
  sky(id,p){
    const F=o=>({fixed:true,...o});
    if(id==='updraft'){this.noise(.32,.05+.09*p,0,{f:520+380*p,fEnd:1100+700*p,q:1.8,room:.55});this.tone(293.66,.26,'sine',.03+.045*p,0,440,F({room:.55}));return;}
    if(id==='glide-open'){this.noise(.13,.11,0,{f:1200,fEnd:2400,q:1.3,room:.45});this.tone(392,.14,'triangle',.09,0,587.33,{lp:1800,room:.45});return;}
    if(id==='glide-shut'){this.noise(.07,.1,0,{f:1800,fEnd:700,q:1.4});this.tone(440,.08,'sine',.085,0,293.66);return;}
    if(id.startsWith('sky-chime-')&&id.length===11){
      const f=[587.33,698.46,880,1046.5,1174.66][+id[10]];
      this.tone(f,.95,'sine',.095,0,f,F({room:.75,echo:.45}));this.tone(f*2.76,.42,'sine',.022,.01,f*2.76,F({cents:5,room:.7}));this.noise(.018,.045,0,{type:'highpass',f:4200});return;}
    if(id==='sky-chime-done'){[293.66,440,698.46,1174.66].forEach((f,k)=>this.tone(f,1.8,'sine',.085-.0115*k,.18+k*.07,f,F({room:.85,echo:.45})));this.music.duck(-3,1.4);return;}
    if(id==='sky-chime-drop'){this.tone(440,.28,'sine',.085,0,293.66,F({room:.55}));return;}
    if(id==='glass-tell'){this.tone(1318.5,.48,'sine',.085,0,1760,{cents:12,room:.5});this.tone(2637,.42,'sine',.04,.04,3520,{cents:-10,room:.5});this.noise(.36,.07,0,{f:2800,fEnd:4600,q:3});return;}
    if(id==='glass-dive'){this.tone(1568,.18,'triangle',.1,0,440,{lp:3200});this.noise(.16,.11,0,{f:3600,fEnd:1100,q:1.6});return;}
    if(id==='glass-lock'){this.tone(1760,.09,'sine',.13,0,2349,F({room:.4}));return;}
    if(id==='glass-stick'){this.tone(740,.14,'triangle',.095,0,392);this.noise(.05,.11,0,{f:2400,fEnd:900,q:1.2});return;}
    if(id==='bellow-in'){this.noise(.55,.12,0,{f:360,fEnd:980,q:1.5,room:.4});this.tone(196,.5,'triangle',.09,0,293.66,{lp:750,lpEnd:1300});return;}
    if(id==='bellow-out'){this.noise(.75,.14,0,{f:1150,fEnd:420,q:1,room:.5});this.tone(180,.35,'triangle',.095,0,110,{lp:650});return;}
  }
  /** The way home (v3.9, the sound bot): the dark at the keeper's back is a pulse that quickens as it nears (p: 0..1),
   *  one short sound at a time, so that nothing is left sounding when a room changes or the game is paused. */
  road(id,p){
    const F=o=>({fixed:true,...o});
    if(id==='dark-near'){this.tone(98,.28,'triangle',.04+.055*p,0,73,{lp:260+220*p,room:.45});this.tone(196,.24,'sine',.015+.035*p,0,146,{cents:-22,room:.5});this.noise(.22,.025+.06*p,0,{f:850+350*p,fEnd:460,q:1.8,room:.4});return;}
    if(id==='dark-burn'){this.noise(.14,.12,0,{f:1600,fEnd:650,q:1.2});this.tone(130,.14,'sawtooth',.095,0,82,{lp:520});return;}
    if(id==='dark-hold'){this.tone(146.83,.45,'triangle',.1,.06,82,{lp:520,lpEnd:180,room:.55});this.tone(587.33,.6,'sine',.075,.08,587.33,F({cents:4,room:.7,echo:.3}));this.noise(.35,.09,.06,{f:1400,fEnd:380,q:1.3,room:.5});return;}
    if(id==='dark-resume'){this.tone(98,.35,'sawtooth',.1,0,130,{lp:320,lpEnd:600,room:.4});return;}
  }
  /** (v4.8, the sound bot's numbers) The clean ring: a plate struck, a plate only stepped on, the stones that stand up behind it like
   *  a set of stone chimes and sink again, the ring and the bell's stroke gone still in each other, two rings in one gate. */
  clean(id,k){
    const T={fixed:true},f=[349.23,440,523.25,587.33][Math.max(0,Math.min(3,k))];
    if(id==='plate-ring'){this.tone(146.83,.22,'triangle',.1,0,73.42,{...T,lp:900});this.tone(293.66,.75,'sine',.08,0,293.66,{...T,room:.65,echo:.3});this.tone(440,.65,'sine',.065,.02,440,{...T,room:.7,echo:.3});this.tone(587.33,.55,'sine',.04,.04,587.33,{...T,room:.7});this.tone(810,.22,'sine',.022,.01,810,{...T,room:.6});this.noise(.07,.1,0,{f:1400,fEnd:520,q:1.3,room:.45});this.music.duck(-2,.5);}
    else if(id==='plate-tap'){this.tone(293.66,.26,'sine',.08,0,293.66,{...T,room:.55});this.tone(587.33,.2,'sine',.046,.01,587.33,{...T,room:.55});this.noise(.035,.045,0,{f:1200,fEnd:680,q:1.8});}
    else if(id==='stone-rise'){this.tone(f,.38,'triangle',.095,0,f,{...T,lp:f*2.8,room:.55,echo:.25});this.tone(f*2,.18,'sine',.035,.008,f*2,{...T,room:.5});this.noise(.07,.085,0,{f:380,fEnd:760,q:1.4,room:.4});}
    else if(id==='stone-sink'){this.tone(f*.5,.18,'triangle',.09,0,f*.375,{...T,lp:650,room:.45});this.noise(.14,.09,0,{f:520,fEnd:210,q:1.2,room:.45});}
    else if(id==='ring-cancel'){this.tone(291,.22,'triangle',.095,0,293.66,{...T,lp:1400,lpEnd:420,room:.5});this.tone(444,.22,'sine',.07,0,440,{...T,room:.55});this.noise(.14,.095,0,{f:1600,fEnd:420,q:1.6,room:.5});this.tone(587.33,.34,'sine',.055,.14,587.33,{...T,room:.65});this.music.duck(-2,.45);}
    else if(id==='ring-chord'){this.tone(293.66,.75,'triangle',.085,0,293.66,{...T,lp:1600,room:.65});this.tone(349.23,.72,'sine',.065,.02,349.23,{...T,room:.65});this.tone(440,.78,'sine',.065,.04,440,{...T,room:.65});this.tone(587.33,.85,'sine',.055,.06,587.33,{...T,cents:4,room:.75,echo:.35});this.noise(.12,.07,0,{f:1100,fEnd:2400,q:1.5});this.music.duck(-3,.8);}
    else if(id==='ring-miss'){this.tone(349.23,.18,'triangle',.085,0,311.13,{...T,lp:1100,room:.45});this.tone(440,.18,'sine',.065,.05,392,{...T,cents:-18,room:.45});this.noise(.12,.08,0,{f:950,fEnd:380,q:1.4});}
  }
  /** (v4.6) What the wind moves, in the key of the garden: the sound bot's numbers. `p`: for a pinwheel the how-manieth that
   *  spins, for its last second how far through it is, for the water its height 0..1 (falling: minus one less it). */
  works(id,p){
    const F=o=>({fixed:true,...o});
    if(id==='vane'){const f=[587.33,698.46,880][Math.min(2,p)];this.noise(.14,.11,0,{f:1100,fEnd:2600,q:1.4,room:.45});this.tone(f,.24,'triangle',.095,0,f*1.19,F({lp:2200,room:.55,echo:.25}));return;}
    if(id==='tick'){this.tone(880+166*p,.055,'sine',.095,0,698.46,F({room:.3}));this.noise(.018,.09,0,{f:2400+800*p,q:2.8});return;}
    if(id==='open'){this.noise(.22,.11,0,{f:420,fEnd:1100,q:1.2,room:.5});this.tone(293.66,.28,'triangle',.095,0,440,F({lp:1500,room:.55}));this.tone(587.33,.45,'sine',.075,.08,587.33,F({room:.65,echo:.3}));return;}
    if(id==='back'){this.tone(440,.16,'sine',.09,.05,880,F({room:.5}));this.noise(.12,.08,.05,{f:1400,fEnd:3000,q:1.3,room:.4});return;}
    if(id==='loose'){this.tone(130.81,.22,'triangle',.1,0,98,F({lp:620,room:.5}));this.noise(.2,.11,0,{f:520,fEnd:240,q:1.8,room:.5});return;}
    if(id==='knock'){this.tone(698.46,.07,'triangle',.095,0,587.33,F({lp:1800,room:.35}));this.noise(.03,.1,0,{f:1700,q:2.2,room:.3});return;}
    if(id==='dry'){this.tone(110,.2,'triangle',.1,.06,87.31,F({lp:480,room:.55}));this.noise(.1,.1,.06,{f:380,fEnd:200,q:1.3,room:.5});return;}
    if(id==='far'){this.noise(2.3,.05*p,0,{f:520,fEnd:380,q:.8,room:.9});this.noise(1.7,.035*p,.5,{f:900,fEnd:640,q:.9,room:.9});return;}
    if(id==='shut'){this.noise(.16,.12,0,{f:900,fEnd:280,q:1.1,room:.45});this.tone(349.23,.22,'triangle',.095,0,146.83,F({lp:1100,room:.5}));return;}
    if(id==='wheel'){this.tone(146.83,.26,'triangle',.1,0,220,F({lp:900,room:.5}));this.noise(.18,.12,0,{f:480,fEnd:1200,q:1.2,room:.5});this.noise(.09,.085,.12,{f:1400,fEnd:650,q:1.4,room:.55});return;}
    if(id==='water'){const up=p>=0,h=up?p:p+1,f=146.83*3**h;this.noise(.24,.09,0,{f:360+680*h,fEnd:360+680*h+(up?180:-180),q:1.6,room:.6});this.tone(f,.22,'sine',.055,0,f*(up?1.06:.94),F({room:.6}));return;}
    if(id==='sail'){this.noise(.55,.13,.04,{f:750,fEnd:1650,q:1.1,room:.55});this.tone(293.66,.42,'sine',.07,.04,440,F({room:.6,echo:.25}));this.tone(146.83,.36,'triangle',.065,.04,174.61,F({lp:700,room:.5}));return;}
    if(id==='in'){this.tone(196,.16,'sine',.105,0,98,{room:.55});this.tone(261.63,.13,'sine',.07,.05,523.25,{room:.6});this.noise(.18,.12,0,{f:1100,fEnd:380,q:1,room:.6});return;}
    if(id==='out'){this.tone(293.66,.14,'sine',.095,0,587.33,{room:.55});this.noise(.12,.1,0,{f:900,fEnd:2400,q:1.4,room:.55});return;}
    if(id==='wet'){this.noise(.14,.12,0,{f:520,fEnd:240,q:1.6,room:.55});this.tone(174.61,.14,'triangle',.095,0,110,{lp:500,room:.5});this.tone(349.23,.08,'sine',.05,.04,440,{room:.5});return;}
    if(id==='flow'){this.noise(1.6,.16,0,{f:1200,fEnd:280,q:.9,room:.85});this.tone(146.83,1.4,'triangle',.1,0,110,F({lp:750,lpEnd:320,room:.75}));[293.66,349.23,440,587.33].forEach((f,k)=>this.tone(f,1.5,'sine',.085-.01*k,.16+k*.12,f,F({room:.85,echo:.45})));this.music.duck(-3,1.6);}
  }
  /** The place's light, as the music hears it: 'day' | 'sleep' | 'awake' | 'dawn'. */
  mood(state){this.music.setState(state);}
  /** The moods of the places next door, so that their pieces are here before one walks in. */
  beside(states){this.music.box.beside(states);}
  /** The game is paused: the music goes behind a wall. */
  pause(on){this.music.muffle(on);}
  /** The score steps back for a scene and stays back (`on`), then returns over `seconds`. */
  hush(on,seconds=on?.4:1.8,db=-8){this.music.hold(on?db:0,seconds);}
  /** Play a sound by its name. `stage` (whiff only): 0, 1, 2, how much heavier the miss was: each a little lower. */
  play(id,stage=0){
    if(!this.enabled||!this.ctx)return;
    // no two plays are quite alike: 4 % of pitch and of level, from a seeded coin (the tuned sounds keep their pitch)
    this.pitch=1+(this.rand()-.5)*.08;this.gain=1+(this.rand()-.5)*.08;
    if(this.files[id]){this.sample(id,stage>0&&stage<1?stage:1);if(id==='hit'||id==='kindle'||id==='stomp')this.music.duck();if(id==='bell')this.music.duck(-3,1.4);if(id==='hollow-flares'||id==='hollow-cut')this.music.duck(-3,.9);return;}
    const T={fixed:true};                                              // tuned: these stay in the music's key
    if(id.startsWith('dark-')){this.road(id,stage);return;}
    if(id.startsWith('amb-')){this.ambient(id);return;}
    if(/^(sky-|glide-|glass-|bellow-|updraft)/.test(id)){this.sky(id,+stage||0);return;}
    // the home bell, far off and failing: its four lowest partials behind a wall
    if(id==='bell-faint'){for(const [k,v,len] of [[.5,.055,1.8],[1,.03,1.5],[1.2,.018,1.2],[1.5,.014,.9]])this.tone(196*k,len,'sine',v,0,196*k,{...T,lp:700,cents:-10,room:.85});return;}
    if(id.startsWith('far-answer-')){const f=LIGHT_NOTES[Math.min(8,+id.slice(11)||0)][0];this.tone(f,.75,'sine',.09,0,f,{...T,room:.8,echo:.4});this.noise(.12,.03,0,{f:1200,fEnd:2200,q:1.5});return;}
    if(id==='home-beacon'){                                            // the beacon catches: D opens into its major
      this.noise(.32,.12,0,{f:600,fEnd:2200,q:1.1,room:.6});
      for(const [f,d,w,v,at,o] of [[146.83,2.8,'triangle',.1,0,{lp:900,room:.75}],[293.66,2.6,'sine',.085,.18,{room:.8,echo:.35}],[440,2.5,'sine',.075,.24,{room:.85,echo:.4}],[369.99,2.5,'sine',.075,.36,{cents:4,room:.85,echo:.4}],[587.33,2.4,'sine',.06,.52,{cents:-4,room:.85,echo:.45}]])this.tone(f,d,w,v,at,f,{...T,...o});
      return;}                                                       // (no duck: it would lift the home's hush at once; main.js brings the music back)
    if(id==='jump'){this.tone(260,.13,'sine',.12,0,520,{lp:2500});this.noise(.012,.05,0,{type:'highpass',f:3000});}
    if(id==='double'){this.tone(440,.18,'sine',.12,0,880,{lp:2500});this.tone(660,.3,'sine',.1,.04,660,{lp:2500});this.noise(.012,.05,0,{type:'highpass',f:3200});}
    if(id==='dash'){this.tone(320,.19,'triangle',.1,0,65);this.noise(.2,.09,0,{f:900,fEnd:2600,q:1.2});}                 // a breath of wind
    // (v3.4, the design bot) a stroke that met nothing in the duel: a dull, short breath of air, lower than the swing
    // (v3.4.1, the sound bot's numbers) the second and third miss in a row: lower, longer and fuller, the low tone kept at
    // 54 Hz or more with its octave above it, so that a small speaker hears them as heavier and not as weaker
    if(id==='whiff'){const [f,fEnd,q,len,g,lo,loEnd,loLen,loG,oct,octLen]=[[880,380,1,.12,.11,92,60,.11,.09,0,0],[740,320,.9,.15,.125,84,58,.15,.085,.04,.14],[620,260,.85,.18,.14,76,54,.19,.08,.055,.18]][Math.min(2,stage)];
      this.noise(len,g,0,{f,fEnd,q});this.tone(lo,loLen,'sine',loG,0,loEnd);if(oct)this.tone(lo*2,octLen,'sine',oct,0,loEnd*2);return;}   // (v3.4: under the score at 520 Hz, above the duel's low pad)
    // (v3.4.1, the design bot) pressed while the blade is heavy: it stirs and falls back, small and low
    // (v3.6) the garden's creatures: seen (two short notes up), folded (a dry rattle drawn in), thrown (a short rush)
    if(id==='foe-notice'){if(this.ctx&&this.ctx.currentTime-(this.noticed??-1)<.12)return;this.noticed=this.ctx?.currentTime;this.tone(392,.07,'triangle',.09,0,440);this.tone(587.33,.1,'triangle',.095,.07,622);return;}   // (two that see the keeper at once say it once)
    if(id==='foe-windup'){this.noise(.26,.11,0,{f:900,fEnd:2200,q:2.2});this.tone(146.83,.28,'sawtooth',.095,0,220,{lp:650,lpEnd:1300});return;}
    // v5.7 (the sound bot): the three that came with the regions, and the beetle's spring: clear where the lunge is rough
    if(id==='duel-fold-late'){for(const [f,at] of [[440,0],[587.33,.08],[440,.16]])this.tone(f,.07,'triangle',.09,at,f,{lp:1600,room:.5});this.noise(.3,.09,0,{f:700,fEnd:1300,q:1.6,room:.5});return;}
    if(id==='foe-leap-tell'){this.tone(220,.24,'triangle',.095,0,392,{lp:1200});this.noise(.16,.1,0,{f:1100,fEnd:2400,q:2});return;}
    if(id==='skim-tell'){this.noise(.36,.12,0,{f:650,fEnd:1750,q:1.6,room:.5});this.tone(220,.34,'sine',.09,0,349.23,{room:.5});return;}
    if(id==='skim-slide'){this.noise(.35,.14,0,{f:1450,fEnd:520,q:1.1,room:.55});this.tone(261.63,.28,'triangle',.09,0,146.83,{lp:1100,room:.5});return;}
    if(id==='skim-bonk'){this.tone(165,.14,'triangle',.11,0,82,{lp:750,room:.45});this.tone(440,.1,'sine',.06,.02,293.66,{room:.5});this.noise(.08,.12,0,{f:950,fEnd:320,q:1.2});return;}
    if(id==='hang-tell'){this.noise(.04,.09,0,{type:'highpass',f:3200});this.tone(587.33,.24,'sine',.085,.02,587.33,{fixed:true,cents:-18,room:.6});this.tone(880,.18,'sine',.05,.08,880,{fixed:true,cents:16,room:.6});return;}
    if(id==='hang-drop'){this.tone(130.81,.3,'triangle',.11,0,65.41,{lp:720,room:.55});this.tone(220,.26,'sine',.055,.01,196,{fixed:true,cents:-14,room:.55});this.noise(.12,.11,0,{f:540,fEnd:220,q:1.2,room:.45});return;}
    if(id==='mole-dig'){this.noise(.22,.11,0,{f:320,fEnd:180,q:1.3,room:.35});this.tone(98,.18,'triangle',.075,0,73,{lp:320});return;}
    if(id==='mole-tell'){this.noise(.32,.14,0,{f:280,fEnd:820,q:1.4,room:.4});this.tone(110,.3,'triangle',.095,0,174.61,{lp:520,lpEnd:950});return;}
    if(id==='mole-pop'){this.tone(146.83,.16,'triangle',.11,0,293.66,{lp:1100});this.noise(.12,.13,0,{f:1100,fEnd:380,q:1,room:.4});return;}
    if(id==='foe-lunge'){this.noise(.16,.12,0,{f:1100,fEnd:320,q:.9});this.tone(165,.16,'triangle',.11,0,78);return;}
    if(BLOOM[id]){for(const v of BLOOM[id])v[0]==='n'?this.noise(...v.slice(1)):this.tone(...v);return;}
    if(id==='bell-pulse'){this.pulse(Math.max(0,Math.min(1,stage||0)));return;}
    if(id.startsWith('works-')){this.works(id.slice(6),stage);return;}
    if(/^(plate|stone|ring)-(ring|tap|rise|sink|cancel|chord|miss)$/.test(id)){this.clean(id,stage|0);return;}
    // (v3.7) the stomp: drawn up (a short breath in), landed (a low bronze stroke under the grit); the slab gives, breaks;
    // a shard hums on D and its fifth, a little sour, and closes on the clean fifth when it is stilled; the pod and its seed
    if(id==='stomp-draw'){this.noise(.08,.095,0,{f:700,fEnd:2100,q:1.3});this.tone(220,.09,'triangle',.095,0,330);return;}
    if(id==='stomp'){this.tone(98,.3,'triangle',.17,0,41);this.tone(196,.5,'sine',.06,.01,196,{fixed:true,room:.45});this.tone(541,.32,'sine',.028,.01,541,{fixed:true,room:.5});this.noise(.14,.16,0,{type:'lowpass',f:620});this.music.duck();return;}
    if(id==='stomp-bounce'){this.tone(196,.14,'sine',.1,.02,392);return;}
    if(id==='slab-stir'){this.noise(.11,.12,0,{f:680,fEnd:340,q:1});this.tone(115,.1,'triangle',.095,0,82);return;}
    if(id==='slab'){this.noise(.3,.19,0,{type:'lowpass',f:1500,fEnd:260});for(let k=0;k<5;k++)this.noise(.03,.1,.05+k*.055+this.rand()*.02,{f:1500-k*190,q:1.6});this.tone(86,.36,'triangle',.14,0,46);return;}
    if(id==='chime-hum'){this.tone(293.66,1.5,'sine',.045,0,293.66,{fixed:true,cents:-14,room:.7,echo:.3});this.tone(440,1.3,'sine',.03,.02,440,{fixed:true,cents:17,room:.7});return;}
    if(id==='chime-still'){this.tone(293.66,1.6,'triangle',.1,.04,293.66,{fixed:true,lp:1500,room:.6,echo:.3});this.tone(440,1.7,'sine',.075,.05,440,{fixed:true,room:.7,echo:.35});this.tone(587.33,1.5,'sine',.045,.12,587.33,{fixed:true,room:.7});this.music.duck(-3,1.2);return;}
    // v3.8 (the sound bot): the cracked toll. What is jumped sounds of low bronze, what is stood under of dry root with no
    // pitch at all, what is struck back is the pod's own swell with metal in it; only the charge has a saw in it.
    if(/^(lamp-|roots-|walker-|bird-|mother-)/.test(id)){this.dusk(id);return;}
    if(/^(beam-|hollow-|ember-(stays|fades))/.test(id)){this.tower(id,+stage||0);if(id==='hollow-flares'||id==='hollow-cut')this.music.duck(-3,.9);return;}
    if(id.startsWith('boss-')){this.toll(id.slice(5));return;}
    if(id==='pod-swell'){this.tone(174,.5,'triangle',.095,0,349,{lp:700,lpEnd:1500});return;}
    if(id==='pod-spit'){this.tone(420,.1,'triangle',.11,0,150);this.noise(.05,.1,0,{f:1300,fEnd:600,q:1.2});return;}
    if(id==='seed-back'){this.tone(880,.12,'triangle',.1,0,1320,{lp:3600});this.noise(.02,.07,0,{type:'highpass',f:3400});return;}
    if(id==='seed-burst'){this.tone(320,.065,'triangle',.09,0,120);this.noise(.08,.12,0,{f:1200,fEnd:420,q:1});return;}
    if(id==='heft'){this.noise(.05,.09,0,{f:420,fEnd:240,q:1});this.tone(110,.07,'sine',.085,0,82);return;}
    // (v4.1) the other cuts: up = the breath rises, the thrust = short and thin, in the air = a longer turn of it
    if(id==='swing-rise'){this.tone(120,.12,'triangle',.13,0,230);this.noise(.13,.1,0,{f:800,fEnd:2300,q:1});}
    if(id==='swing-thrust'){this.tone(260,.08,'triangle',.13,0,90);this.noise(.09,.12,.02,{f:3200,fEnd:1500,q:1.6});}
    if(id==='swing-air'){this.tone(200,.17,'triangle',.12,0,70);this.noise(.19,.1,0,{f:1200,fEnd:2400,q:1.2});}
    if(id==='swing'){this.tone(180,.12,'triangle',.14,0,50);this.noise(.13,.1,0,{f:1800,fEnd:700,q:1});}
    if(id==='hit'){this.tone(90,.15,'sawtooth',.12,0,35);this.tone(700,.08,'triangle',.1);this.noise(.05,.13,0,{type:'lowpass',f:2400});this.music.duck();}
    if(id==='hurt'){this.tone(150,.32,'sawtooth',.14,0,50,{lp:900});this.noise(.08,.07,0,{type:'lowpass',f:1200});}
    if(id==='gem'){for(const c of [0,4]){this.tone(880,.22,'sine',c?.06:.12,0,880,{...T,cents:c,echo:.5});this.tone(1320,.3,'sine',c?.04:.08,.05,1320,{...T,cents:c,echo:.5});}}
    if(id==='save')for(let i=0;i<3;i++)for(const c of [0,4])this.tone([330,440,660][i],.6,'sine',c?.06:.13,i*.12,[330,440,660][i],{...T,cents:c,echo:.4,room:.2});
    if(id==='upgrade'||id==='win')for(let i=0;i<6;i++)for(const c of [0,4])this.tone([294,440,587,660,880,1174][i],1.3,'sine',c?.05:.12,i*.12,[294,440,587,660,880,1174][i],{...T,cents:c,echo:.35,room:.3});
    if(id==='land'){this.tone(65,.08,'triangle',.09,0,35);this.noise(.07,.11,0,{type:'lowpass',f:420});}
    // the story (v2.8): a memory comes back (a fifth and its octave, in the score's key, softer and longer than a shard);
    // an echo speaks (a low breath that falls a little)
    // (v5.4, the sound bot) the opening: one spark on its way down, and the wick that takes it. Close and small; the music is not touched
    if(id==='dry-wings'){for(let k=0;k<5;k++)this.noise(.09,.24,k*.17+(k%2)*.05,{type:'bandpass',f:1600-k*90,q:1.7,room:.65});return;}   // (v5.5, the sound bot: wings, and not the cry they strike with)
    if(id==='first-spark'){this.tone(880,1.5,'sine',.04,0,587.33,{...T,room:.8,echo:.4});return;}
    if(id==='first-light'){this.tone(293.66,1.6,'sine',.05,0,293.66,{...T,room:.5});this.tone(440,1.8,'sine',.036,.05,440,{...T,room:.6,echo:.2});for(let k=0;k<4;k++)this.noise(.02,.028,.02+k*.06,{type:'highpass',f:2600});return;}
    if(id==='memory')for(const c of [0,5]){this.tone(587,.5,'sine',c?.05:.1,0,587,{...T,cents:c,echo:.5,room:.4});this.tone(880,.8,'sine',c?.04:.085,.14,880,{...T,cents:c,echo:.5,room:.4});this.tone(1174,.9,'sine',c?.02:.045,.3,1174,{...T,cents:c,echo:.5,room:.5});}
    if(id==='memory')this.lastMemory=this.ctx.currentTime;
    // v2.9 (the sound bot's numbers): each keeper has a few notes of their own, a vision has a bed under the play, and
    // a room that is wholly remembered closes on four rising notes
    if(Object.hasOwn(VOICES,id))this.seq(VOICES[id],this.ctx.currentTime-(this.lastMemory??-9)<.8?.25:0);   // (not on top of a memory that just rang)
    // v2.10 (the sound bot): the last story's four scenes. A flower opens; the four keepers' phrases enter one after
    // another and settle on one low note; a moth folds into a neighbour; twelve far lights answer up a D major ninth
    // (never the dawn's five notes) and close on its chord.
    // v3.0 (the sound bot's numbers): the far road. The gusts keep to the low push of the air and the high grain of it,
    // out of the band the keeper's own sounds use; the fire has four small sounds; each garden has one of its own.
    if(id==='gust-rise'){this.noise(.4,.16,0,{type:'bandpass',f:220,fEnd:680,q:1.1,room:.55});this.tone(110,.38,'sine',.05,.02,164.81,{room:.45,fixed:true});}
    if(id==='gust-blow'){this.noise(1.3,.3,0,{type:'bandpass',f:320,fEnd:480,q:.9,room:.65});this.noise(1.1,.12,.1,{type:'bandpass',f:2400,fEnd:1800,q:1.6,room:.6});}
    if(id==='gust-fall'){this.noise(.55,.16,0,{type:'bandpass',f:540,fEnd:140,q:1,room:.7});this.tone(146.83,.45,'sine',.045,0,82.41,{room:.55,fixed:true});}
    if(id==='ember-take'){this.noise(.14,.045,0,{type:'bandpass',f:1400,fEnd:2800,q:1.3,room:.5});this.tone(293.66,.25,'triangle',.085,0,293.66,{lp:1600,room:.5,fixed:true});this.tone(440,.4,'sine',.095,.07,440,{cents:4,room:.65,echo:.3,fixed:true});}
    if(id==='ember-low'){this.tone(587.33,.14,'sine',.055,0,440,{room:.45,fixed:true});this.noise(.08,.02,.02,{type:'bandpass',f:1900,fEnd:900,q:1.8,room:.35});}
    if(id==='ember-out'){this.noise(.28,.14,0,{type:'bandpass',f:2600,fEnd:420,q:1.1,room:.6});this.tone(349.23,.38,'triangle',.11,.02,110,{lp:900,lpEnd:220,room:.55,fixed:true});}
    if(id==='ember-back'){this.noise(.16,.035,0,{type:'bandpass',f:700,fEnd:2200,q:1.4,room:.5});this.tone(293.66,.24,'sine',.08,0,440,{room:.55,fixed:true});this.tone(587.33,.42,'sine',.085,.09,587.33,{room:.65,echo:.25,fixed:true});}
    if(id==='warm-stone'){this.noise(.18,.022,0,{type:'bandpass',f:600,fEnd:1300,q:1.2,room:.6});this.tone(220,.36,'triangle',.075,0,220,{lp:950,lpEnd:1400,room:.6,fixed:true});this.tone(329.63,.38,'sine',.07,.06,329.63,{cents:4,room:.65,echo:.25,fixed:true});}
    if(id==='mint-cut'){this.noise(.11,.2,0,{type:'bandpass',f:3200,fEnd:1400,q:1.5,room:.35});this.tone(880,.14,'triangle',.1,.01,587.33,{lp:2800,room:.4});}
    if(id.startsWith('far-light-')&&FAR_OWN[id.slice(10)]){this.noise(.35,.03,0,{type:'bandpass',f:800,fEnd:2400,q:1.2,room:.6});this.seq(FAR_LIGHT);this.seq(FAR_OWN[id.slice(10)]);this.music.duck(-3,1.4);}
    if(id==='truth-bloom'){this.noise(1.6,.03,0,{type:'bandpass',f:400,fEnd:1400,q:1.6,room:.75});this.seq(TRUTH_BLOOM);}
    if(id==='truth-gather'){this.seq(VOICES['voice-orin'],0,.85);this.seq(VOICES['voice-sera'],.9,.9);this.seq(VOICES['voice-mir'],2.1,.9);this.seq(VOICES['voice-taren'],3.3,.85);this.tone(146.83,2,'sine',.065,3.85,146.83,{room:.75,fixed:true});}
    if(id==='truth-turn'){this.noise(.16,.025,0,{type:'bandpass',f:900,fEnd:350,q:1.2,room:.55});this.seq(TRUTH_TURN);}
    if(id==='truth-lights'){for(let i=0;i<12;i++){const [f,d,v]=LIGHT_NOTES[i];this.tone(f,d,'sine',v,LIGHT_TIMES[i],f,{room:.8,echo:.4,fixed:true});}this.seq(LIGHT_CHORD);}
    if(Object.hasOwn(VISIONS,id)){
      this.seq(VISIONS[id],.25);this.music.duck(-3,2.8);
      if(id==='vision-night')this.noise(3.2,.035,.25,{type:'bandpass',f:380,fEnd:180,q:2.2,room:.75});                    // a cold wind
    }
    // the long night: a lantern catches, a room wakes, a lantern refuses, a gloom moth folds to strike
    if(id==='kindle'){
      this.tone(392,.5,'sine',.13,0,587,{...T,room:.3});this.tone(784,.7,'sine',.08,.08,784,{...T,room:.3});
      for(let k=0;k<5;k++)this.noise(.02,.05,k*.045+this.rand()*.02,{type:'highpass',f:2600});                             // the wick crackles
      this.music.duck();
    }
    if(id==='wake')for(let i=0;i<5;i++)this.tone([196,294,392,587,784][i],1.6,'sine',.12,i*.09,[196,294,392,587,784][i],{...T,lp:500,lpEnd:3200,room:.5});
    if(id==='deny')this.tone(140,.2,'sawtooth',.11,0,90,{lp:600,lpEnd:200});
    if(id==='gloom'){
      this.tone(520,.4,'sawtooth',.1,0,180);this.tone(260,.4,'triangle',.07,0,90);
      for(let k=0;k<6;k++)this.noise(.03,.045,k*.055,{f:1400,q:2});                                                      // wings
    }
    // v3.4 (the sound bot): the duel under the rose window is bell and glass ringing, never breaking. The lanterns
    // sink as it begins; each of his three folds sounds its own (M1 is the night's own 'gloom'); each layer of cloak
    // that comes away rings clearer than the last; the beacon losing a step, his name, his question, the meeting
    if(id==='duel-dim'){
      this.tone(440,.36,'triangle',.09,0,349.23,{...T,lp:1800,lpEnd:1100,room:.5});this.tone(349.23,.36,'triangle',.085,.34,293.66,{...T,lp:1100,lpEnd:640,room:.55});
      this.tone(293.66,.7,'sine',.09,.68,146.83,{...T,lp:640,lpEnd:320,room:.6});this.noise(.9,.05,0,{type:'bandpass',f:600,fEnd:180,q:1.1,room:.65});
    }
    if(id==='duel-fold-high'){
      this.tone(587.33,.2,'triangle',.09,0,880,{...T,room:.3});this.tone(783.99,.22,'sine',.08,.2,523.25,{...T,room:.35});
      for(let k=0;k<6;k++)this.noise(.03,.04,k*.06,{f:2200,q:2});
    }
    if(id==='duel-fold-back'){this.tone(520,.25,'sawtooth',.09,0,200);this.tone(260,.25,'triangle',.065,0,100);for(let k=0;k<4;k++)this.noise(.03,.04,k*.05,{f:1400,q:2});}
    if(id==='duel-fold-beacon'){
      this.tone(392,.5,'sine',.1,0,293.66,{...T,room:.4});this.tone(1174.66,.18,'sine',.045,.05,1174.66,{...T,room:.5});
      this.noise(.35,.05,0,{type:'bandpass',f:1100,fEnd:2400,q:1.4,room:.4});
    }
    if(id==='duel-peel-1'){this.tone(293.66,.9,'triangle',.1,0,293.66,{...T,lp:1400,room:.5});this.tone(587.33,.8,'sine',.07,0,587.33,{...T,room:.5});this.tone(810,.6,'sine',.03,0,810,{...T,room:.65});this.music.duck(-3,1.2);}
    if(id==='duel-peel-2'){this.tone(440,1.1,'sine',.1,0,440,{...T,room:.75,echo:.35});this.tone(880,1,'sine',.07,0,880,{...T,room:.75,echo:.35});this.tone(1318.5,.9,'sine',.045,0,1318.5,{...T,cents:4,room:.75,echo:.35});this.music.duck(-3,1.2);}
    if(id==='duel-peel-3'){this.tone(587.33,1.4,'sine',.1,0,587.33,{...T,room:.85,echo:.45});this.tone(880,1.3,'sine',.075,0,880,{...T,cents:4,room:.85,echo:.45});this.tone(1174.66,1.2,'sine',.05,0,1174.66,{...T,cents:-4,room:.85,echo:.45});this.music.duck(-3,1.2);}
    if(id==='duel-beacon-dim'){this.tone(440,.45,'triangle',.1,0,220,{...T,lp:1200,lpEnd:350,room:.4});this.noise(.35,.06,0,{type:'bandpass',f:1600,fEnd:450,q:1.1,room:.55});}
    if(id==='duel-call-name'){this.tone(293.66,.6,'sine',.09,0,293.66,{...T,room:.6});this.tone(440,1,'sine',.08,.6,440,{...T,cents:4,room:.8,echo:.4});this.tone(587.33,1,'sine',.06,.6,587.33,{...T,room:.8,echo:.4});}
    if(id==='duel-question'){this.tone(329.63,.5,'sine',.09,0,329.63,{...T,room:.6});this.tone(440,.8,'sine',.09,.45,440,{...T,room:.75,echo:.35});}
    if(id==='duel-reset'){this.tone(293.66,.8,'triangle',.1,0,110,{...T,lp:900,lpEnd:220,room:.7});this.noise(.5,.06,0,{type:'bandpass',f:1800,fEnd:300,q:1,room:.6});this.tone(293.66,.3,'sine',.045,.75,293.66,{...T,room:.6});}
    if(id==='encounter-glimpse'){this.tone(220,.4,'sine',.07,0,196,{...T,room:.5});this.noise(.4,.03,0,{type:'bandpass',f:700,fEnd:350,q:1.2,room:.5});}
    if(id==='encounter-appear'){this.tone(146.83,.9,'triangle',.1,0,146.83,{...T,lp:650,room:.5});this.tone(220,.8,'sine',.07,.05,220,{...T,room:.6});this.noise(.3,.05,0,{type:'bandpass',f:1200,fEnd:600,q:1.1,room:.7});}
    if(id==='encounter-retreat'){this.tone(329.63,.7,'sine',.08,0,220,{...T,room:.75});this.noise(.6,.04,0,{type:'bandpass',f:900,fEnd:280,q:1.1,room:.75});}
    // struck metal is not a chord of whole multiples: a clink and a bell are built from a bell's own partials
    if(id==='clink'){this.tone(1180,.16,'triangle',.11,0,940);this.tone(3257,.22,'sine',.05,0,3257);this.tone(6372,.12,'sine',.022,0,6372);this.noise(.01,.05,0,{type:'highpass',f:5000});}
    if(id==='bell'){
      const P=[[.5,.16,3.2],[1,.09,2.6],[1.2,.05,2],[1.5,.045,1.8],[2,.04,1.4],[2.76,.02,.9]];
      for(const [ratio,vol,len] of P)this.tone(196*ratio,len,'sine',vol,0,196*ratio,{...T,room:.6});
      this.noise(.02,.05,0,{type:'bandpass',f:900,room:.4});this.music.duck(-3,1.4);
    }
  }
  /** A written phrase: [Hz, seconds, wave, level, delay, options, end Hz] per note, all tuned; `late` delays the whole of it. */
  seq(notes,late=0,gain=1){for(const [f,d,type,v,at,o,end] of notes)this.tone(f,d,type,v*gain,at+late,end??f,{...o,fixed:true});}
  /** one step of a rising five-note scale: the sparks coming home in the dawn's finale */
  note(i){const s=[294,330,392,440,494],f=s[i%5]*(i>=10?4:i>=5?2:1);this.tone(f,.5,'sine',.1,0,f,{fixed:true,echo:.3});}
}
