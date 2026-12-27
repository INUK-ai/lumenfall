// The people of the garden as they are seen up close (v5.1, docs/decisions/0043): the seven echoes, seated where they were
// last, each still at what it did there, and the face each shows when it speaks. They are the concept art itself turned
// into px (people-art.js, made by a script, never by hand) in the tones of the mist.
import { ECHOES, FACE_RAMP, PORTRAITS } from './people-art.js';

/** The mist's five tones, dark to light: what all but goes into the wall, a figure's edge, its cloth, what is lit, what is brightest. */
export const MIST=[0x1b3638,0x3b6664,0x6ea692,0xa5d7bd,0xe6fff0];
const TONE={0:MIST[0],1:MIST[1],3:MIST[2],6:MIST[3],9:MIST[4]};
/** Rows of tones → [x, row, length, colour]…, the drawing's corner at (x0, y0). */
export function runsOf(rows,x0=0,y0=0){
  const out=[];
  rows.forEach((s,j)=>{for(let i=0;i<s.length;){let n=1;while(s[i+n]===s[i])n++;if(s[i]!=='.')out.push(x0+i,y0+j,n,TONE[s[i]]);i+=n;}});
  return Int32Array.from(out);
}
export const ECHO_WHO=Object.keys(ECHOES);
const POSES=Object.fromEntries(Object.entries(ECHOES).map(([who,e])=>[who,e.poses.map(p=>({w:e.w,h:p.length,runs:runsOf(p)}))]));
/** The row under the chin: at rest what is over it is held 1 px higher. */
export const ECHO_NECK={sera:17,mir:16,orin:16,taren:14,naru:15,seola:16,choa:14};
/** How long each keeps one drawing of its work, s (what they are busy with is the world bot's). */
const BEAT={sera:1.3,mir:.45,orin:.7,taren:2.6,naru:.4,seola:1.3,choa:.65};
/** The drawing of an echo at a moment: {w,h,runs}. Near the keeper it looks up. */
export const echoPose=(who,t,near=false)=>POSES[who][(near?2:0)+Math.floor(t/BEAT[who])%2];
/** What belongs to an echo without being of it: the ember over Sera's hands, the glint of Seola's flake: [x, y in its drawing, how much of it shows] or null. */
export function echoMote(who,t){
  if(who==='sera')return [24,17-Math.floor(t/1.3)%2,.6+.3*(Math.floor(t*4)%2)];
  if(who==='seola'&&t%3<1.2)return [29,9,.8];
  return null;
}

// ---- the faces: a portrait of each, seen beside what they say and in the chronicle. Nobody has a colour of skin: these are
// people of mist with one thing of theirs in its colour, but for Ian, who has two faces: before anyone calls him by his
// name, and after.
export const FACES=Object.keys(PORTRAITS),FACE_SIZE=56;
/** The colours of a face, row by row (-1: the ground shows). `rest`: an echo at rest has its light in gold (drawEcho). */
export function faceOf(who,rest=false){
  const P=PORTRAITS[who];
  return Array.from({length:FACE_SIZE},(_,y)=>Array.from({length:FACE_SIZE},(_,x)=>{
    const c=P.rows[y]?.charCodeAt(x);if(!(c>46))return -1;
    if(c>96)return P.own[c-97];return rest&&c-65>=8?0xffe6ad:FACE_RAMP[c-65];}));
}
