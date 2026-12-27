// The duel under the rose window (v3.4, docs/decisions/0009-0011). One moth-neighbour and three moves that are one
// charge aimed three ways: at the keeper (M1), over the keeper's head and back from behind (M2), at the beacon (M3).
// Three layers of cloak, each opened by a parry of its own move. Pure: the scene hands it the keeper and the blade
// each tick and it answers with where he is and what happened. Nothing here draws, sounds, saves or reads the page.
import { DUEL_RULES, DUEL_LAYERS, DUEL_GRACE, DUEL_HEAVY, DUEL_SWAY } from './world.js';

export const MOVES=['m1','m2','m3'],DUEL_LATE=.2;
/** The touch of a moth and the reach of the blade (main.js updateGloom: the same numbers). */
export const BODY={x:14,y:17},CUT={x:39,y:26,back:-9};
/** M1 folds when he is this close in height to the keeper; M3 comes in low, along this slope (dy / distance). */
export const M1_HEIGHT=18,M3_SLOPE=.34;
const APPROACH_MAX=2.2,RUN=150,ACCEL=1500,BLOCK_IN=12;              // the longest he takes to come into place; the keeper's run (px/s, px/s², main.js); how near the beacon a body still blocks M3
// (v3.4, the balance bot on R1: a blade that cut through his fold parried every M1 of a player who only swung) the fold
// is the warning and no more; a cut parries only while he charges, and it is then that his touch hurts too
const FOLDING=new Set(['fold','charge','fold2','charge2']);          // his cue: from the first fold to the last charge
const CHARGING=new Set(['charge','charge2']);                        // when a cut parries and when his touch hurts

/** A small deterministic random (mulberry32): the same seed plays the same duel, for the tests and the bots. */
function random(seed){let a=seed>>>0;return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}

/**
 * A new duel. opt: rules ('gentle' | 'normal' | 'harsh'), layers (default the duel's three; the meeting uses one),
 * beacon ([x, y] where M3 aims, or null: no M3), arena ([x0, x1] he stays inside), top / floor (his y bounds),
 * x / y (where he starts), firstRest (seconds before his first move), maxCharges (he leaves after this many charges
 * without a parry: the meeting), haste (false: strokes that miss never grow heavier: the meeting), seed.
 */
export function createDuel(opt={}){
  const name=DUEL_RULES[opt.rules]?opt.rules:'normal',R=DUEL_RULES[name];
  const d={rules:name,R,layers:opt.layers||DUEL_LAYERS,layer:0,phase:'intro',t:0,
    x:opt.x??620,y:opt.y??200,vx:0,vy:0,face:-1,angle:-.6,spin:1,
    leg:'rest',timer:opt.intro??0,move:null,side:1,aim:null,nudged:false,speed:0,
    beaconAt:opt.beacon||null,beacon:opt.beacon?R.beacon:0,beaconMax:opt.beacon?R.beacon:0,
    arena:opt.arena||[272,728],top:opt.top??120,floor:opt.floor??266,
    firstRest:opt.firstRest??R.rest,maxCharges:opt.maxCharges||0,charges:0,haste:opt.haste!==false,
    history:[],log:[],events:[],hold:false,pending:null,lastCut:-1,flash:0,start:null,rng:random(opt.seed??1)};
  d.start={x:d.x,y:d.y};
  return d;
}
/** Back to the start (Q6: a loss replays the duel from its first layer, the beacon whole, no words). */
export function resetDuel(d,intro=0){
  if(d.pending)applyRules(d);
  Object.assign(d,{layer:0,phase:'intro',x:d.start.x,y:d.start.y,vx:0,vy:0,leg:'rest',timer:intro,move:null,aim:null,nudged:false,
    beacon:d.beaconMax,charges:0,straight:0,late:false,history:[],hold:false,lastCut:-1,flash:0});
}
/** A change of night while the duel runs (the gentler night switched on): it takes hold between moves, never inside
 *  one. The beacon keeps what it has lost, inside the new night's measure. */
export function setRules(d,name){if(DUEL_RULES[name])d.pending=name!==d.rules?name:null;}   // (Codex: back to the night in force cancels what waited)
function applyRules(d){d.rules=d.pending;d.R=DUEL_RULES[d.pending];d.pending=null;if(d.beaconAt){d.beaconMax=d.R.beacon;d.beacon=Math.min(d.beacon,d.beaconMax);}}

