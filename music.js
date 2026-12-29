// LUMENFALL's music (v2.4): written as data, played by code. Since v6.4 this is what is heard while the pieces that are files
// (jukebox.js) are on their way, and wherever they cannot be had. No audio files: the engine's synth voices (pad, pluck,
// bass, lead: engine/audio/synth.js) and one sine voice made here, through low-passes and a reverb built from seeded
// noise. One 8-bar progression carries four states that cross-fade, so the place stays the same while its light changes:
//   day    the first journey          sleep  a dark room of the long night
//   awake  a woken room of the night   dawn   after the long night has ended (the same bars, lifted to D major)
// The score is Gemini's (D Dorian, 76 BPM: chords, melody, arpeggio, bass, the four mixes, the dawn's lift, and the
// three rules against a loop that tires). The player follows Codex's rules for a scheduler in a browser game.
import { playVoice, noteFreq } from './engine/pixelcore.js';
import { Jukebox, Line } from './jukebox.js';

/** The score. A bar is four beats; `lead` rows are [bar, beat, note, beats held], counted from 0. */
export const SCORE={
  bpm:76,bars:8,period:16,                                            // the melody sings every other pass: 16 bars before anything repeats
  chords:[
    {name:'Dm9',pad:['D3','F3','A3','E4'],open:['D3','A3'],bass:'D2',fifth:'A2'},
    {name:'G/D',pad:['D3','G3','B3','D4'],open:['D3','G3'],bass:'D2',fifth:'A2'},
    {name:'Fmaj7',pad:['F3','A3','C4','E4'],open:['F3','C4'],bass:'F2',fifth:'C3'},
    {name:'Cadd9',pad:['C3','G3','D4','E4'],open:['C3','G3'],bass:'C2',fifth:'G2'},
    {name:'Em7',pad:['E3','G3','B3','D4'],open:['E3','B3'],bass:'E2',fifth:'B2'},
    {name:'Am7',pad:['A2','E3','G3','C4'],open:['A2','E3'],bass:'A2',fifth:'E3'},
    {name:'Gadd9',pad:['G2','D3','A3','B3'],open:['G2','D3'],bass:'G2',fifth:'D3'},
    {name:'Asus4',pad:['A2','E3','A3','D4'],open:['A2','E3'],bass:'A2',fifth:'E3'},
  ],
  // the dawn: the same bars lifted from D Dorian to D major (bars not listed keep their chord)
  dawn:{
    0:{name:'Dmaj9',pad:['D3','F#3','A3','E4'],bass:'D2',fifth:'A2'},
    2:{name:'Bm7',pad:['B2','F#3','A3','D4'],bass:'B2',fifth:'F#3'},
    3:{name:'Gmaj7',pad:['G2','D3','F#3','B3'],bass:'G2',fifth:'D3'},
    5:{name:'Aadd9',pad:['A2','E3','B3','C#4'],bass:'A2',fifth:'E3'},
    7:{name:'Dmaj7/A',pad:['A2','D3','F#3','A3'],bass:'A2',fifth:'E3'},
  },
  lead:[
    [0,0,'A4',1.5],[0,1.5,'G4',.5],[0,2,'F4',1],[1,0,'G4',2],[1,2.5,'B4',.5],
    [2,0,'C5',1.5],[2,1.5,'A4',1],[2,2.5,'G4',.5],[3,0,'E4',2],
    [4,.5,'G4',1],[4,1.5,'B4',1],[4,2.5,'D5',.5],[5,0,'C5',1.5],[5,1.5,'A4',1],[5,2.5,'G4',.5],
    [6,0,'B4',1.5],[6,1.5,'A4',1],[6,2.5,'G4',.5],[7,0,'E4',1],[7,1,'D4',1.5],
  ],
  // where the dawn's melody resolves: [bar, beat] -> [note, beats held]
  dawnLead:{'0,2':['F#4',1],'2,0':['D5',1.5],'5,0':['C#5',1.5],'7,1':['F#4',2.5]},
  arp:[0,1,2,3,2,1,2,-1],                                            // eighths: which chord tone (an octave above the pad); -1 rests
  harmonic:['D5','A5','F#5','A5'],                                    // the dawn's own voice: one long sine every two bars
};
/** What each state lets through: the gain of every layer, the pad's low-pass (Hz), the reverb send. */
export const MIX={
  day:  {pad:.45,bass:.38,arp:.28,lead:.34,shaker:.08,harmonic:0,cutoff:900,reverb:.42},
  sleep:{pad:.36,bass:.32,arp:.14,lead:0,shaker:0,harmonic:0,cutoff:360,reverb:.68},
  awake:{pad:.48,bass:.40,arp:.34,lead:.38,shaker:.12,harmonic:0,cutoff:1350,reverb:.45},
  dawn: {pad:.55,bass:.42,arp:.36,lead:.42,shaker:.14,harmonic:.22,cutoff:2200,reverb:.52},
  // v3.0, on the far road with a dark garden ahead (the sound bot): the sleeping bed with the pulse of the top line
  // over it and no melody, so that it presses on without warmth
  road: {pad:.30,bass:.34,arp:.22,lead:0,shaker:.06,harmonic:0,cutoff:520,reverb:.6},
  // v3.9, the way home (the sound bot): no new stems; the road's bed with a pulse under it, then, one garden from home,
  // the melody opened a little
  home1:{pad:.34,bass:.42,arp:.36,lead:0,shaker:.12,harmonic:0,cutoff:780,reverb:.52},
  home2:{pad:.40,bass:.44,arp:.38,lead:.22,shaker:.15,harmonic:0,cutoff:1150,reverb:.46},
  // v3.4, the duel under the rose window (the sound bot): no melody, so his words and his folds are heard; the
  // arpeggio and the shaker carry the 76 BPM forward
  duel: {pad:.28,bass:.42,arp:.36,lead:0,shaker:.14,harmonic:0,cutoff:760,reverb:.52},
  // v3.8, the cracked toll (the sound bot): no melody, so that every warning is heard; each stage opens the filter and
  // brings the pulse forward, and when the last of it rises the pulse is gone
  boss1:{pad:.32,bass:.40,arp:.26,lead:0,shaker:.06,harmonic:0,cutoff:480,reverb:.62},
  boss2:{pad:.30,bass:.44,arp:.36,lead:0,shaker:.12,harmonic:0,cutoff:720,reverb:.54},
  boss3:{pad:.36,bass:.46,arp:.40,lead:0,shaker:.16,harmonic:0,cutoff:1050,reverb:.48},
  'boss-end':{pad:.40,bass:.30,arp:.10,lead:0,shaker:0,harmonic:0,cutoff:340,reverb:.75},
  // v4.0, over the greenhouse (the sound bot): the day's piece with its low end let go, open and light; in the trial of
  // the wind the melody is silent, so that the five chimes are the tune
  sky:  {pad:.42,bass:.24,arp:.38,lead:.36,shaker:.06,harmonic:0,cutoff:1450,reverb:.58},
  'sky-trial':{pad:.40,bass:.20,arp:.26,lead:0,shaker:.04,harmonic:0,cutoff:1200,reverb:.64},
  // v5.6, the day's piece in each region (the sound bot): the water lets the low end go and rings, the bell's country is
  // bronze and slow, the earth is close and does not sing. The glass keeps the sky's.
  'zone-water':{pad:.38,bass:.28,arp:.38,lead:.22,shaker:.04,harmonic:0,cutoff:1100,reverb:.74},
  'zone-bell': {pad:.46,bass:.44,arp:.18,lead:.18,shaker:0,harmonic:0,cutoff:640,reverb:.78},
  'zone-root': {pad:.34,bass:.42,arp:.14,lead:0,shaker:0,harmonic:0,cutoff:420,reverb:.62},
  'zone-silver':{pad:.42,bass:.30,arp:.40,lead:.20,shaker:0,harmonic:0,cutoff:1250,reverb:.72},
  'zone-shade':{pad:.44,bass:.32,arp:.26,lead:.24,shaker:0,harmonic:0,cutoff:760,reverb:.74},
  nest1:{pad:.32,bass:.42,arp:.34,lead:0,shaker:.06,harmonic:0,cutoff:620,reverb:.55},
  nest2:{pad:.32,bass:.44,arp:.40,lead:0,shaker:.12,harmonic:0,cutoff:860,reverb:.5},
  nest3:{pad:.36,bass:.46,arp:.42,lead:0,shaker:.16,harmonic:0,cutoff:1100,reverb:.46},
  'zone-tower':{pad:.44,bass:.36,arp:.24,lead:.22,shaker:0,harmonic:0,cutoff:820,reverb:.76},
  hollow1:{pad:.34,bass:.42,arp:.30,lead:0,shaker:.06,harmonic:0,cutoff:620,reverb:.56},
  hollow2:{pad:.32,bass:.44,arp:.38,lead:0,shaker:.12,harmonic:0,cutoff:860,reverb:.5},
  hollow3:{pad:.36,bass:.46,arp:.42,lead:0,shaker:.16,harmonic:0,cutoff:1100,reverb:.46},
  // v6.4, until the piece of a far land or of a later act of the duel is here
  salt: {pad:.45,bass:.38,arp:.28,lead:.34,shaker:.08,harmonic:0,cutoff:900,reverb:.42},
  snow: {pad:.42,bass:.24,arp:.38,lead:.30,shaker:0,harmonic:0,cutoff:1200,reverb:.6},
  mint: {pad:.48,bass:.40,arp:.34,lead:.38,shaker:.12,harmonic:0,cutoff:1350,reverb:.45},
  duel2:{pad:.28,bass:.44,arp:.40,lead:0,shaker:.16,harmonic:0,cutoff:900,reverb:.5},
  duel3:{pad:.34,bass:.46,arp:.42,lead:0,shaker:.18,harmonic:0,cutoff:1100,reverb:.46},
};
const LAYERS=['pad','bass','arp','lead','shaker','harmonic'];
/** The files' own level, so that they sit where the synthesised music sits (measured, scripts/qa-sound.js). */
export const STEM_LEVEL=.5;
/** The music's level on the master bus. Measured, not guessed: it puts the loudest state near 0.011 at the output,
 *  under a third of an effect's peak (scripts/qa-sound.js holds it there). */
