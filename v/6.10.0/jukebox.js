// The pieces that are files (v6.4): every land its own, one for each of the two great opponents, and the garden's own in
// three lights. Each runs on its own clock, because each has its own metre and pace; one that is left stops where it is and
// goes on from there when its land is entered again. The scores and the instruments: audio/proof (scores.py, library.py).
//
// What is here follows Codex's review: one place decides what should sound (`want`), whatever arrives late is only played if
// it is still wanted, a door crossed twice turns the same fade round instead of starting anything, and no more than `max`
// pieces lie decoded in memory.

/** What each mood of the game plays: which piece, and how much of each of its parts. Parts not named are silent. */
export const PLAYS={
  day:  {piece:'home',mix:{bed:1,top:.9,voice:1}},
  awake:{piece:'home',mix:{bed:1,top:.8,voice:.95}},
  sleep:{piece:'home',mix:{sleep:1}},
  road: {piece:'home',mix:{sleep:.85,top:.36}},
  home1:{piece:'home',mix:{bed:.6,top:.75,sleep:.4}},
  home2:{piece:'home',mix:{bed:.85,top:.9,voice:.6}},
  dawn: {piece:'dawn',mix:{bed:1,voice:1}},
  'zone-water':{piece:'water',mix:{bed:1,voice:.95}},
  'zone-bell': {piece:'bell',mix:{bed:1,voice:.95}},
  'zone-root': {piece:'root',mix:{bed:1,voice:.9}},
  sky:  {piece:'glass',mix:{bed:1,voice:.85}},
  'sky-trial':{piece:'glass',mix:{bed:.75}},                          // the five chimes are the tune
  salt: {piece:'salt',mix:{bed:1,voice:.95}},
  snow: {piece:'snow',mix:{bed:1,voice:.9}},
  mint: {piece:'mint',mix:{bed:1,voice:.9}},
  'zone-silver':{piece:'silver',mix:{bed:1,voice:.9}},
  'zone-shade':{piece:'shade',mix:{bed:1,voice:.9}},
  'zone-tower':{piece:'hollow',mix:{bed:1,voice:.9}},
  nest1:{piece:'nest',mix:{one:1}},
  nest2:{piece:'nest',mix:{one:1,two:.9}},
  nest3:{piece:'nest',mix:{one:1,two:.95,three:.95}},
  hollow1:{piece:'beacon',mix:{one:1}},
  hollow2:{piece:'beacon',mix:{one:1,two:.9}},
  hollow3:{piece:'beacon',mix:{one:1,two:.95,three:.95}},
  duel: {piece:'ian',mix:{one:1}},
  duel2:{piece:'ian',mix:{one:1,two:.85}},
  duel3:{piece:'ian',mix:{one:1,two:.95,three:.95}},
  boss1:{piece:'toll',mix:{one:1}},
  boss2:{piece:'toll',mix:{one:1,two:.95}},
  boss3:{piece:'toll',mix:{one:.95,two:.95,three:.95}},
  'boss-end':{piece:'toll',mix:{one:.55}},
};
/** Which part sings in which pass of the loop; null is a pass of rest. A melody that never rests is not listened to. */
export const SINGS={home:['voice',null,'voice2',null]},SING=['voice',null];
/** Pieces cut from the same bars go on from each other's place. */
const TWIN={dawn:'home',home:'dawn'};
const FADE=1.6,AHEAD=2.5,STEPS=12,CYCLE=4;
const mod=(a,b)=>((a%b)+b)%b;
/** A gain that knows its own line. What an AudioParam says of itself in the middle of a ramp is not the same in every browser, and a
 *  cancelled ramp jumps; so the line is kept here, and a new one always begins where this one is. `root`: the gain is the root of it. */
export class Line{
  constructor(param,v=0,root=false){this.p=param;this.a=this.b=v;this.t=this.s=0;this.root=root;param.value=root?Math.sqrt(v):v;}
  /** (a crossfade eases at both ends: every piece on the move does so in the same measure, so their powers still add up to one) */
  bend(k){return this.root?Math.sin(k*Math.PI/2)**2:k;}
  at(t){return this.s>0?this.a+(this.b-this.a)*this.bend(Math.min(1,Math.max(0,(t-this.t)/this.s))):this.b;}
  get end(){return this.t+this.s;}
  /** Go to `v` in `s` seconds, from `at` on (not before now). */
  to(v,s,now,at=now){
    const from=this.at(now),g=this.p,f=x=>this.root?Math.sqrt(Math.max(0,x)):x,n=this.root?STEPS:1;
    this.a=from;this.b=v;this.t=at;this.s=Math.max(.02,s);
    g.cancelScheduledValues(now);g.setValueAtTime(f(from),now);if(at>now)g.setValueAtTime(f(from),at);
    for(let i=1;i<=n;i++)g.linearRampToValueAtTime(f(from+(v-from)*this.bend(i/n)),at+this.s*i/n);
  }
}
/** The end of a loop flows into its beginning: its last hundredth of a second is turned over into the one before the beginning, which
 *  the file has too. What the codec made of the two ends is then not heard, whichever browser decoded it. */
