// (v3.4) The art bot's ten captures of the duel and what is around it, taken by scripts/duel-look.json. Each step
// puts the page where a capture is wanted and returns what it shows; the harness takes the picture between steps.
import { duelBot } from '/scripts/qa-duelbot.js';
const W=await import('/world.js'),ST=await import('/story.js'),ROOMS=W.ROOMS;
const state=()=>__px.state(),$=id=>document.getElementById(id);
const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
const tap=(a,n=1)=>{__px.input.tap(a,n);__px.step(n+1);};
const until=(f,max=1800)=>{for(let i=0;i<max&&!f();i++)__px.step(1);return !!f();};
const strike=(room,i)=>{const [x,y]=ROOMS[room].lamps[i];warp(room,x-12);__px.set({invulnerable:true});
  if(room==='depths'&&i===0){warp(room,62,166);__px.step(4);__px.input.hold('right');__px.step(1);__px.input.releaseAll();__px.input.tap('jump',16);__px.step(12);}   // (v5.0: from the stone beside it)
  else if(y<190){__px.input.tap('jump',18);__px.step(20);__px.input.tap('jump',16);__px.step(13);}else{__px.input.tap('jump',20);__px.step(15);}
  __px.input.tap('attack',2);__px.step(54);};
const gems=()=>Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
const D=()=>__lumen.duel,brief=()=>{const d=D(),s=state();return JSON.stringify({duel:s.duel&&{stage:s.duel.stage,layer:s.duel.layer,move:s.duel.move,leg:s.duel.leg,beacon:s.duel.beacon},meet:s.meet&&{leg:s.meet.leg},finale:s.finale,truth:s.truth&&{asking:s.truth.asking,choice:s.truth.choice,named:s.truth.named},scrap:s.scrap,glimpse:s.glimpse,room:s.room,dark:s.dark});};
export const C={
  // 1 the first journey's rose window: the frozen sky is there from the start (Q3)
  day(){__px.pause(true);for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1','lumenfall.qa.one.v1'])localStorage.removeItem(k);__lumen.forgetStory();$('confirm-restart').click();__px.step(2);warp('atrium',560);__px.step(400);return brief();},
  // 2 .8 s after his glimpse at the first lantern of the night
  glimpse(){__px.set({journey:'night'});__px.step(2);$('confirm-restart').click();__px.step(2);__px.set({gems:gems()});strike('atrium',0);
    until(()=>state().glimpse&&typeof state().glimpse==='object',400);__px.step(48);return brief();},
  // 3 the meeting: him spread while he says his line; then the scrap on the floor after a cut as he came
  meet(){for(const [id,i] of [['atrium',1],['atrium',2],['garden',0],['garden',1],['archive',0],['archive',1]])strike(id,i);
    __px.set({invulnerable:false});warp('aqueduct',760);__px.step(100);return brief();},   // (away from the resting light at 564: he cannot reach in there)
  async scrap(){const log=await duelBot(30*60,{bot:'cue',meet:true});until(()=>!state().meet,200);__px.step(30);
    const s=state().scrap;if(s)warp('aqueduct',Math.max(80,s.x-60));__px.step(20);return JSON.stringify({log})+brief();},
  // 4 just after the lanterns go down at the beacon
  async dim(){for(const [id,r] of Object.entries(ROOMS))for(let i=0;i<r.lamps.length;i++)if(!state().lamps.includes(id+':'+i))strike(id,i);
    __px.set({invulnerable:false});warp('atrium',495);__px.step(200);tap('interact');__px.step(90);return brief();},
  // 5 his three signals, each caught half-way through its fold (the layer set so the move can come)
  sign(move){const layer={m1:0,m2:1,m3:2}[move];__px.set({invulnerable:true});
    until(()=>!D().hold&&D().phase==='fight',1800);__px.set({duel:{layer}});
    until(()=>D().move===move&&D().leg==='fold'&&D().timer<D().R.fold*.5,3600);return brief();},
  // 6 a parry that opens the first layer (the tear), and him in his second and third layers
  async parry(){__px.set({invulnerable:false});__lumen.leaveToTitle();__lumen.start('night');__px.step(3);warp('atrium',495);__px.step(200);tap('interact');
    await duelBot(120*60,{bot:'cue',stop:d=>d.layer>=1});__px.step(2);return brief();},
  async layer(n){await duelBot(120*60,{bot:'cue',stop:d=>d.layer>=n&&!d.hold&&d.leg==='rest'});__px.step(30);return brief();},
  // 7 the beacon's steps 2 and 1
  beacon(n){__px.set({duel:{beacon:n}});__px.step(60);return brief();},
  // 8 him as a person, kneeling as the light breaks; 9a the frost that answers the first layer's words
  async person(){__px.set({duel:{beacon:3}});await duelBot(120*60,{bot:'cue'});until(()=>state().finale!==null&&state().finale>4.6,1200);return brief();},
  frost(){__lumen.leaveToTitle();{const k='lumenfall.qa.one.v1',s=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify({...s,rev:(s.rev||0)+1,ended:false,duelWon:false,stopped:0,duelSeen:0}));}
    __lumen.start('night');__px.step(3);warp('atrium',495);__px.step(200);tap('interact');return brief();},
  async frost2(){await duelBot(120*60,{bot:'cue',stop:d=>d.layer>=1});__px.step(70);return brief();},
  // 9b the window opened again; 9c the named ending's pose
  async opened(){await duelBot(120*60,{bot:'cue'});until(()=>state().truth&&state().truth.asking,2400);tap('right');tap('attack',2);__px.step(150);return brief();},
  named(){__lumen.setStory({...__lumen.story,memories:ST.MEMORIES.map(m=>m.id),heard:ST.MEMORIES.map(m=>m.id),truth:false,named:false,choice:null});
    __lumen.leaveToTitle();{const k='lumenfall.qa.one.v1',s=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify({...s,rev:(s.rev||0)+1,ended:false,duelWon:true,duelSeen:15}));}
    __lumen.start('night');__px.step(3);warp('atrium',495);__px.step(8);tap('interact');until(()=>state().truth&&state().truth.asking,600);tap('left');tap('attack',2);__px.step(300);return brief();},
  // 10 the far road after the window was opened (dark .95), and the one after it was kept shut (.92)
  far(choice){__lumen.setStory({...__lumen.story,ended:{day:true,night:true},truth:true,choice});__lumen.leaveToTitle();__lumen.start('far');__px.step(3);$('confirm-restart').click();__px.step(3);
    warp('salt',300);__px.step(120);return brief();},
  // (v3.4.1) the blade at the keeper's hand: light, heavy after the first miss and after the third, light again, and the line
  async blade(k){if(k==='light'){__px.set({duel:{layer:0}});__px.set({invulnerable:true});until(()=>D()&&!D().hold&&D().phase==='fight',1800);__px.set({invulnerable:false});return brief();}
    const sw=()=>state().duel.swing,press=()=>{const at=sw().at;let n=0;until(()=>{if(sw().at!==at)return true;if(n++%2)__px.input.tap('attack',1);return false;},200);__px.set({invulnerable:true});};
    if(k==='first'){press();until(()=>sw().heavy,60);__px.step(12);}
    if(k==='third'){for(let i=0;i<9&&sw().misses<2;i++)press();until(()=>sw().heavy&&sw().misses>=2,60);__px.step(14);}
    if(k==='tug'){__px.input.tap('attack',1);__px.step(6);}
    if(k==='settle'){until(()=>!sw().heavy,200);__px.step(16);}
    if(k==='again'){until(()=>!sw().heavy,200);__px.step(1);}
    if(k==='line'){until(()=>!$('hint').hidden&&$('hint').textContent.includes('서두른'),900);__px.step(20);}
    __px.set({invulnerable:false});
    return JSON.stringify(sw())+brief();},
  done(){__lumen.leaveToTitle();for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1','lumenfall.qa.one.v1'])localStorage.removeItem(k);return 'ok';},
};
window.__C=C;
