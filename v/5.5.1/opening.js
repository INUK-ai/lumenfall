/**
 * The first moments of the journey (v5.4, docs/decisions/0046): told by the room and not by three lines. The garden
 * sleeps under its shut window; out of the dead lantern that hangs nearest comes the ember hidden in it (the lore: a fire
 * put away in fifteen lanterns, to wake one keeper), and it falls into the dark lantern of the one who kneels there. The eyes open, and the keeper waits for the player's first key to rise (the design bot).
 * When things happen, and nothing else: main.js plays it with the room and the keeper as they are.
 */
export const OPENING={line:.5,heed:1.2,lineOut:4.6,loose:4.7,hush:5.7,catch:6.3,lamp:.18,eyes:7,ready:7.4,wait:3,light:7.5,step:.4,steps:4,end:9.1,
  beats:[4.7,6.3,7,7.4],                                           // where a key goes on to
  round:[549,65,236,236]};                                      // the shut window, px of the wall
/** The wall in five pieces that cover it once, the round window (`round`, px of the wall) the first of them. */
export function paneFirst(w,h,[x,y,rw,rh]=OPENING.round){
  return [{x,y,w:rw,h:rh},{x:0,y:0,w,h:y},{x:0,y:y+rh,w,h:h-y-rh},{x:0,y,w:x,h:rh},{x:x+rw,y,w:w-x-rw,h:rh}];
}
/** How far the room's own light has come at `t`, 0 to 1 in held steps. */
export const lightAt=t=>t<OPENING.light?0:Math.min(OPENING.steps,1+Math.floor((t-OPENING.light)/OPENING.step+1e-6))/OPENING.steps;
/** The keeper's lantern at `t`: out, caught (half), burning. */
export const lampAtTime=t=>t<OPENING.catch?0:t<OPENING.catch+OPENING.lamp?.5:1;
/** The spark on its way from `a` to `b` [x, y], or null: it sways, hangs in the air, and drops in at the end (over the hood, not through it). */
export function sparkAt(t,a,b,T=OPENING){
  const k=(t-T.loose)/(T.catch-T.loose);if(k<0||k>=1)return null;
  const e=k*k*(3-2*k),sway=Math.sin(k*Math.PI*3)*7*(1-k);
  return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*k*k*k+sway-(T.arc||0)*Math.sin(k*Math.PI)];
}
/** The room before its first light, from the room as it is by day: the same light, almost none of it, and colder. */
export function sleepingLight(day){
  const e=structuredClone(day),dim=(v,k)=>v.map(c=>c*k);
  e.sun={...e.sun,intensity:e.sun.intensity*.16,color:[e.sun.color[0]*.6,e.sun.color[1]*.85,e.sun.color[2]*1.05]};
  e.shafts={...e.shafts,intensity:0};e.actorLight=dim(e.actorLight,.5);
  e.dark=.88;e.darkFar=.6;e.darkAmbient=.9;e.darkFarRate=2.4;
  return e;
}
/** The same day, with what the sleep adds to it set to nothing, so that one goes into the other. */
export const wakingLight=day=>({...structuredClone(day),dark:0,darkFar:0,darkAmbient:.9,darkFarRate:2.4});
