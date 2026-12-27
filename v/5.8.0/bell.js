// The cracked toll (v3.8, docs/decisions/0026): what is left of the stroke that was too hard to end, shards of bronze
// and the ringing in them, grown together with roots into the shape of a bell. It stands before the tide's seal and is
// not killed but quieted. Every stage is opened by a thing the deep has taught already:
//   0  stomp the shard that goes on ringing     1  strike its cry back with the blade     2  turn it over where it stuck
// and then it is come down on from above. Three cracks glow; each goes dark for good, and there is no other count.
// Pure: the scene hands it the keeper each tick and the stomp's way down, and it answers with what happened. Nothing
// here draws, sounds, saves or reads the page. Distances px, speeds px/s, times s. (tests/bell.test.mjs)
export const FLOOR_Y=272;
export const BELL={home:620,arena:[408,832],half:24,tall:56,
  intro:1.6,again:.7,shift:1.8,close:.9,thread:.3,open:4,lean:16,lying:36,grace:10,reach:28,        // lying: how high it is when it is tipped over; grace: a stomp begun this far under its top still counts
  high:252,highRest:1.5,rise:1.3,turn:.6,back:110,
  ring:{tell:.7,speed:150,tall:16,half:6,rest:.8,gap:.9,slow:110},
  shards:{tell:.8,fall:.2,apart:72,half:7,lit:4,rest:.9,reach:18},
  root:{tell:.75,sweep:1.1,low:240,half:16,rest:.8},
  orb:{tell:.6,gap:.95,time:.9,back:.4,gravity:520,rest:.9},
  roll:{tell:.7,speed:190,half:18,tall:44,stuck:3,near:72,draw:12,echo:.85,warn:.6}};     // echo: (v5.7) the wall gives its stroke back, one ring; warn: its crack glows so long before
/** What a stage may do, the one that opens it, how it begins, what comes after its crack is half out, and how often it
 *  must be come down on. Every move is seen by one who makes no mistake (the first bot was through in 30 s and never saw
 *  two of them); after the beginning the opener comes at the latest every third time. */
export const STAGES=[{moves:['ring','shards'],opens:'shards',first:['shards'],half:['ring','shards'],times:2},{moves:['ring','root','orb'],opens:'orb',first:['orb'],half:['root','orb'],times:2},{moves:['ring2','roll'],opens:'roll',first:['ring2','roll'],times:1}];
/** Lost twice in one stage, it warns longer and lies open longer (the design bot: said to no one). */
export const EASE={after:2,tell:1.3,open:1};

