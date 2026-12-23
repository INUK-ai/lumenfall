// The dark on the way home (v3.9, docs/decisions/0027). A pure module: where its edge is, how it moves, what it takes
// of the fire. main.js gives it the keeper's place and the wind; it draws, sounds and saves nothing itself.
//   It comes from behind and never jumps. While a gust blows it only creeps: the wind that holds the keeper behind a
//   wall slows it too. A lantern lit in its way stops it for a moment. Left far behind it hurries, so that it is
//   always about to be seen again; the keeper who runs without a stop still gains on it.
export const CHASE={
  // px/s; against a gust it creeps at `gust`; past `farFrom` px behind the keeper it goes `far`, faster than they run: it
  // is never lost for long, and only what the keeper does within that distance counts (measured with the bots, v3.9)
  speed:98,gust:30,far:190,farFrom:220,
  gentle:.8,mercy:.08,                                                         // the gentler road: its speed times this; `mercy`: how much slower per restart in one room (three at most)
  hold:2.4,grace:1.6,enter:2.4,fallHold:1,                           // s it stands still: after a lantern is lit, on a restart, on the first step into the road, after a fall
  wait:5,ready:.6,                                                   // on a restart it waits for the keeper's first step as long as `wait`, and `ready` more (the design bot: the words were still up)
  behind:220,carry:260,fallBehind:130,                               // px behind the keeper: on a start, at most when the room changes, at least after a fall
  warn:.4,                                                           // s before it moves again it is heard
  burn:60,burnGentle:30,                                             // fire a second while it touches the keeper
  near:260,                                                          // px from which it is heard and seen
  homeX:62,                                                          // where it stops in the atrium: it does not come into the home
};
/** What the road home does to the fire besides, and what it gives (the far road's own numbers are EMBER's). A gust in the
 *  open takes less than in the court: here it also holds the keeper while the dark comes, and 60 of the fire outlive one. */
export const ROAD={gust:26,gustOpen:29,frost:8,mist:8,stone:25,stoneRate:32,fall:15,answer:3,relight:60,offerAfter:3};
/** Its pace: a little slower each time the fire went out in this same room, so that no one beats at one wall of it for ever
 *  (the bot that dithers at every wall went out seven times under one lantern without this; to let it start later did not
 *  help, as it makes up what it is behind). */
export const paceFor=outs=>1-Math.min(3,Math.max(0,outs))*CHASE.mercy;
export const newChase=(hx,gap=CHASE.behind,hold=CHASE.grace,pace=1)=>({x:hx-gap,pace,hold,warned:hold<=CHASE.warn,touch:false,t:0});
/** Carried from one room into the next: the same distance, never more than `carry`, and what was left of its stillness. */
export const carryChase=(c,hx,nx)=>newChase(nx,Math.max(0,Math.min(CHASE.carry,hx-c.x)),c.hold);
/** One tick. o: {blowing, gentle, stop, moved} (stop: an x it does not pass; moved: the keeper took a step). Returns what happened: 'wake' as it is about to
 *  move again, 'touch' as it reaches the keeper, or ''. */
export function stepChase(c,hx,dt,o={}){
  let said='';c.t+=dt;
  if(c.wait>0){
    c.wait=Math.max(0,c.wait-dt);
    if(o.moved||!c.wait){c.hold=Math.max(CHASE.ready,CHASE.grace-(CHASE.wait-c.wait));c.wait=0;c.warned=false;}
    return '';
  }
  if(c.hold>0){
    c.hold=Math.max(0,c.hold-dt);
    if(!c.warned&&c.hold<=CHASE.warn){c.warned=true;said='wake';}
  }else{
    // (what it makes up beyond its own pace ends at `farFrom`: one pixel more of a lead is never worth less)
    const k=c.pace*(o.gentle?CHASE.gentle:1)*dt;
    c.x+=o.blowing?CHASE.gust*k:CHASE.speed*k+Math.max(0,Math.min((CHASE.far-CHASE.speed)*k,hx-c.x-CHASE.farFrom));
  }
  if(o.stop!==undefined)c.x=Math.min(c.x,o.stop);
  const was=c.touch;c.touch=hx<c.x;
  return c.touch&&!was?'touch':said;
}
/** A lantern lit in its way. */
export function holdChase(c,seconds=CHASE.hold){c.wait=0;if(seconds>c.hold){c.hold=seconds;c.warned=false;}}
/** After a fall: at least so far behind the place where the keeper stands again. */
export function fallChase(c,hx){c.x=Math.min(c.x,hx-CHASE.fallBehind);c.touch=false;holdChase(c,CHASE.fallHold);}
/** How near it is: 0 far off, 1 at the keeper's back. */
export const nearness=(c,hx)=>Math.max(0,Math.min(1,1-(hx-c.x)/CHASE.near));
/** The fire's change in a second on this road. Of everything that takes, only what takes most does (the balance bot and
 *  Codex: wind, snow and the dark together put a full fire out in under a second). */
export const roadDrain=(takes,touch,gentle)=>touch?(gentle?CHASE.burnGentle:CHASE.burn):Math.max(0,...takes)*(gentle?.5:1);
/** The fire brought home, in cells (1..5): the more of it, the larger the beacon's bloom. */
export const cellsOf=ember=>Math.max(1,Math.min(5,Math.ceil(ember/20)));