/** Can a move be cast now. M1 and M2 always (he comes into place); M3 only when the keeper could walk into its path
 *  while he folds (D2: what it asks is a place, so the place must be reachable). */
export function inRange(d,move,k){
  if(move!=='m3')return true;
  if(!d.beaconAt)return false;
  return Math.abs(k.hx-d.beaconAt[0])<=m3Gate(d.R);
}
/** (Codex on v3.4: the fold plus 24 px let him start M3 where no walk could reach his path in time) How far from the
 *  beacon the keeper may stand for M3 to be cast: from rest, with the run's acceleration, the keeper reaches the low end of
 *  its path (BLOCK_IN px from the beacon) before he does, even when he is already in place to fold. */
const walk=t=>{const t0=RUN/ACCEL;return t<=t0?.5*ACCEL*t*t:.5*ACCEL*t0*t0+RUN*(t-t0);};
export const m3Gate=R=>{const across=R.m3Reach*(1-M3_SLOPE*M3_SLOPE)**.5;return BLOCK_IN+walk(R.fold+R.m3*(1-BLOCK_IN/across));};
/** The selector (gamedev-boss-encounter, step 2): no move three times in a row, none out of range, the layer's own
 *  move twice as likely. Nothing left: he circles a moment longer, he never swings at empty air. (A layer of one move
 *  asks only that: the ban would leave it nothing.) */