export const LEVEL=.14;
const up=(note,oct)=>note.replace(/-?\d+$/,n=>String(Number(n)+oct));
const coin=(bar,k)=>(Math.imul(bar*2+k+7,2654435761)>>>0)%2===0;     // a fixed coin per bar and step: the night's thinning is the same every time
/**
 * Every note of one bar in one state. A pure function of the bar's number, so the same bar always sounds the same
 * and a test can read the music without playing it.
 * @returns {{layer:string,voice:string,note:string,beat:number,len:number,gain:number}[]}
 */
export function barNotes(bar,state){
  const m=MIX[state]||MIX.day,b=((bar%SCORE.bars)+SCORE.bars)%SCORE.bars,sings=Math.floor(bar/SCORE.bars)%2===0,dawn=state==='dawn';
  const c=dawn&&SCORE.dawn[b]?{...SCORE.chords[b],...SCORE.dawn[b]}:SCORE.chords[b],out=[];
  // in the dark the pad keeps only the root and the fifth: the same room with the warmth taken out
  if(m.pad>0)for(const [i,n] of (state==='sleep'?c.open:c.pad).entries())out.push({layer:'pad',voice:'pad',note:n,beat:i*.05,len:3.6,gain:i?.7:1});
  if(m.bass>0){out.push({layer:'bass',voice:'bass',note:c.bass,beat:0,len:2.5,gain:1});out.push({layer:'bass',voice:'bass',note:c.fifth,beat:3,len:1,gain:.6});}
  if(m.arp>0)for(let s=0;s<8;s++){
    const k=SCORE.arp[s];if(k<0)continue;
    if(state==='sleep'&&!((s===0||s===4)&&coin(bar,s)))continue;       // asleep: only the first and fifth steps, and only some of them
    out.push({layer:'arp',voice:'pluck',note:up(c.pad[k],state==='awake'&&s===6?2:1),beat:s/2,len:.29,gain:s%4?.8:1});   // awake: the seventh step glints an octave up
  }
  if(m.lead>0&&sings)for(const [lb,beat,note,len] of SCORE.lead){
    if(lb!==b)continue;
    const lift=dawn&&SCORE.dawnLead[`${lb},${beat}`];
    out.push({layer:'lead',voice:'lead',note:lift?lift[0]:note,beat,len:lift?lift[1]:len,gain:1});
  }
  if(m.shaker>0)for(let s=0;s<4;s++)out.push({layer:'shaker',voice:'hat',note:'',beat:s+.5,len:.05,gain:s===3?1:.75});
  if(m.harmonic>0&&b%2===0)out.push({layer:'harmonic',voice:'sine',note:SCORE.harmonic[(Math.floor(bar/2))%4],beat:0,len:3.5,gain:1});
  return out;
}
/** Deterministic noise for a reverb's impulse (never Math.random). */
function lcg(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296*2-1;};}
/** A room made of seeded noise that dies away: the impulse of a ConvolverNode. */
export function makeImpulse(ctx,seconds,seed){
  const n=Math.floor(ctx.sampleRate*seconds),impulse=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let ch=0;ch<2;ch++){const d=impulse.getChannelData(ch),r=lcg(seed+ch*31);for(let i=0;i<n;i++)d[i]=r()*Math.pow(1-i/n,2.6);}
  return impulse;
}