function random(seed){let a=seed>>>0;return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
/** opt: seed, stage (0..2, kept from an attempt before), lost ([n, n, n], losses in each stage). */
export function createBell(opt={}){
  const d={mode:'intro',timer:opt.again?BELL.again:BELL.intro,t:0,stage:0,half:false,x:BELL.home,y:FLOOR_Y,side:1,move:null,dir:1,
    rings:[],shards:[],root:null,orbs:[],thread:null,again:0,history:[],debt:0,plan:[],log:[],events:[],lastCut:-1,lost:[0,0,0],ease:false,held:true,rng:random(opt.seed??1)};
  if(opt.lost)d.lost=opt.lost.slice();
  d.stage=Math.max(0,Math.min(2,opt.stage||0));d.ease=d.lost[d.stage]>=EASE.after;d.plan=STAGES[d.stage].first.slice();
  return d;
}
const tell=(d,m)=>BELL[m==='ring2'?'ring':m].tell*(d.ease?EASE.tell:1);
export const openFor=d=>BELL.open+(d.ease?EASE.open:0);
const stuckFor=d=>BELL.roll.stuck+(d.ease?EASE.open:0);
const say=(d,type,more)=>{d.events.push({type,...more});};
/** Nothing that hurts is left on its way (a shard that only rings does not count). */
const clear=d=>!d.rings.length&&!d.orbs.length&&!d.root&&d.shards.every(s=>s.lit);
/** Everything in the air and on the ground is gone at once: when it lies open, and when a stage ends. */
function hush(d){d.rings=[];d.orbs=[];d.root=null;d.shards=[];d.again=0;}
export const ringingShard=d=>d.shards.find(s=>s.lit)||null;

/** The next move: what the stage has planned, then never one three times running nor more than two before the opener. While
 *  a shard still rings no more fall. Nothing left to choose: it only breathes. */
export function choose(d){
  const S=STAGES[d.stage],h=d.history,n=h.length,busy=!!ringingShard(d);
  if(d.plan.length&&!(busy&&d.plan[0]==='shards'))return d.plan[0];
  if(!busy&&d.debt>=2)return S.opens;
  const c=S.moves.filter(m=>!(n>=2&&h[n-1]===m&&h[n-2]===m)&&!(busy&&m==='shards'));
  return c.length?c[Math.floor(d.rng()*c.length)]:null;
}
function begin(d,k){
  const m=choose(d);
  if(!m){d.history.push('breath');d.timer=1.6;return;}
  d.move=m;d.mode='tell';d.timer=tell(d,m);if(d.plan[0]===m)d.plan.shift();d.debt=m===STAGES[d.stage].opens?0:d.debt+1;d.history.push(m);
  if(m==='shards'){                                                  // the places are fixed now: a step aside is the answer
    const [a,b]=BELL.arena,P=BELL.shards,out=x=>Math.abs(x-d.x)<40?d.x+(k.x<d.x?-40:40):x,at=out(Math.max(a+14,Math.min(b-14,k.x)));
    d.shards=[{x:at,main:true}];
    for(const s of [-1,1]){let x=at+s*P.apart;if(x<a+10||x>b-10)x=at-s*2*P.apart;if(Math.abs(x-d.x)>=30)d.shards.push({x,main:false});}   // (off the ground: to the other side, as far again)
    for(const s of d.shards)Object.assign(s,{x:Math.round(s.x),y:0,t:0,lit:false,life:0});
  }
  if(m==='root'){d.dir=d.rng()<.5?-1:1;}
  if(m==='roll'){d.dir=k.x<d.x?-1:1;d.from=d.x;}
  d.log.push({id:m,at:+d.t.toFixed(3),active:+(d.t+d.timer).toFixed(3),end:null});
  say(d,'tell',{move:m});
}
function toss(d,k){
  const P=BELL.orb,x=d.x,y=d.y-BELL.tall+4,s=P.time;
  d.orbs.push({x,y,vx:(k.x-x)/s,vy:(k.y-9-y)/s-P.gravity*s/2,age:0,back:false});say(d,'toss',{x,y});
}
function release(d,k){
  const m=d.move;d.mode='act';
  if(m==='ring'||m==='ring2'){emit(d);d.again=m==='ring2'?BELL.ring.gap:0;}
  else if(m==='shards')say(d,'fall');
  else if(m==='root'){const [a,b]=BELL.arena;d.root={x:d.dir>0?a-20:b+20,dir:d.dir};say(d,'sweep');}
  else if(m==='orb'){toss(d,k);d.again=BELL.orb.gap;}
  else if(m==='roll')say(d,'roll');
}
function emit(d,second=false){for(const s of [-1,1])d.rings.push({x:d.x,dir:s,second});say(d,'ring',{second});}
function rest(d,seconds){
  const l=d.log[d.log.length-1];if(l&&l.end===null)l.end=+d.t.toFixed(3);
  d.mode='rest';d.timer=seconds;d.move=null;
}
/** It tips over, toward the keeper, and lies open for a while: nothing hurts in that time. */
function tip(d,k){hush(d);const l=d.log[d.log.length-1];if(l&&l.end===null)l.end=+d.t.toFixed(3);d.thread=null;d.move=null;d.mode='open';d.timer=openFor(d);d.side=k&&k.x<d.x?-1:1;say(d,'open');}
/** The middle of what lies there, and its top. */
export const lyingAt=d=>[d.x+d.side*BELL.lean,FLOOR_Y-BELL.lying];
/** Down on it while it lay open: a crack dims (the first of two), or goes dark. */
function still(d){
  hush(d);
  if(STAGES[d.stage].times>1&&!d.half){d.half=true;d.plan=STAGES[d.stage].half.slice();d.mode='close';d.timer=BELL.close;d.debt=0;say(d,'dim');return;}
  d.stage++;d.half=false;d.plan=STAGES[d.stage].first.slice();d.debt=0;d.history=[];d.ease=d.lost[d.stage]>=EASE.after;d.mode='shift';d.timer=BELL.shift;say(d,'stage',{stage:d.stage});
}
function turnOver(d){hush(d);const l=d.log[d.log.length-1];if(l&&l.end===null)l.end=+d.t.toFixed(3);d.move=null;d.mode='turn';d.timer=BELL.turn;say(d,'turn');}

/** The keeper comes down (a stomp) from height `from` to `to` (feet) at x: what of it is met on the way.
 *  @returns '' | 'slide' (shut: they glance off it) | 'still' (it lay open) | 'turn' (it was stuck) | 'won' */
export function stompOn(d,x,from,to){
  if(d.mode==='won'||d.mode==='intro')return '';
  if(d.mode==='open'){
    const [mx,top]=lyingAt(d);
    if(Math.abs(x-mx)>BELL.reach||from>top+BELL.grace||to<top)return '';
    still(d);return 'still';
  }
  const top=d.y-BELL.tall;
  if(Math.abs(x-d.x)>BELL.reach||from>top+4||to<top)return '';
  if(d.mode==='high'){hush(d);d.mode='won';d.timer=0;d.move=null;say(d,'won');return 'won';}
  if(d.mode==='stuck'){turnOver(d);return 'turn';}
  if(d.mode==='turn'||d.mode==='rise')return '';
  say(d,'slide');return 'slide';
}
/** A stomp that came down on the ground at x. @returns '' | 'shard' | 'turn' */
export function stompBeside(d,x){
  const s=ringingShard(d);
  if(s&&Math.abs(s.x-x)<=BELL.shards.reach&&d.mode!=='open'){
    hush(d);d.thread={x:s.x,t:BELL.thread};d.mode='struck';d.timer=BELL.thread;d.held=false;d.move=null;say(d,'shard',{x:s.x});return 'shard';
  }
  if(d.mode==='stuck'&&Math.abs(x-d.x)<=BELL.roll.near){turnOver(d);return 'turn';}
  return '';
}
const touches=(k,x,half,top,low=FLOOR_Y)=>Math.abs(k.x-x)<half+5&&k.y>top&&k.y-18<low;

/**
 * One tick. k: { x (the keeper's middle), y (the feet), facing (±1), cut (the stroke's number while it cuts, else -1),
 * dodge (dashing: nothing touches), diving (coming down on it), safe (still blinking) }. @returns what happened since the last tick: tell, ring,
 * fall, land, burst, sweep, toss, back (a cry struck home), roll, wall, open, shut, slide, shard, dim, stage, turn, high,
 * won, clink (the blade glanced off), missed (an opener went by unused), hit (the keeper is struck: x)
 */
export function stepBell(d,dt,k){
  d.t+=dt;const bare=!k.dodge&&!k.safe;let hit=null,by=null;
  if(d.mode==='won'){d.timer+=dt;d.y=Math.min(FLOOR_Y,d.y+26*dt);return take(d);}
  // ---- what is on its way
  const R=BELL.ring,[a,b]=BELL.arena,diving=!!k.diving&&d.mode==='stuck'&&Math.abs(k.x-d.x)<=BELL.roll.near;   // (who is already coming down beside it has answered: the balance bot)
  for(const q of d.rings){q.x+=q.dir*(d.mode==='high'?R.slow:R.speed)*dt;if(bare&&!diving&&touches(k,q.x,R.half,FLOOR_Y-R.tall))hit=q.x;}
  d.rings=d.rings.filter(q=>q.x>a-6&&q.x<b+6);
  if(d.root){const q=d.root,P=BELL.root;q.x+=q.dir*(b-a+40)/P.sweep*dt;if(bare&&Math.abs(k.x-q.x)<P.half+5&&k.y-18<P.low)hit=q.x;if(q.x<a-20||q.x>b+20)d.root=null;}
  for(const q of d.orbs){
    const P=BELL.orb;q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt+P.gravity*dt*dt/2;q.vy+=P.gravity*dt;
    if(q.back){if(q.age>=P.back){q.gone=true;q.home=true;}}
    else if(k.cut>=0&&Math.abs(q.x-k.x)<38&&Math.abs(q.y-(k.y-9))<26&&(q.x-k.x)*k.facing>-9){
      const s=P.back,tx=d.x,ty=d.y-BELL.tall/2;Object.assign(q,{back:true,age:0,vx:(tx-q.x)/s,vy:(ty-q.y)/s-P.gravity*s/2});d.lastCut=k.cut;d.again=0;say(d,'back',{x:q.x,y:q.y});
    }else if(bare&&Math.abs(q.x-k.x)<9&&Math.abs(q.y-(k.y-9))<13){hit=q.x;by='orb';q.gone=true;say(d,'burst',{x:q.x,y:q.y});}
    else if(q.y>FLOOR_Y-3){q.gone=true;say(d,'burst',{x:q.x,y:q.y});}
  }
  const home=d.orbs.some(q=>q.home);d.orbs=d.orbs.filter(q=>!q.gone);
  if(home){say(d,'struck');tip(d,k);return take(d);}
  for(const s of d.shards)if(s.lit&&!d.held&&(s.life-=dt)<=0){s.gone=true;say(d,'burst',{x:s.x,y:FLOOR_Y-6});say(d,'missed',{stage:0});}
  d.shards=d.shards.filter(s=>!s.gone);
  // ---- what it does
  d.timer-=dt;
  const M=d.mode;
  if(M==='intro'||M==='close'||M==='shift'){if(d.timer<=0)rest(d,.2);}
  else if(M==='struck'){d.thread.t=d.timer;if(d.timer<=0)tip(d,k);}
  else if(M==='open'){if(d.timer<=0){d.mode='close';d.timer=BELL.close;say(d,'shut');}}
  else if(M==='rest'){if(!clear(d))d.timer=Math.max(d.timer,dt);else if(d.timer<=0)begin(d,k);}
  else if(M==='tell'){
    if(d.move==='roll')d.x=d.from-d.dir*BELL.roll.draw*Math.min(1,1-Math.max(0,d.timer)/tell(d,'roll'));
    if(d.timer<=0)release(d,k);
  }else if(M==='act'){
    const m=d.move;
    if(m==='ring'||m==='ring2'){if(d.again>0&&(d.again-=dt)<=0){d.again=0;emit(d,true);}if(!d.again&&!d.rings.length)rest(d,R.rest);}
    else if(m==='root'){if(!d.root)rest(d,BELL.root.rest);}
    else if(m==='orb'){
      if(d.again>0&&(d.again-=dt)<=0){d.again=-1;toss(d,k);}
      if(!(d.again>0)&&!d.orbs.length){if(d.again===-1)say(d,'missed',{stage:1});d.again=0;rest(d,BELL.orb.rest);}
    }else if(m==='shards'){
      const P=BELL.shards;
      for(const s of d.shards)if(!s.lit){
        const y0=s.y;s.t+=dt;s.y=Math.min(FLOOR_Y,FLOOR_Y*(s.t/P.fall));
        if(bare&&Math.abs(k.x-s.x)<P.half+5&&k.y>y0-14&&k.y-18<s.y)hit=s.x;
        if(s.t>=P.fall-1e-9){say(d,'land',{x:s.x,lit:s.main});if(s.main){s.lit=true;s.life=P.lit+(d.ease?EASE.open:0);}else s.gone=true;}
      }
      d.shards=d.shards.filter(s=>!s.gone);
      if(d.shards.every(s=>s.lit))rest(d,P.rest);
    }else if(m==='roll'){
      const P=BELL.roll,end=d.dir>0?b-BELL.half:a+BELL.half;   // (up against the curtain: nobody stands between, so running to the wall is no way out of it: the design bot)
      d.x+=d.dir*P.speed*dt;
      if((d.x-end)*d.dir>=0){d.x=end;d.mode='stuck';d.timer=stuckFor(d);d.echo=P.echo;say(d,'wall',{x:end+d.dir*BELL.half});}
      if(bare&&touches(k,d.x,P.half,FLOOR_Y-P.tall))hit=d.x;
    }
  }else if(M==='stuck'){
    // (v5.7, docs/decisions/0050) one jump is the answer to both: over the ring, and down beside the bell
    if(d.echo>0){const e=d.echo;d.echo-=dt;if(e>BELL.roll.warn&&d.echo<=BELL.roll.warn)say(d,'echo');if(d.echo<=0){d.rings.push({x:d.x,dir:-d.dir,second:false});say(d,'ring',{second:false});}}
    if(d.timer<=0){d.mode='back';say(d,'missed',{stage:2});}}
  else if(M==='back'){const s=Math.sign(BELL.home-d.x);d.x+=s*BELL.back*dt;if((BELL.home-d.x)*s<=0){d.x=BELL.home;rest(d,.3);}}
  else if(M==='turn'){if(d.timer<=0){d.mode='rise';d.timer=BELL.rise;d.from=d.x;}}
  else if(M==='rise'){const q=1-Math.max(0,d.timer)/BELL.rise,e=q*q*(3-2*q);d.x=d.from+(BELL.home-d.from)*e;d.y=FLOOR_Y+(BELL.high-FLOOR_Y)*e;if(d.timer<=0){d.mode='high';d.timer=BELL.highRest;d.move=null;say(d,'high');}}
  else if(M==='high'){
    // out of reach but for the wings; it only rings, slowly, and waits
    if(d.move==='ring'){if(d.timer<=0){d.move=null;emit(d);d.timer=BELL.highRest;}}
    else if(d.rings.length)d.timer=Math.max(d.timer,BELL.highRest);
    else if(d.timer<=0){d.move='ring';d.timer=tell(d,'ring');say(d,'tell',{move:'ring'});}
  }
  // ---- the blade does nothing to bronze, and says so once a stroke
  if(k.cut>=0&&k.cut!==d.lastCut&&Math.abs(d.x-k.x)<46&&k.y>d.y-BELL.tall&&(d.x-k.x)*k.facing>-20){d.lastCut=k.cut;say(d,'clink',{x:d.x-k.facing*18,y:k.y-9});}
  if(hit!==null)say(d,'hit',{x:hit,by});
  return take(d);
}
function take(d){const e=d.events;d.events=[];return e;}
/** What can hurt this very tick, as boxes [x0, y0, x1, y1] (the debug draw and the tests). */
export function hurting(d){
  const out=[],R=BELL.ring,P=BELL.root;
  for(const q of d.rings)out.push([q.x-R.half,FLOOR_Y-R.tall,q.x+R.half,FLOOR_Y]);
  if(d.root)out.push([d.root.x-P.half,0,d.root.x+P.half,P.low]);
  for(const q of d.orbs)if(!q.back)out.push([q.x-4,q.y-4,q.x+4,q.y+4]);
  if(d.mode==='act'&&d.move==='shards')for(const s of d.shards)if(!s.lit)out.push([s.x-BELL.shards.half,s.y-14,s.x+BELL.shards.half,s.y]);
  if(d.mode==='act'&&d.move==='roll')out.push([d.x-BELL.roll.half,FLOOR_Y-BELL.roll.tall,d.x+BELL.roll.half,FLOOR_Y]);
  return out;
}
