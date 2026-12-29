// The works of the garden (v4.6, docs/decisions/0036): what the wind's step moves. Pinwheels that spin for a while and hold
// a shutter open while all of theirs spin; water wheels that let the reservoir fill and fall; a raft that sails on the
// keeper's own wind; and (v4.7, 0037) buds that the wings' beat opens under the keeper. Pure rules, no drawing and no sound: main.js moves the keeper and the solids by them, art.js draws
// them, tests/works.test.mjs proves them. Of the first journey alone. Nothing here hurts: a miss is only begun again.

import { createRays, stepRays, mountRays, unmountRays, settleRays, strike } from './rays.js';
import { createDark, createLamp, stepDark, stepLamp, mountDark, unmountDark } from './dark.js';
import { geometry } from './world.js';

/** The reach of a pinwheel's or a wheel's sails; how long a shutter takes to go up and to come down; how near its back opens it. */
export const NUDGE=.3,VANE_R=11,WHEEL_R=13,SHUTTER={up:.22,down:.3,back:34,solidUnder:.55};
/** The raft: its deck stands `ride` px over the water, `h` px thick. In the wind's step it goes with it at the same speed;
 *  a step taken over it, up to `near` px above the deck (any plain jump), drives it at `push`. What is left of the speed fades by `drag`. */
export const RAFT={w:56,h:8,ride:4,near:52,sail:460,glide:250,push:330,drag:2.6,settle:90};
/** A bud: a wingbeat made over it (its middle within `side`, the feet up to `over` above its deck) opens it into a leaf to
 *  stand on, 2 x `half` wide; beside it, within `near`, it only shivers. */
export const BUD={half:24,h:8,side:20,over:58,under:16,near:72,open:.16,shut:.4,solid:.5,shy:.5};
/** The bell's unfinished stroke: it comes down the roots every `period` s, `lead` s on its way to the highest bud and `pace` s
 *  for every px down from there; what it passes shuts. */
export const TREMOR={period:4.4,first:1.6,lead:.45,pace:.0042,warn:.35,eased:5.4,easeAfter:6};
/** (v4.8, docs/decisions/0038) What the stomp moves: plates of bronze set in the floor, `half` px to either side. A stomp
 *  on one sends a clean ring down its vein at `speed` px/s; the stones it passes stand up (in `rise` s, for as long as their
 *  room says) and sink again (`sink`), trembling for the last `warn`; the stud of a shutter it reaches is lit. Where it meets
 *  the bell's stroke both are still. A plain step only makes the plate hum, and so does a stomp before it has come to `rest`
 *  (Gemini: over and over on the second plate, the two would meet by themselves). */
export const RING={half:20,speed:240,w:24,rise:.26,sink:.5,warn:.45,soft:.6,rest:2,linger:.3,strike:.35};
/** Is the stroke still on its way down the roots? Until the bell far below has been quieted (or its seal is won). */
export const trembling=save=>!(save.broken||[]).includes('echoheart:bell')&&!(save.seals||[]).includes('tide');
/** The way of the stroke through the rooms, from the bell down to where it is held: lines of [x, y, s after the stroke], how
 *  deep (0..1, stronger the nearer). In the belfry it goes from bud to bud; below it runs in the ground, toward the bell. */
export const ROOTS={
  belfry:{deep:.2,lines:[[[528,52,0],[624,64,.24],[712,112,.45],[640,152,.618],[592,192,.786],[576,276,1.14]],[[528,52,0],[492,120,.34],[472,220,.74],[484,316,1.1]]]},
  bellroot:{deep:.4,lines:[[[232,8,0],[212,120,.4],[250,238,.8],[300,316,1.1]]]},
  bellpit:{deep:.6,lines:[[[704,8,0],[748,120,.3],[744,264,.7],[560,282,1.1],[300,282,1.6],[0,282,2.2]]]},
  deepdrain:{deep:.8,lines:[[[1600,282,0],[1060,282,.95],[640,282,1.6],[376,282,2.05],[0,282,2.7]],[[440,276,1.9],[404,240,2],[376,198,2.1]]]},
  echoheart:{deep:1,lines:[[[960,282,0],[640,282,.8]],[[0,282,0],[600,282,.8]]]},
};
/** The shard in the bronze rootbed that rings by itself: how near a stomp has to come down to still it. */
export const LONE_REACH=24;
/** How a body floats: the current it feels is the water's, whole. */
export const SWIM={SWIM:1,SWIM_DEPTH:9,SWIM_RUN_MAX:78,SWIM_JUMP:240,SWIM_RISE:90,SWIM_SINK:70,SWIM_ACCEL:1700};