export function choose(d,k){
  const L=d.layers[d.layer],h=d.history,n=h.length,ban=L.moves.length>1;
  const c=L.moves.filter(m=>!(ban&&n>=2&&h[n-1]===m&&h[n-2]===m)&&inRange(d,m,k));
  if(!c.length)return null;
  let total=0;for(const m of c)total+=m===L.opens?2:1;
  let r=d.rng()*total;for(const m of c){r-=m===L.opens?2:1;if(r<0)return m;}
  return c[c.length-1];
}
/** Where a move begins (the approach ends here). */
function startPoint(d,k){
  const R=d.R;
  if(d.move==='m1')return [k.hx+d.side*(R.reach-4),k.hy-6];
  if(d.move==='m2')return [k.hx+d.side*R.m2Reach,k.hy-R.high];
  const [bx,by]=d.beaconAt;return [bx+d.side*R.m3Reach*(1-M3_SLOPE*M3_SLOPE)**.5,by-R.m3Reach*M3_SLOPE];
}
function inPlace(d,k){
  if(d.move==='m1')return Math.abs(d.x-k.hx)<=d.R.reach&&Math.abs(d.y-k.hy)<=M1_HEIGHT;
  const [x,y]=startPoint(d,k);return Math.hypot(d.x-x,d.y-y)<6;
}
function clamp(d){d.x=Math.max(d.arena[0],Math.min(d.arena[1],d.x));d.y=Math.max(d.top,Math.min(d.floor,d.y));}
function toward(d,x,y,speed,dt){const mx=x-d.x,my=y-d.y,m=Math.hypot(mx,my)||1,s=Math.min(m,speed*dt);d.x+=mx/m*s;d.y+=my/m*s;clamp(d);return m;}
/** Circling at the edge of reach, a little above the keeper (rest, the opening, the gap after a layer). */
function hover(d,dt,k,far=1){
  d.angle+=dt*.8*d.spin;
  const R=d.R.orbit*far;
  toward(d,k.hx+Math.cos(d.angle)*R,k.hy-34+Math.sin(d.angle)*R*.3,d.R.orbit*1.3,dt);
  d.face=k.hx<d.x?-1:1;
}
function begin(d,move,k){
  d.move=move;d.side=move==='m3'?(Math.sign(k.hx-d.beaconAt[0])||1):(Math.sign(d.x-k.hx)||1);
  d.leg='approach';d.timer=APPROACH_MAX;
}
function fold(d,k){
  // (v5.7, docs/decisions/0050) once in three, a charge that opens nothing is held a breath longer. Its fold looks and
  // sounds different from its first moment; whoever cuts at the charge and not by the count is never caught by it
  d.late=d.move==='m1'&&d.haste&&d.layers[d.layer].opens!=='m1'&&(d.straight=(d.straight||0)+1)%3===2;
  const held=d.R.fold+(d.late?DUEL_LATE:0);
  d.leg='fold';d.timer=held;
  d.log.push({id:d.move,at:+d.t.toFixed(3),active:[+(d.t+held).toFixed(3),null],...(d.late?{late:true}:null)});
  d.events.push({type:'fold',move:d.move,...(d.late?{late:true}:null)});
  face(d,k);
}
function face(d,k){d.face=(d.move==='m3'?d.beaconAt[0]:k.hx)<d.x?-1:1;}
function charge(d,k,second=false){
  const R=d.R;
  if(d.move==='m1'||second){
    const dx=k.hx-d.x,dy=k.hy-d.y,m=Math.hypot(dx,dy)||1;
    d.vx=dx/m*R.charge;d.vy=dy/m*R.charge;d.timer=second?R.m2[2]:R.m1;d.aim=null;
  }else{
    // M2's pass over the head and M3's run at the beacon go to a point and stop there, in no longer than the table says
    const [x,y]=d.move==='m2'?[k.hx-d.side*R.m2Reach,k.hy-R.high]:d.beaconAt,time=d.move==='m2'?R.m2[0]:R.m3;
    const m=Math.hypot(x-d.x,y-d.y);d.aim=[x,y];d.speed=Math.max(R.charge,m/time);d.timer=time;
  }
  d.leg=second?'charge2':'charge';d.face=d.vx<0||d.aim&&d.aim[0]<d.x?-1:1;
  d.events.push({type:second?'charge2':'charge',move:d.move});
}
/** A move ends (whatever ended it): it is written into the history the selector reads, and he rests. */
function endMove(d,rest=d.R.rest,count=true){
  const last=d.log[d.log.length-1];if(last&&last.active[1]===null)last.active[1]=+d.t.toFixed(3);
  d.history.push(d.move);d.move=null;d.aim=null;d.nudged=false;d.leg='rest';d.timer=rest*(1+DUEL_SWAY*(2*d.rng()-1));d.vx=d.vy=0;d.angle+=Math.PI;
  d.charges++;
  if(count&&d.maxCharges&&d.charges>=d.maxCharges&&d.phase==='fight'){d.phase='gone';d.events.push({type:'retreat'});}
}
function pushFrom(d,k,px){const s=Math.sign(d.x-k.hx)||-k.facing||1;d.x+=s*px;d.y-=8;clamp(d);}
function parry(d,k){
  const opener=d.layers[d.layer].opens===d.move,move=d.move,leg=d.leg,front=(d.x-k.hx)*k.facing;
  d.flash=.12;pushFrom(d,k,36);
  d.events.push({type:'parry',move,leg,opener,front});
  endMove(d,d.R.rest,!opener);
  if(!opener||d.phase!=='fight')return;
  d.layer++;d.events.push({type:'peel',layer:d.layer});
  if(d.layer>=d.layers.length){d.phase='won';d.events.push({type:'won'});}
  else{d.phase='break';d.timer=DUEL_GRACE;}
}
/** Is the keeper's body touched anywhere on the way from (x0, y0) to where he is now (a fast charge must not step over it). */
function swept(d,x0,y0,k){
  const n=Math.max(1,Math.ceil(Math.hypot(d.x-x0,d.y-y0)/3));
  for(let i=1;i<=n;i++){const x=x0+(d.x-x0)*i/n,y=y0+(d.y-y0)*i/n;if(Math.abs(x-k.hx)<BODY.x&&Math.abs(y-k.hy)<BODY.y)return true;}
  return false;
}
const reaches=(d,k)=>{const ex=d.x-k.hx,ey=d.y-k.hy;return Math.abs(ex)<CUT.x&&Math.abs(ey)<CUT.y&&ex*k.facing>CUT.back;};

/**
 * One tick. k: { hx, hy (the keeper's middle), facing (±1), cut (the blade's stroke number while it can cut, else -1),
 * dodge (dashing: the body is not touched, and a dash is no block), safe (still blinking from a hit: not hurt again) }.
 * @returns the events of this tick: fold, charge, charge2, parry, peel, won, nudge, hit (the keeper is struck), block
 * (the keeper took an M3 for the beacon), beacon (it lost a step; left), out (it went out), retreat (the meeting)
 */
