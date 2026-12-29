/**
 * The other scenes of the journey (v5.5, docs/decisions/0047): the night falls, the morning opens the far road, the two
 * great opponents are met, and a new land is come to. As in opening.js: when things happen, and nothing else. main.js
 * plays them with the room, the keeper and the lights as they are; each is seen once, and never again.
 */
/** What the chronicle remembers of them beside the prologues (story.seen). */
export const SCENES=['bell','duel','bellpit','glassroof','silverhall','shadecourt','salt','snow','mint'];
/** s. `beats`: where a key goes on to; `ready`: from here on the first key gives the keeper back, or `wait` does. */
export const PLAYS={
  // the lights go out as they always did (DUSK in main.js, 6.4 s): the line comes with the light that flies home, the wings
  // while the last lanterns go, and they stay under the window all night
  nightPrologue:{wings:4.4,line:2.3,heed:3,lineOut:6.7,ready:7.4,wait:2,beats:[4.4,7.4]},
  farPrologue:{arc:30,line:.4,heed:1.2,low:[.8,1.5,2.2],loose:3.6,catch:5.2,lineOut:5.7,rumble:5.6,ready:6.1,wait:3,beats:[3.6,5.2,6.1]},
  bell:{heed:.4,wake:.9,rise:.5,ring:2.2,ready:3,wait:0,beats:[2.2,3]},
  duel:{wings:0,line:.4,heed:1.2,off:1.8,land:3.6,lineOut:3.6,ready:3.75,wait:0,beats:[1.8,3.75]},
  look:{heed:.25,ready:1.3,wait:0,beats:[1.3]},
};
/** The one thing of a new land that is looked at first: the middle of the view that holds it, units of the room. (It stands on
 *  the wall behind, which moves .72 of the view: a thing at x is in the middle of the view at (x - 240) / .72 + 240.) */
export const LOOK={bellpit:365,glassroof:300,silverhall:644,shadecourt:700,salt:781,snow:615,mint:504};
/** How many wings gather under the shut window. */
export const WINGS=8;
const FLIGHT=1.5,APART=.2;
/** Wing `i` at `t` s after the first of them came (`gone`: s since they were sent off, or -1), from the middle of the
 *  window, in units; null while it is not there. They come from the dark of both sides and hang themselves up on the bars. */
export function wingAt(i,t,gone=-1){
  const q=(t-i*APART)/FLIGHT;if(q<0)return null;
  const side=i%2?1:-1,a=-Math.PI/2+side*(.18+(i>>1)*.36),R=[60,44,58,46][i>>1],px=Math.cos(a)*R,py=Math.sin(a)*R;
  if(gone>=0){const g=Math.max(0,gone-i*.05);if(g>1)return null;return {x:px+side*g*g*150,y:py-g*(40+i*6),sit:g<=0,face:side};}
  if(q>=1)return {x:px,y:py,sit:true,face:-side};
  const e=1-(1-q)*(1-q),sx=side*(250+i*9),sy=-52+(i*37)%46;
  return {x:sx+(px-sx)*e,y:sy+(py-sy)*e+Math.sin(q*Math.PI*3+i)*9*(1-q),sit:false,face:-side};
}
/** His way off the window: from its middle down to where he begins (`to`, units from the middle), first away from it, then level. */
export function shadowAt(t,to,T=PLAYS.duel){
  const k=Math.max(0,Math.min(1,(t-T.off)/(T.land-T.off))),e=k*k*(3-2*k);
  return {k,x:to[0]*e,y:to[1]*e+Math.sin(k*Math.PI)*26};
}
/** How far the bell is raised at `t`, 0 to 1.3 (its own raise, bell-art.js, a little slower). */
export const raisedAt=t=>Math.max(0,Math.min(1.3,(t-PLAYS.bell.rise)/(PLAYS.bell.ring-PLAYS.bell.rise)*1.3));