const NO_AIR=[];
/** How far a grate has to stand open before the wind comes through, and how long it takes to turn its slats. */
export const VENT={up:.18,down:.35,blows:.5};
const hits=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
/** Did a body 10 px wide, 18 high, that went from px to x at y, pass through sails round (cx, cy)? */
export function swept(px,x,y,cx,cy,r){
  const nx=Math.max(Math.min(px,x),Math.min(Math.max(px,x)+10,cx)),ny=Math.max(y,Math.min(y+18,cy));
  return (nx-cx)**2+(ny-cy)**2<=r*r;
}
/** The works of a room as they stand when the keeper comes in. `done`: what the journey has opened for good. */
export function createWorks(id,room,save,lamp=createLamp()){
  const w=room.works;if(!w)return null;
  const done=save.works||[],flow=done.includes('flow');
  // (v6.0) `again`: nothing here is won for good. What was opened falls shut behind the keeper, and after the thorns all of it stands as it stood
  const lit=!!w.rays&&done.includes(w.rays.own);
  const W={id,flow,again:!!w.again,wide:room.width,rays:w.rays?createRays(w.rays,lit):null,t:0,drains:0,events:[],
    veils:w.dark?.veils||null,dark:w.dark?createDark(w.dark,lamp,done.includes(w.dark.own)):null,
    niches:w.niches||[],vanes:(w.vanes||[]).map(v=>({x:v[0],y:v[1],hold:v[2],gust:v[3]==='gust',breath:v[3]==='breath',left:0,turn:0,dir:1,nudge:0})),
    plates:(w.plates||[]).map(p=>{const line=measured(p.line);return {x:p.x,y:p.y,line,len:line.at(-1)[2],back:p.back?measured(p.back):null,warm:p.warm??-1,age:9,soft:0,stir:0,on:false};}),rings:[],mute:false,slack:1,
    stones:(w.stones||[]).map(s=>({x:s[0],top:s[1],by:s[2]||0,left:0,open:0,y:FOOT})),stand:w.stand||1.6,stays:!!w.stays&&done.includes(w.stays),staysBy:w.stays||null,
    shutters:(w.shutters||[]).map((s,i)=>({...s,studs:(s.rung||[]).map(()=>0),latched:0,id:`${id}:${i}`,open:done.includes(`${id}:${i}`)||s.flow&&flow||s.eye&&lit?1:0,free:done.includes(`${id}:${i}`)||!!(s.flow&&flow)||!!s.eye&&lit,lit:false,side:0})),
    // (v5.10) a grate over a shaft: while its pinwheels turn it stands open, and a column of wind [x0, x1, top, bottom] rises out of it
    jar:w.jar?{...w.jar,broken:done.includes(w.jar.own),age:9}:null,vents:(w.vents||[]).map(v=>({wind:v.wind,by:v.by,hole:v.hole,at:v.at,open:0,age:9})),air:NO_AIR,
    wheels:(w.wheels||[]).map(v=>({x:v[0],y:v[1],kind:v[2],left:0,turn:0,dir:1,nudge:0})),
    blocks:room.platforms.filter(p=>!p.oneWay),shade:[...room.platforms.filter(p=>!p.oneWay&&!p.see).map(p=>[p.x,p.y,p.w,p.h]),...(w.dark?.veils||[])],water:null,raft:null,flower:w.flower?{...w.flower,on:done.includes(w.flower.own),open:done.includes(w.flower.own)?1:0,age:9}:null,
    buds:(w.buds||[]).map(b=>({x:b[0],y:b[1],vine:b[2]??-1,on:false,open:0,shy:0,lean:0,ready:false,dir:1,age:9})),beat:-1,still:true,sap:null,period:w.tremor?.period||TREMOR.period,eased:w.tremor?.eased||TREMOR.eased,shuts:0,fullBy:w.full||null,steady:!!w.steady};
  // the bell trembles until what is left of its stroke has been quieted, far below; then its buds may stay open
  if(W.buds.length&&w.tremor){W.still=!trembling(save);const top=Math.min(...W.buds.map(b=>b.y));W.path=ROOTS[id].lines[0];for(const b of W.buds)b.late=w.tremor.at?w.tremor.at:b.vine>=0?Infinity:TREMOR.lead+(b.y-top)*TREMOR.pace;}
  // the vine whose riddle is answered has sap for all of its buds
  W.full=!!w.full&&done.includes(w.full);if(W.full)for(const b of W.buds){b.on=true;b.open=1;}
  if(W.stays)for(const s of W.stones){s.open=1;s.y=s.top;}
  // where along its vein a ring comes to each thing it wakes
  for(const s of W.stones)s.at=nearest(W.plates[s.by].line,s.x,282);
  for(const s of W.shutters)s.ats=(s.rung||[]).map(i=>W.plates[i].len);
  if(w.water&&(!w.water.needs||done.includes(w.water.needs))){const s=w.water.own&&done.includes(w.water.own)?w.water.high:w.water.low;W.water={...w.water,s,to:s,v:0};}
  if(w.raft)W.raft={x:flow&&w.raft.after!==undefined?w.raft.after:w.raft.x,y:W.water&&!(w.raft.sits&&!flow)?W.water.s-RAFT.ride:w.raft.sits??w.raft.dry,v:0,sail:0,sailing:false,dir:1,afloat:!!W.water,dx:0,dy:0};
  return W;
}
/** (v6.8) What stops the lantern's light in this room: rock and gates that are shut, never bars (`see`) nor roots. */
export const stoneOf=W=>{const s=W.shutters.filter(s=>s.solid&&!s.see);return s.length?[...W.shade,...s.map(s=>[s.x,s.y,s.w,s.h])]:W.shade;};
/** One tick of the lantern itself, in any room. `room`: for the rooms that have no works. @returns '', 'lands', 'home' or 'far' */
export function runLamp(L,W,room,hero,dt){
  const k={x:hero.body.x+5,feet:hero.body.y+18};if(L.held)return stepLamp(L,dt,k,[],[]);
  const tops=geometry(room).map(p=>[p.x,p.y,p.w,0]),stone=W?stoneOf(W):room.platforms.filter(p=>!p.oneWay&&!p.see).map(p=>[p.x,p.y,p.w,p.h]);
  if(W){
    for(const s of [...W.shutters,...W.buds,...W.stones,...(W.rays?W.rays.vines:[])])if(s.solid)tops.push([s.solid.x,s.solid.y,s.solid.w,0]);
    if(W.dark)for(const p of W.dark.plates)if(p.solid)tops.push([p.x,p.y,p.w,0]);   // (v6.9)
    if(W.raft&&W.raft.solid)tops.push([W.raft.x,W.raft.y,RAFT.w,W.raft.dx||0]);else if(W.water)tops.push([W.water.x0,W.water.s,W.water.x1-W.water.x0,0]);
  }
  return stepLamp(L,dt,k,stone,tops);
}
/** Is the shutter in the way of a body now? */
export const shut=s=>s.open<SHUTTER.solidUnder;
const blocked=(W,x,y,w,h)=>W.blocks.some(b=>hits(x,y,w,h,b.x,b.y,b.w,b.h))||W.shutters.some(s=>shut(s)&&hits(x,y,w,h,s.x,s.y,s.w,s.h));
/** The blade knocks at what only the wind can turn: a sixth of a turn, a click, and it stands again; a bud only shivers.
 *  @returns '', 'bud', 'wheel' or 'plate' */