export function stepDuel(d,dt,k){
  d.events.length=0;d.t+=dt;d.flash=Math.max(0,d.flash-dt);
  if(d.phase==='won'||d.phase==='gone')return d.events;
  if(d.phase==='intro'||d.phase==='break'){
    if(d.pending)applyRules(d);
    hover(d,dt,k,d.phase==='break'?1.3:1.15);
    if(!d.hold)d.timer-=dt;
    if(d.timer<=0){if(d.phase==='intro')d.timer=d.firstRest;else d.timer=d.R.rest*.5;d.phase='fight';d.leg='rest';}
    return d.events;
  }
  const R=d.R,x0=d.x,y0=d.y,leg=d.leg;
  if(leg==='rest'){
    if(d.pending)applyRules(d);
    hover(d,dt,k);d.timer-=dt;
    if(d.timer<=0){const m=choose(d,k);if(m)begin(d,m,k);else d.timer=.4;}
  }else if(leg==='approach'){
    const [x,y]=startPoint(d,k);toward(d,x,y,R.charge*.8,dt);d.face=(d.move==='m3'?d.beaconAt[0]:k.hx)<d.x?-1:1;d.timer-=dt;
    if(inPlace(d,k)||d.timer<=0)fold(d,k);
  }else if(leg==='fold'||leg==='fold2'){
    face(d,k);d.timer-=dt;
    if(d.timer<=0)charge(d,k,leg==='fold2');
  }else if(leg==='charge'||leg==='charge2'){
    if(d.aim){const left=toward(d,d.aim[0],d.aim[1],d.speed,dt);d.timer-=dt;if(left<=d.speed*dt+.5){d.x=d.aim[0];d.y=d.aim[1];d.timer=Math.min(d.timer,0);}}
    else{d.x+=d.vx*dt;d.y+=d.vy*dt;clamp(d);d.timer-=dt;}
  }
  // the blade first: a cut in its window beats a touch in the same tick (gamedev-boss-encounter: the window decides)
  if(k.cut>=0&&k.cut!==d.lastCut&&reaches(d,k)){
    if(CHARGING.has(d.leg)){d.lastCut=k.cut;parry(d,k);return d.events;}
    if((d.leg==='rest'||d.leg==='approach')&&!d.nudged){
      // a cut while he circles opens nothing: he is pushed back and flashes, once in a move, and his rest runs on (D1 as
      // the design bot changed it: when a cut made him fold at once, a blade swung in one place set the time he struck)
      d.lastCut=k.cut;d.flash=.12;pushFrom(d,k,24);d.nudged=true;d.events.push({type:'nudge',move:d.move});return d.events;
    }
  }
  if(CHARGING.has(d.leg)){
    const touched=swept(d,x0,y0,k);
    if(d.move==='m3'){
      if(touched&&!k.dodge){d.events.push({type:'block',move:'m3'});endMove(d);return d.events;}
      if(d.timer<=0){
        d.beacon=Math.max(0,d.beacon-1);d.events.push({type:'beacon',left:d.beacon});
        endMove(d);if(d.beacon<=0){d.events.push({type:'out'});}
        return d.events;
      }
    }else{
      if(touched&&!k.dodge&&!k.safe){d.events.push({type:'hit',move:d.move,leg:d.leg,x:d.x});endMove(d);return d.events;}
      if(d.timer<=0){
        if(d.move==='m2'&&d.leg==='charge'){d.leg='fold2';d.timer=R.m2[1];d.events.push({type:'fold2',move:'m2'});face(d,k);}
        else endMove(d);
      }
    }
  }
  return d.events;
}
/** (the balance bot) The duel's blade has weight: a stroke that parried nothing (a nudge counts as nothing) leaves the
 *  next stroke R.whiff seconds after the press that made it; one that parried, the usual .25. */
export const swingReady=(d,sincePress,parried,misses=0)=>sincePress>=(parried?.25:weight(d,misses));
/** (v3.4.1) The weight of a stroke that parried nothing, when `misses` strokes before it, one after another, had not
 *  either: a blade swung without reading him takes longer and longer to come back. */
export const weight=(d,misses=0)=>d.R.whiff*Math.min(DUEL_HEAVY.max,1+grows(d)*misses);
const grows=d=>d.haste?d.R.heavier:0;
/** How many strokes have missed one after another, as a new one is made: the last one's `sincePress`, `parried` and
 *  count. Waiting a little once the blade is light again is enough to start over. Always 0 where no weight grows (the
 *  gentle night, the meeting): the blade then looks and sounds the same at every miss. */
export const nextMisses=(d,sincePress,parried,misses)=>parried||!grows(d)||sincePress-weight(d,misses)>=DUEL_HEAVY.calm?0:misses+1;
/** Can his touch hurt now (the hurt volume, for the debug draw and the tests). */
export const hurting=d=>CHARGING.has(d.leg)&&(d.phase==='fight');
/** Is a cut now a parry (the cue window). */
export const cueing=d=>FOLDING.has(d.leg)&&d.phase==='fight';