export class Music{
  constructor(){this.ctx=null;this.state='day';this.bar=0;this.next=0;this.base=0;this.count=0;this.level=LEVEL;this.on=true;this.quiet=false;this.muffled=false;this.layer={};
    this.box=new Jukebox((globalThis.navigator?.deviceMemory||8)<=4||globalThis.matchMedia?.('(pointer: coarse)').matches?2:3);
    // the garden's own piece takes over at the bar line from the notes that code was playing of it
    this.box.lead=id=>(id==='home'||id==='dawn')&&this.next>this.ctx.currentTime?{when:this.next,at:this.bar*this.barSeconds}:null;
    this.box.onstart=(on,at)=>this.synth(!on,at);}
  get barSeconds(){return 240/SCORE.bpm;}
  /** Build the bus on a context (the game's, or an OfflineAudioContext in a test) and send it to `dest`. */
  attach(ctx,dest){
    this.ctx=ctx;this.next=0;this.base=0;this.count=0;this.bar=0;
    this.out=ctx.createGain();this.out.gain.value=this.level;this.ducked=ctx.createGain();this.ducked.gain.value=Math.pow(10,(this.held||0)/20);this.out.connect(this.ducked);this.ducked.connect(dest);
    this.code=ctx.createGain();this.codeLine=new Line(this.code.gain,1);this.code.connect(this.out);             // everything that code plays, so that it can step aside for the files
    this.reverb=ctx.createConvolver();this.reverb.buffer=makeImpulse(ctx,2.4,97);this.wet=ctx.createGain();this.reverb.connect(this.wet);this.wet.connect(this.code);
    this.dry=ctx.createGain();this.dry.connect(this.code);this.dry.connect(this.reverb);
    // the pad has its own low-pass, which is the state's light and breathes a little (0.06 Hz, 12 %); the melody is
    // kept under 2.4 kHz so that it never sits on the effects; the whole bus goes behind 900 Hz when the game pauses
    this.wall=ctx.createBiquadFilter();this.wall.type='lowpass';this.wall.frequency.value=this.muffled?900:20000;this.wall.Q.value=.3;this.wall.connect(this.dry);
    this.padFilter=ctx.createBiquadFilter();this.padFilter.type='lowpass';this.padFilter.Q.value=.5;this.padFilter.connect(this.wall);
    this.leadFilter=ctx.createBiquadFilter();this.leadFilter.type='lowpass';this.leadFilter.frequency.value=2400;this.leadFilter.connect(this.wall);
    this.lfo=ctx.createOscillator();this.lfo.frequency.value=.06;this.lfoDepth=ctx.createGain();this.lfo.connect(this.lfoDepth);this.lfoDepth.connect(this.padFilter.frequency);this.lfo.start();
    for(const name of LAYERS){
      const g=ctx.createGain();this.layer[name]=g;
      g.connect(name==='pad'?this.padFilter:name==='lead'?this.leadFilter:name==='shaker'?this.code:this.wall);   // the shaker stays dry and bright
    }
    // the stems carry their own room (they were rendered with it), so they do not go to the reverb: only behind the
    // wall when the game pauses
    this.stemWall=ctx.createBiquadFilter();this.stemWall.type='lowpass';this.stemWall.frequency.value=this.muffled?900:20000;this.stemWall.Q.value=.3;this.stemWall.connect(this.out);
    this.stemBus=ctx.createGain();this.stemBus.gain.value=STEM_LEVEL;this.stemBus.connect(this.stemWall);
    this.box.attach(ctx,this.stemBus);this.box.want=this.state;
    this.apply(this.state,0);
  }
  /** The pieces there are, and how to get a file of theirs. */
  shelf(list,grab){this.box.shelf(list,grab);}
  /** The notes that code plays step aside for the files, or come back when there are none. */
  synth(on,at=this.ctx.currentTime){this.codeLine.to(on?1:0,on?.4:1.6,this.ctx.currentTime,Math.max(at,this.ctx.currentTime));}
  /** Move every layer, the pad's filter and the reverb to a state's values over `seconds` (0 = at once). */
  apply(state,seconds=1.6){
    const m=MIX[state]||MIX.day,ctx=this.ctx;if(!ctx)return;
    const t=ctx.currentTime,set=(p,v)=>{const now=p.value;p.cancelScheduledValues(t);if(seconds>0){p.setValueAtTime(now,t);p.linearRampToValueAtTime(v,t+seconds);}else p.setValueAtTime(v,t);};
    for(const name of LAYERS)set(this.layer[name].gain,m[name]);
    set(this.padFilter.frequency,m.cutoff);set(this.lfoDepth.gain,m.cutoff*.12);set(this.wet.gain,m.reverb);
  }
  /** The place changes its light: the layers cross-fade now; the notes follow from the next bar. */
  setState(state){if(!MIX[state]||state===this.state)return;this.state=state;this.apply(state);this.box.set(state);}
  /** The game is paused: the music goes behind a wall (a 900 Hz low-pass), and comes back. */
  muffle(on){
    const ctx=this.ctx;if(this.muffled===!!on)return;this.muffled=!!on;if(!ctx)return;
    const t=ctx.currentTime;
    for(const f of [this.wall.frequency,this.stemWall.frequency]){f.cancelScheduledValues(t);f.setValueAtTime(f.value,t);f.exponentialRampToValueAtTime(on?900:20000,t+.4);}
  }
  /** A moment that must be heard (a blow, a lantern catching, the bell): the music steps back by `db` and returns. */
  /** Go to a level and stay there (v2.10: a scene holds the score back for as long as it lasts; duck() comes back by itself). */
  hold(db=0,seconds=.4){
    this.held=db;
    const ctx=this.ctx;if(!ctx)return;const g=this.ducked.gain,t=ctx.currentTime;
    g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(Math.pow(10,db/20),t+seconds);
  }
  duck(db=-3,seconds=.6){
    const ctx=this.ctx;if(!ctx)return;const g=this.ducked.gain,t=ctx.currentTime;
    g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(Math.pow(10,((this.held||0)+db)/20),t+.03);g.linearRampToValueAtTime(Math.pow(10,(this.held||0)/20),t+seconds);   // (back to where a scene holds it, not over its head: Codex)
  }
  /** One note into its layer. The dawn's long sine is made here; every other voice is the engine's. */
  note(n,when,spb){
    const ctx=this.ctx,dest=this.layer[n.layer];
    if(n.voice!=='sine'){playVoice(ctx,dest,n.voice,n.note?noteFreq(n.note):0,{len:n.len*spb,gain:n.gain,when});return;}
    const o=ctx.createOscillator(),g=ctx.createGain(),end=when+n.len*spb;
    o.frequency.value=noteFreq(n.note);g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(.5*n.gain,when+.15);g.gain.exponentialRampToValueAtTime(.0005,end);
    o.connect(g);g.connect(dest);o.start(when);o.stop(end+.05);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  /** Schedule whole bars until `until` (context seconds). Bar times come from one reference time and a whole number
   *  of bars, so nothing drifts; one bar is scheduled at a time, so a change of state is at most a bar late in its
   *  notes (its mix moves at once) and a throttled timer (a hidden tab ticks once a second) still stays ahead. */
  schedule(until){
    const spb=60/SCORE.bpm;
    while(this.next<until){
      for(const n of barNotes(this.bar,this.state))this.note(n,this.next+n.beat*spb,spb);
      this.bar++;this.count++;this.next=this.base+this.count*this.barSeconds;
    }
  }
  /** Called a few times a second by the game. Nothing is scheduled while the context is not running, the page is
   *  hidden or sound is off (the bus fades out, and back in); after any such gap the music picks up a little ahead
   *  of now instead of filling the gap with late notes. */
  tick(hidden=false){
    const ctx=this.ctx;if(!ctx)return;
    const quiet=hidden||!this.on;
    if(quiet!==this.quiet){
      this.quiet=quiet;const g=this.out.gain,t=ctx.currentTime;
      g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(quiet?0:this.level,t+.3);
    }
    if(quiet||ctx.state!=='running')return;
    const now=ctx.currentTime;
    this.box.tick();
    if(this.box.current)return;                                        // the files loop by themselves on the context's clock
    if(this.next<now+.05){this.base=now+.12;this.count=0;this.next=this.base;}
    if(this.next-now<1.3)this.schedule(this.next+.01);
  }
}