export function knock(W,meets,dir){
  let met=W.rays?strike(W.rays,meets,dir):'';if(met)return met;
  for(const v of W.buds)if(!v.on&&v.shy<=0&&meets([v.x,v.y])){v.shy=BUD.shy;v.dir=dir;met='bud';}
  for(const v of [...W.vanes,...W.wheels])if(v.left<=0&&v.nudge<=0&&!(v.kind&&W.water&&W.water.s<v.y-4)&&meets([v.x,v.y])){v.nudge=NUDGE;v.dir=dir;met='wheel';}
  for(const p of W.plates)if(p.soft<=0&&meets([p.x,p.y-2])){p.soft=RING.soft;met='plate';}
  return met;
}
const nudged=(v,dt)=>{if(v.nudge>0){v.turn+=v.dir*Math.PI/3*Math.min(dt,v.nudge)/NUDGE;v.nudge=Math.max(0,v.nudge-dt);}};
/** Is there no water where a shutter needs it? Then nothing answers a pinwheel but a dull knock (and its studs stay dark). */
export const isDry=(W,s)=>!!s.wet&&!W.water;
/** Does a pinwheel turn for a way that is not yet won? Then what lives on this ground lets it be; once the way stands open for good it does not (the design bot: one wind after another held a mole down for ever). */
export const asking=W=>W.shutters.some(s=>!s.free&&(s.by||[]).some(i=>W.vanes[i].left>0));
/** Do all the pinwheels of a shutter spin? */
export const spinning=(W,s)=>s.eye?!!s.lit!==!!s.shade:s.latched>0||!!(s.by||s.rung)&&!s.latch&&(s.by||[]).every(i=>W.vanes[i].left>0)&&s.studs.every(v=>v>0);
/** One tick. k: the keeper {x, y (the body's corner), px (its x a tick ago), dash (the wind's step is on), start (it began
 *  in this tick), dir, riding, swimming}. What happened is left in W.events: {type, ...}. The raft's step is raft.dx/dy. */