export function closeLoop(buffer,pad,seconds){
  const n=512,p=Math.round(pad*buffer.sampleRate),end=p+Math.round(seconds*buffer.sampleRate);if(p<n||end>buffer.length)return buffer;
  for(let c=0;c<buffer.numberOfChannels;c++){const x=buffer.getChannelData(c);for(let i=1;i<=n;i++){const k=i/n;x[end-n+i-1]=x[end-n+i-1]*(1-k)+x[p-n+i-1]*k;}}
  return buffer;
}

export class Jukebox{
  constructor(max=3){this.max=max;this.pieces=new Map();this.want='day';this.near=[];this.ctx=null;this.bus=null;this.grab=null;this.gen=0;this.uses=0;this.current=null;this.onstart=null;}
  /** Build on a context. Whatever another context was playing is let go; the places in the pieces are kept. */
  attach(ctx,bus){for(const p of this.pieces.values()){if(p.run)this.halt(p);p.buffers=null;p.status='idle';}this.gen++;this.ctx=ctx;this.bus=bus;this.current=null;}
  /** What there is: { id: { seconds, stems:{ name: { file } } } } and how to get a file decoded. */
  shelf(list,grab){
    for(const [id,m] of Object.entries(list||{}))this.pieces.set(id,{id,seconds:m.seconds,pad:m.pad||0,stems:m.stems,status:'idle',buffers:null,at:0,run:null,used:0,retry:0});
    this.grab=grab;this.resolve();
  }
  get now(){return this.ctx?this.ctx.currentTime:0;}
  busy(){return [...this.pieces.values()].some(p=>p.status==='loading');}
  held(){return [...this.pieces.values()].filter(p=>p.status==='ready'||p.status==='loading').length;}
  /** Make room for one more. What sounds, what is wanted and what lies next door stays. */
  makeRoom(force){
    const wanted=PLAYS[this.want]?.piece,free=[...this.pieces.values()].filter(p=>p.status==='ready'&&!p.run&&p.id!==wanted&&(force||!this.near.includes(p.id))).sort((a,b)=>a.used-b.used);
    while(this.held()>=this.max&&free.length){const p=free.shift();p.buffers=null;p.status='idle';}
    return this.held()<this.max;
  }
  async load(p){
    if(p.status==='loading'||p.status==='ready'||!this.grab)return;
    const gen=this.gen;p.status='loading';
    try{
      const names=Object.keys(p.stems),got=await Promise.all(names.map(n=>this.grab(p.stems[n].file)));
      if(gen!==this.gen)return;
      if(got.some(b=>!b||!(b.duration>=p.seconds-.05)))throw new Error('short');
      names.forEach((n,i)=>{if(!n.startsWith('voice'))closeLoop(got[i],p.pad,p.seconds);});
      p.buffers=Object.fromEntries(names.map((n,i)=>[n,got[i]]));p.status='ready';p.used=++this.uses;
    }catch{if(gen!==this.gen)return;p.status='failed';p.retry=this.now+30;}
    this.resolve();
  }
  /** What should sound now. Nothing starts that is not wanted any more, and what is wanted already is only mixed anew. */
  set(state){if(!PLAYS[state])return;this.want=state;this.resolve();}
  resolve(){
    if(!this.ctx||!this.pieces.size)return;
    const P=PLAYS[this.want],p=this.pieces.get(P.piece),open=q=>q.status==='idle'||q.status==='failed'&&this.now>=q.retry;
    if(p&&p.status==='ready'){this.turnTo(p,P.mix);return;}
    if(p&&open(p)&&this.makeRoom(true))this.load(p);                   // (no room while two are still fading: asked again a tick later)
    // on its way: what sounds goes on until it is here, but where no melody belongs (a warning must be heard) none goes on
    if(!P.mix.voice&&this.current?.run)this.mix(this.current,{...this.current.run.mix,voice:0},.5);
    if(p&&p.status!=='failed')return;
    // it cannot be had: the garden's own piece stands in, and if that is not here either the notes are played by code
    const home=this.pieces.get('home');
    if(home&&home!==p){
      if(home.status==='ready'){this.turnTo(home,PLAYS[P.mix.voice?'day':'home1'].mix);return;}
      if(open(home)&&this.makeRoom(true))this.load(home);
    }
    if(!home||home.status==='failed'||home===p)this.turnTo(null);
  }
  turnTo(p,mix){
    const now=this.now,unheard=!!this.current?.run&&this.current.run.from>now&&this.current!==p,fresh=p&&!p.run,at=fresh?this.start(p):now;
    if(p){this.mix(p,mix,fresh?0:1.2);p.used=++this.uses;}
    this.fade(p,now,at);
    const was=this.current;this.current=p||null;
    if((!!was!==!!p||unheard)&&this.onstart)this.onstart(!!p,at);      // (left for another before its first bar line: the notes of the code step aside for that one instead)
  }
  /** @returns when it begins to be heard. */
  start(p){
    const ctx=this.ctx,twin=this.pieces.get(TWIN[p.id]);
    let when=this.now+.05,at=p.at;
    if(twin&&twin.run){when=Math.max(when,twin.run.from);at=when-twin.run.zero;}                           // the same bars in another light: go on from its place
    else if(!this.current&&this.lead){const l=this.lead(p.id);if(l){when=l.when;at=l.at;}}   // (and from the place of the notes that code was playing)
    const fade=ctx.createGain(),voice=ctx.createGain();fade.connect(this.bus);voice.connect(fade);
    const run=p.run={zero:when-at,from:when,fade,voice,weight:new Line(fade.gain,0,true),song:new Line(voice.gain,0),stem:{},songs:[],sung:-1,mix:{}};
    for(const [name,buffer] of Object.entries(p.buffers)){
      if(name.startsWith('voice'))continue;
      const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer;src.loop=true;src.loopStart=p.pad;src.loopEnd=p.pad+p.seconds;   // (a file has a little of its own loop on either side: what the codec does to its edges is never heard)
      src.connect(g);g.connect(fade);src.start(when,p.pad+mod(at,p.seconds));run.stem[name]={src,gain:g,line:new Line(g.gain,0)};
    }
    run.sung=Math.floor(at/p.seconds+1e-6)-1;this.sing(p);return when;
  }
  /** The melody is not part of the loop: each time it sings it is started anew, exactly at the bar line, and its last note
   *  is left to ring into the pass of rest. */
  sing(p){
    const r=p.run,ctx=this.ctx,plan=SINGS[p.id]||SING,now=this.now;if(!r)return;
    for(let k=Math.max(r.sung+1,Math.floor((now-r.zero)/p.seconds+1e-6));r.zero+k*p.seconds<now+AHEAD;k++){
      r.sung=k;const b=p.buffers[plan[mod(k,plan.length)]];if(!b)continue;
      const due=r.zero+k*p.seconds,on=Math.max(now+.02,r.from),late=on-due;if(late>=b.duration-.1)continue;
      const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.connect(g);g.connect(r.voice);
      if(late>.001){g.gain.setValueAtTime(0,on);g.gain.linearRampToValueAtTime(1,on+.35);src.start(on,late);}else src.start(due);
      const song={src,g};r.songs.push(song);src.onended=()=>{src.disconnect();g.disconnect();r.songs=r.songs.filter(s=>s!==song);};
    }
  }
  mix(p,mix,seconds){
    const r=p.run,now=this.now;r.mix=mix;
    for(const name in r.stem){const v=mix[name]??0,l=r.stem[name].line;if(l.b!==v)l.to(v,seconds,now);}
    if(r.song.b!==(mix.voice??0))r.song.to(mix.voice??0,seconds,now);
  }
  /** Equal power, however many are still sounding: each has a weight, the weights go straight to their ends together, and a gain is
   *  the root of its weight. Turned round half way, all of them go back from where they are. */
  fade(p,now,at){
    const on=[...this.pieces.values()].filter(q=>q.run);
    if(on.every(q=>q.run.weight.b===(q===p?1:0)))return;
    const s=FADE*(p?1-p.run.weight.at(now):1);
    for(const q of on)q.run.weight.to(q===p?1:0,Math.max(.05,s),now,at);
  }
  /** Stop a piece where it is. */
  halt(p){
    const r=p.run;if(!r)return;
    // where it was last heard, not where the clock is by now (a hidden tab looks late)
    p.at=mod(Math.max(0,(r.weight.b===0?Math.min(this.now,r.weight.end):this.now)-r.zero),p.seconds*CYCLE);p.run=null;
    const twin=this.pieces.get(TWIN[p.id]);if(twin&&!twin.run)twin.at=p.at;
    for(const s of [...Object.values(r.stem),...r.songs]){try{s.src.onended=null;s.src.stop();}catch{}s.src.disconnect();(s.gain||s.g).disconnect();}
    r.voice.disconnect();r.fade.disconnect();
  }
  /** A few times a second: the next song, what has faded out, and one piece from next door at a time. */
  tick(){
    if(!this.ctx||!this.pieces.size)return;
    const t=this.now;
    for(const p of this.pieces.values()){const r=p.run;if(!r)continue;if(r.weight.b===0&&t>r.weight.end+.05)this.halt(p);else this.sing(p);}
    const want=this.pieces.get(PLAYS[this.want].piece);
    if(want&&want.status!=='ready'){if(want.status!=='loading'&&t>=want.retry)this.resolve();return;}
    if(this.busy())return;
    const next=this.near.map(id=>this.pieces.get(id)).find(p=>p&&(p.status==='idle'||p.status==='failed'&&t>=p.retry));
    if(next&&this.makeRoom(false))this.load(next);
  }
  /** The moods next door: their pieces are fetched while nothing else is, as far as there is room. */
  beside(states){this.near=[...new Set(states.map(s=>PLAYS[s]?.piece).filter(Boolean))];}
}