export function stepWorks(W,dt,k){
  const E=W.events;E.length=0;W.t+=dt;
  const dashing=k.dash&&!k.swimming;
  for(let i=0;i<W.vanes.length;i++){
    const v=W.vanes[i],was=v.left;nudged(v,dt);
    // (v5.9) one hangs too high for any hand: the land's own wind turns it, for as long as it blows
    const blown=v.gust?k.gust:v.breath&&k.breath?Math.sign(k.breath(v.x,v.y)):0;
    if(v.gust||blown){if(blown){if(v.left<=0)E.push({type:'vane',i,first:true,blown:true});v.dir=blown;v.left=v.hold;}else v.left=Math.max(0,v.left-dt);}
    else if(dashing&&!v.breath&&swept(k.px,k.x,k.y,v.x,v.y,VANE_R)){if(v.left<v.hold-.25){E.push({type:'vane',i,first:v.left<=0});if(v.left<=0&&W.shutters.some(s=>isDry(W,s)&&s.by.includes(i)))E.push({type:'dry',i});v.dir=k.dir;}v.left=v.hold;}
    else v.left=Math.max(0,v.left-dt);
    // it slows as it runs out: a turn and a half a second at first, a third at the end
    v.turn+=v.dir*dt*(v.left>0?3+9*Math.min(1,v.left/v.hold):0);
    if(was>0&&v.left<=0)E.push({type:'vane-stop',i});
    else if(v.left>0&&v.left<1.2&&Math.floor(v.left/.2)!==Math.floor(was/.2))E.push({type:'vane-tick',i,k:v.left/1.2});
  }
  if(W.vents.length){let turned=false;for(let i=0;i<W.vents.length;i++){
    const v=W.vents[i],was=v.open,want=v.by.every(j=>W.vanes[j].left>0);v.age+=dt;
    v.open=want?Math.min(1,was+dt/VENT.up):Math.max(0,was-dt/VENT.down);
    if((was>=VENT.blows)!==(v.open>=VENT.blows)){turned=true;v.age=0;E.push({type:v.open>=VENT.blows?'vent-open':'vent-shut',i});}
  }if(turned)W.air=W.vents.filter(v=>v.open>=VENT.blows).map(v=>v.wind);}
  for(const s of W.shutters){
    const mid=k.x+5,cx=s.x+s.w/2,in_=mid>s.x-9&&mid<s.x+s.w+9&&k.y+18>s.y&&k.y<s.y+s.h,side=Math.sign(mid-cx)||1,at=k.y+18>s.y-2&&k.y<s.y+s.h;
    if(!s.free&&s.flow&&W.flow){s.free=true;E.push({type:'free',id:s.id});}
    // gone through in the pinwheels' own time it stays up for good (over water: once the raft is through); to one who comes
    // from its back it only gives way, and falls shut again
    const through=s.raft?!!W.raft&&(W.raft.x>s.x+s.w)===(s.back<0?false:true):s.side&&side!==s.side&&side===(s.back||side)&&at&&Math.abs(mid-cx)<60&&!shut(s)&&(spinning(W,s)||s.byWind);
    if(!s.free&&through&&!W.again){s.free=true;E.push({type:'free',id:s.id});}
    s.side=side;
    const behind=!!s.back&&at&&side===s.back&&Math.abs(mid-cx)<SHUTTER.back,wind=spinning(W,s)&&!isDry(W,s),want=s.free||behind||wind,was=s.open;
    // (still on its way down from the wind it lets through, and that counts: Gemini)
    if(wind)s.byWind=true;else if(s.open<=0)s.byWind=false;
    if(want)s.open=Math.min(1,s.open+dt/SHUTTER.up);
    else if(!(in_&&s.open>=SHUTTER.solidUnder)&&!raftUnder(W,s))s.open=Math.max(0,s.open-dt/SHUTTER.down);
    if(want&&was<=0)E.push({type:'open',id:s.id});else if(!want&&was>0&&s.open<=0)E.push({type:'close',id:s.id,wind:s.byWind});
  }
  if(W.plates.length)stepRings(W,dt,k,w=>E.push(w));
  if(W.jar)W.jar.age+=dt;
  if(W.flower){const f=W.flower;f.age+=dt;if(f.on)f.open=Math.min(1,f.open+dt/BLOOM.open);}
  if(W.buds.length)stepBuds(W,dt,k,w=>E.push(w));
  const A=W.water;
  for(let i=0;i<W.wheels.length;i++){
    const v=W.wheels[i];nudged(v,dt);
    if(dashing&&v.left<.35&&!(A&&A.s<v.y-4)&&swept(k.px,k.x,k.y,v.x,v.y,WHEEL_R)){
      v.left=1.1;v.dir=k.dir;E.push({type:'wheel',i,kind:v.kind});
      if(A&&(A.own||!W.flow)){
        if(v.kind==='fill'&&A.to!==A.high){A.to=A.high;E.push({type:'fill'});if(A.own)E.push({type:'free',id:A.own});}   // (v5.8: a water of its own room, once called, stays)
        else if(v.kind==='drain'&&A.to!==A.low){A.to=A.low;E.push({type:'drain'});if(++W.drains===5)A.down*=.75;}   // (missed four times: it falls a little slower, and nobody is told)
        else if(v.kind==='send'){W.flow=true;A.to=A.low;E.push({type:'flow'});}
      }
    }else v.left=Math.max(0,v.left-dt);
    v.turn+=v.dir*dt*9*Math.min(1,v.left/.8);
  }
  if(A){
    const was=A.s,rate=(W.flow&&!A.own?A.up*1.6:A.to<A.s?A.up:A.down)*(A.band&&(A.s<A.band[0]||A.s>A.band[1])?2:1);   // (no one waits for water that decides nothing: the design bot)
    A.s+=Math.max(-rate*dt,Math.min(rate*dt,A.to-A.s));A.v=(A.s-was)/dt;
    if(was!==A.to&&A.s===A.to)E.push({type:'level',high:A.s===A.high});
  }
  if(W.raft&&A)stepRaft(W,dt,k,dashing);
  return E;
}
function stepBuds(W,dt,k,say){
  if(W.fullBy&&!W.full&&W.shutters.some(s=>s.free&&s.id===W.fullBy)){W.full=true;W.buds.forEach((b,i)=>{if(!b.on){b.on=true;b.age=0;say({type:'bud',i});}});say({type:'full'});}
  const mid=k.x+5,feet=k.y+18;
  let best=-1;
  W.buds.forEach((b,i)=>{if(Math.abs(mid-b.x)<=BUD.side&&feet<=b.y+BUD.under&&feet>=b.y-BUD.over&&(best<0||b.y<W.buds[best].y))best=i;});
  // (one who could beat their wings here and now sees the tip part; to the wind's step it only bows, with the click of a pinwheel the blade knocks at)
  W.buds.forEach((b,i)=>{
    b.ready=!!k.wings&&i===best&&!b.on;b.lean=Math.max(0,b.lean-dt);
    if(k.dash&&!b.on&&b.lean<=0&&swept(k.px,k.x,k.y,b.x,b.y+4,10)){b.lean=BUD.shy;b.dir=k.dir;say({type:'bud-lean',i});}
  });
  if(k.flap){
    W.buds.forEach((b,i)=>{
      if(i===best||b.on||Math.hypot(mid-b.x,feet-b.y)>BUD.near)return;
      b.shy=BUD.shy;b.dir=Math.sign(b.x-mid)||1;say({type:'bud-shy',i});
    });
    if(best>=0&&!W.buds[best].on){
      const b=W.buds[best];b.on=true;b.age=0;say({type:'bud',i:best});
      // one vine has sap for one of its buds: it goes over to the new one, and the other shuts
      if(b.vine>=0&&!W.full)W.buds.forEach((o,i)=>{if(i!==best&&o.vine===b.vine&&o.on){o.on=false;W.sap={from:i,to:best,t:0};say({type:'sap',from:i,to:best});}});
    }
  }
  if(!W.still){
    const was=W.beat;W.beat=W.beat<0?W.period-TREMOR.first:W.beat+dt;
    if(W.beat>=W.period){W.beat-=W.period;W.mute=false;say({type:'tremor'});}
    W.buds.forEach((b,i)=>{if(was>=0&&was<b.late&&W.beat>=b.late&&W.mute&&!W.full&&b.on){b.shy=BUD.shy;say({type:'bud-shy'});}
      if(was>=0&&was<b.late&&W.beat>=b.late&&!W.mute&&!W.full){b.shy=BUD.shy;if(b.on){b.on=false;say({type:'bud-shut',i});if(++W.shuts===TREMOR.easeAfter)W.period=W.eased;}}});   // (six times too late: the bell takes a longer breath, and nobody is told)
  }
  if(W.sap&&(W.sap.t+=dt)>1.2)W.sap=null;
  for(const b of W.buds){b.age+=dt;b.shy=Math.max(0,b.shy-dt);b.open=b.on?Math.min(1,b.open+dt/BUD.open):Math.max(0,b.open-dt/BUD.shut);}
}
// ---- the flower of the mint hill (v5.9)
/** How near a moth has to come to the shut flower (to either side, and over the ground) to leave the keeper's fire for it. */
export const BLOOM={reach:34,high:64,open:.9};
/** Does a moth at (x, y) go over to the flower now? */
/** (v5.10) The bell of glass: does it stand whole at (x, y)? Struck by a glasswing it is broken for good: true, once. */
export const inJar=(W,x,y)=>!!W&&!!W.jar&&!W.jar.broken&&x>=W.jar.x&&x<=W.jar.x+W.jar.w&&y>=W.jar.y&&y<=W.jar.y+W.jar.h;
export function breakJar(W){const j=W.jar;if(j.broken)return false;j.broken=true;j.age=0;return true;}
export const drawnTo=(W,x,y)=>!!W&&!!W.flower&&!W.flower.on&&Math.abs(x-W.flower.x)<=BLOOM.reach&&y<=W.flower.y&&y>=W.flower.y-BLOOM.high;
/** It has settled there: the flower opens, for good. */
export function bloom(W){const f=W.flower;if(f.on)return false;f.on=true;f.age=0;return true;}
// ---- the clean ring (v4.8)
const FOOT=272;
/** A line of points with the way to each of them. */
const measured=l=>{let d=0;return l.map((p,i)=>[p[0],p[1],d+=i?Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]):0]);};
/** Where on a vein (or on the bell's way, by its times) is s? [x, y] */
export function along(l,s){let i=1;while(i<l.length-1&&l[i][2]<s)i++;const a=l[i-1],b=l[i],u=Math.max(0,Math.min(1,(s-a[2])/(b[2]-a[2]||1)));return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
function nearest(l,x,y){let best=1e9,at=0;for(let s=0;s<=l.at(-1)[2];s+=2){const p=along(l,s),d=Math.hypot(p[0]-x,p[1]-y);if(d<best){best=d;at=s;}}return at;}
/** The plate under feet that came down at (mid, feet), or -1. */
export const plateAt=(W,mid,feet)=>W?W.plates.findIndex(p=>feet===p.y&&Math.abs(mid-p.x)<=RING.half+3):-1;
/** The keys as the feet hear them: a plate let into a ledge is not dropped through, for down and jump are how a stomp begins (Gemini). */
export function heard(W,hero,input){
  if(!W||!W.plates.length||!hero.grounded||plateAt(W,hero.body.x+5,hero.body.y+18)<0)return input;
  const keys=Object.create(input);keys.axisY=()=>Math.min(0,input.axisY());return keys;
}
/** Has a plate come to rest since it was struck? */
export const rested=P=>P.age>=RING.rest;
/** A stomp came down here: does a plate ring? @returns '', 'soft' or 'ring' */
export function ring(W,mid,feet){
  const i=plateAt(W,mid,feet);if(i<0)return '';
  const P=W.plates[i];if(!rested(P)){P.soft=RING.soft;return 'soft';}P.age=0;for(const l of P.back?[P.line,P.back]:[P.line])W.rings.push({plate:i,way:l,s:0,x:l[0][0],y:l[0][1]});return 'ring';
}
function stepRings(W,dt,k,say){
  const mid=k.x+5,feet=k.y+18;
  W.plates.forEach((p,i)=>{p.age+=dt;p.soft=Math.max(0,p.soft-dt);const on=!!k.grounded&&feet===p.y&&Math.abs(mid-p.x)<=RING.half;if(on&&!p.on&&p.age>.4&&p.warm<0){p.soft=RING.soft;say({type:'plate-soft',i});}p.on=on;});
  // (the design bot) a plate that can answer the bell shivers by itself while the stroke comes down the root towards it, as the shard in the rootbed does
  for(const p of W.plates)if(p.back){const far=!W.still&&!W.mute&&W.path&&W.beat>=0&&W.beat<W.path.at(-1)[2]?along(W.path,W.beat)[0]-p.x:-1,was=p.stir;p.stir=far>0&&far<700?1-far/700:0;if(p.stir&&!was)say({type:'plate-stir'});}
  for(const s of W.shutters){for(let j=0;j<s.studs.length;j++){const was=s.studs[j];s.studs[j]=Math.max(0,was-dt);if(was>0&&!s.studs[j]&&s.latch&&!s.latched&&!s.free&&!(s.missed>0)){s.missed=RING.rest;say({type:'miss',id:s.id});}}s.missed=Math.max(0,(s.missed||0)-dt);   // (two that came apart are one miss: Gemini)
    s.latched=Math.max(0,s.latched-dt);}
  for(const s of W.stones)if(s.left>0&&(s.left-=dt)<=0&&!W.stays)say({type:'stone-down',i:W.stones.indexOf(s),x:s.x});
  for(let n=W.rings.length-1;n>=0;n--){
    const q=W.rings[n],P=W.plates[q.plate],was=q.s;q.s+=RING.speed*dt;[q.x,q.y]=along(q.way,q.s);
    // the bell's own stroke comes the other way down the same root
    if(!W.still&&!W.mute&&W.path&&W.beat>=0&&W.beat<W.path.at(-1)[2]){const t=along(W.path,W.beat);if(q.way===P.back&&q.x>=t[0]-3&&P.x<t[0]+6){W.mute=true;W.rings.splice(n,1);say({type:'hush',x:t[0],y:t[1]});continue;}}
    if(q.way===P.back){if(q.s>=q.way.at(-1)[2])W.rings.splice(n,1);continue;}
    W.stones.forEach((s,i)=>{if(s.by===q.plate&&was<s.at&&q.s>=s.at){if(s.left<=0&&!W.stays)say({type:'stone',i,x:s.x});s.left=(W.stand+i*RING.linger)*W.slack;   // (the later, the longer: a ring outruns whoever climbs behind it, and looks about at every step. The design bot)
    }});
    for(const s of W.shutters)(s.rung||[]).forEach((p,j)=>{
      if(p!==q.plate||q.s<s.ats[j]||was>=s.ats[j]||s.free)return;
      s.studs[j]=s.keep*W.slack;say({type:'stud',j,id:s.id});
      if(s.latch&&s.studs.every(v=>v>0)){s.latched=s.latch;say({type:'chord',id:s.id});}else if(s.latch)say({type:'alone',j});
    });
    if(q.s>=P.len)W.rings.splice(n,1);
  }
  if(W.staysBy&&!W.stays&&W.shutters.some(s=>s.free&&s.id===W.staysBy)){W.stays=true;say({type:'stays'});}
  for(const s of W.stones){
    const up=W.stays||s.left>0;s.open=up?Math.min(1,s.open+dt/RING.rise):Math.max(0,s.open-dt/RING.sink);
    s.y=Math.round(FOOT-(FOOT-s.top)*(up?1-(1-s.open)**2:s.open));
  }
}
const raftUnder=(W,s)=>!!W.raft&&W.raft.afloat&&hits(W.raft.x,W.raft.y-1,RAFT.w,RAFT.h+2,s.x,s.y,s.w,s.h);
function stepRaft(W,dt,k,dashing){
  // (it goes only where water carries it: not over its shelf, nor over a sill the water has left)
  const R=W.raft,A=W.water,x0=R.x,y0=R.y,floats=Math.abs(R.y-(A.s-RAFT.ride))<=6;
  if(!k.dash)R.sailing=false;
  if(dashing&&k.start&&k.riding&&floats){R.sailing=true;R.sail=.2;R.dir=k.dir;W.events.push({type:'sail'});}
  else if(dashing&&!k.riding&&floats&&R.sail<=0&&k.x+10>R.x&&k.x<R.x+RAFT.w&&k.y+18<=R.y+2&&k.y+18>=R.y-RAFT.near&&R.v*k.dir<RAFT.push*.8){R.v=k.dir*RAFT.push;W.events.push({type:'push'});}
  if(R.sail>0){R.sail=Math.max(0,R.sail-dt);R.v=R.dir*(R.sail>0?RAFT.sail:RAFT.glide);}
  else{const flow=A.flow||0;R.v=flow+(R.v-flow)*Math.exp(-RAFT.drag*dt);}
  // sideways in steps of a pixel at most, up to what stands in the way
  let left=R.v*dt;const s=Math.sign(left);
  while(Math.abs(left)>1e-9){
    const d=s*Math.min(1,Math.abs(left)),nx=R.x+d;
    if(nx<A.x0||nx+RAFT.w>A.x1||blocked(W,nx,R.y,RAFT.w,RAFT.h)){if(Math.abs(R.v)>60)W.events.push({type:'bump',v:Math.abs(R.v)});R.v=0;R.sail=0;break;}
    R.x=nx;left-=d;
  }
  // with the water, as far as the stone and the head of the one who rides it let it
  const to=A.s-RAFT.ride,step=Math.max(-RAFT.settle*dt,Math.min(RAFT.settle*dt,to-R.y));
  if(step){
    const ny=R.y+step;
    const snag=step>0&&R.x===x0&&blocked(W,R.x+2,R.y,RAFT.w,RAFT.h);
    if(!blocked(W,R.x,ny,RAFT.w,RAFT.h)&&!(step<0&&k.riding&&blocked(W,k.x,k.y+step,10,18)))R.y=ny;
    if(snag&&!blocked(W,R.x+2,R.y,RAFT.w,RAFT.h))W.events.push({type:'loose'});   // the wood comes free under the stone
  }
  R.dx=R.x-x0;R.dy=R.y-y0;
}
/** A shard that lies lower than the floor is among thorns: it is come by in the water only (the map bot, Gemini: a dash low over them had it). */
export const inReach=(W,g)=>(g[1]<=FOOT||flooded(W,g[0]))&&!inJar(W,g[0],g[1]);
/** Is a bed of thorns under water at x? (v5.8: only where the water of the room is) */
export const flooded=(W,x)=>!!(W&&W.water&&x>=W.water.x0&&x<=W.water.x1&&W.water.s<=280);
/** What the current does to one who swims in it (px/s). */
export const currentAt=(W,x)=>W&&W.water&&W.water.drift&&x>W.water.x0&&x<W.water.x1?W.water.drift:0;
// ---- in the world of the engine: the solids and the water that go with the rules (main.js and the tests share this) ----
/** Put the works of a room into its world. */
export function mountWorks(W,world){
  for(const s of W.shutters)s.solid=null;                              // (each comes down in the first tick, unless someone stands in it)
  if(W.water)W.box=world.addWater({x:W.water.x0,y:Math.round(W.water.s),w:W.water.x1-W.water.x0,h:340-Math.round(W.water.s)});
  if(W.raft)W.raft.solid=world.addSolid(W.raft.x,W.raft.y,RAFT.w,RAFT.h,{oneWay:true});
}
/** Take them out of it again, every solid and all of the water: what is left behind by an old set of works stands for ever. */
export function unmountWorks(W,world){
  for(const s of [...W.shutters,...W.buds,...W.stones,...(W.raft?[W.raft]:[])])if(s.solid){world.removeSolid(s.solid);s.solid=null;}
  if(W.box){world.removeWater(W.box);W.box=null;}
  if(W.rays)unmountRays(W.rays,world);
  if(W.dark)unmountDark(W.dark,world);
}
/** Nothing but the light of the room, while a scene holds all the rest still. */
export function shineOnly(W,world,dt){leadLight(W,dt);mountRays(W.rays,world);}
/** (v6.7) The rays of the room, before its gates ask who is lit. What ends one: rock, gates that are shut, the sides of the room. */
function leadLight(W,dt){
  const R=W.rays,eyes=W.shutters.filter(s=>s.eye);
  stepRays(R,dt,[...W.blocks.map(p=>[p.x,p.y,p.w,p.h]),...W.shutters.filter(s=>s.solid).map(s=>[s.x,s.y,s.w,s.h]),[-9,0,9,340],[W.wide,0,9,340],[0,-9,W.wide,9],[0,320,W.wide,9]],eyes.map(s=>s.eye));
  eyes.forEach((s,i)=>s.lit=R.lit[i]);
  // the lid of the well has drawn back from the light, all of it: nothing here goes dark again
  if(!R.done&&W.shutters.some(s=>s.lid&&s.open>=1)&&settleRays(R)){for(const s of eyes)s.free=true;R.events.push({type:'dawn',id:R.own});}
  if(W.air!==R.air&&!W.vents.length)W.air=R.air;
}
/** (v6.0) They run a little longer for one who has come too late six times, and nobody is told. */
export function easeWorks(W){W.slack=1.25;if(!W.steady)for(const v of W.vanes)v.hold*=1.25;}
/** Does the keeper stand on the raft? */
export const riding=(W,hero)=>!!(W&&W.raft&&W.raft.solid&&hero.grounded&&hero.body.y+18===W.raft.solid.y&&hero.body.x+10>W.raft.solid.x&&hero.body.x<W.raft.solid.x+RAFT.w);
/** One tick of the works before the keeper moves. `start`: the wind's step began now. @returns W.events */
export function runWorks(W,world,hero,dt,{dash,start,flap=false,wings=false}){
  const b=hero.body,on=riding(W,hero),R67=W.rays;
  if(R67)leadLight(W,dt);
  if(W.dark){stepDark(W.dark,dt,b,stoneOf(W));mountDark(W.dark,world);}
  stepWorks(W,dt,{gust:W.gust||0,breath:W.breath,x:b.x,y:b.y,px:W.px??b.x,dash,start,flap,wings:wings&&!hero.grounded&&!hero.swimming,dir:hero.facing,riding:on,grounded:hero.grounded,swimming:!!hero.swimming});
  W.px=b.x;
  if(W.dark)W.events.push(...W.dark.events);
  if(R67){W.events.push(...R67.events);mountRays(R67,world);}
  for(const s of W.shutters){
    const want=shut(s);
    if(want&&!s.solid&&!hits(b.x,b.y,10,18,s.x,s.y,s.w,s.h))s.solid=world.addSolid(s.x,s.y,s.w,s.h);
    else if(!want&&s.solid){world.removeSolid(s.solid);s.solid=null;}
  }
  for(const b of W.buds){
    const want=b.open>=BUD.solid;
    if(want&&!b.solid)b.solid=world.addSolid(b.x-BUD.half,b.y,BUD.half*2,BUD.h,{oneWay:true});
    else if(!want&&b.solid){world.removeSolid(b.solid);b.solid=null;}
  }
  for(const s of W.stones){
    if(s.open>0&&!s.solid)s.solid=world.addSolid(s.x-RING.w/2,W.stays?s.y:FOOT,RING.w,8,{oneWay:true});
    else if(s.open<=0&&s.solid){world.removeSolid(s.solid);s.solid=null;}
    if(s.solid&&s.solid.y!==s.y){const on=hero.grounded&&b.y+18===s.solid.y&&b.x+10>s.solid.x&&b.x<s.solid.x+RING.w;const {liftVx,liftVy,liftTimer}=b;s.solid.moveTo(s.x-RING.w/2,s.y);Object.assign(b,on?{liftVx:0,liftVy:0}:{liftVx,liftVy,liftTimer});if(on){b.updateContacts();hero.anim.y=b.y+18;}}   // (it lifts and does not throw, not even one who only brushed it in the air: Gemini)
  }
  if(W.box){W.box.y=Math.round(W.water.s);W.box.h=340-W.box.y;}
  const R=W.raft;
  if(R&&R.solid){
    R.solid.moveTo(R.x,R.y);
    if(on){b.liftVx=Math.max(-60,Math.min(60,b.liftVx));   // (a leap off it takes a little of its way along and no more: Gemini)
      b.updateContacts();hero.anim.x=b.x+5;hero.anim.y=b.y+18;}
  }
  if(hero.swimming){
    const push=currentAt(W,b.x+5)*dt;if(push){b.moveX(push,()=>{});b.updateContacts();}
  }
  return W.events;
}
/** In the wind's step on the raft the raft is the one that goes: the keeper stands on it. */
export const carried=W=>!!(W&&W.raft&&W.raft.sailing);
/** ... and has it knocked against something? Then the step is over too, and a leap pressed now is heard. */
export const moored=W=>carried(W)&&W.raft.sail<=0;
