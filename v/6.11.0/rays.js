// Light that is led (v6.7, docs/decisions/0068). A thin ray comes out of a broken crystal and goes straight, level or upright, until something
// solid ends it. A mirror stands at 45 degrees and the blade lays it the other way. Along a level ray leaves grow into a way to stand on, from
// where the light comes in; when it goes they wither from there. In a bowl of dew it makes steam, and the keeper's leaf goes up in that. An
// eye holds its gate open while light is on it, a night flower while there is none. What sits in a ray eats it, and a blow sends it on.
// The question is always the same one: where the light should be, and where not. Pure rules: no drawing, no sound. (works.js runs them.)
/** px of the units and s. `grow`, `wither`: per second; `linger`: how long leaves hold without light; `least`: the shortest that bear anyone;
 *  `air`: half the width of the steam; `rest`: strokes that follow at once are one stroke; `eye`, `eater`: how near a ray has to pass. */
export const RAY={grow:260,wither:120,linger:1.1,h:8,cell:8,least:16,air:22,rest:.5,eye:12,eater:7,flight:.4,warm:.35,cool:.6,turns:24};
const DIR={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
//            '/' (0)                 '\' (1)
const BEND=[{R:'U',L:'D',U:'R',D:'L'},{R:'D',L:'U',U:'L',D:'R'}];
/** `done`: the light has come to the ground once. From then on it lies everywhere it was ever asked to lie, and nothing eats it. */
export function createRays(r,done=false){
  return {own:r.own||null,after:r.after||[],done,kept:null,sources:r.sources,mirrors:(r.mirrors||[]).map(m=>({x:m[0],y:m[1],s:m[2]||0,age:9,dir:1})),
    eaters:done?[]:(r.eaters||[]).map(e=>({perches:e.at,i:e.i||0,x:e.at[e.i||0][0],y:e.at[e.i||0][1],ox:0,oy:0,fly:0,face:1,shy:0})),
    bowls:(r.bowls||[]).map(b=>({x:b[0],y:b[1],top:b[2],warm:done?1:0})),segs:[],vines:[],air:[],lit:[],events:[]};
}
/** Where a ray from (x, y) in direction d ends: the nearest mirror, eater or solid. `rects`: [x, y, w, h]. */
function reach(R,x,y,d,rects,from,eaters){
  const [dx,dy]=DIR[d];let best=1e9,hit=null;
  const along=(px,py)=>(px-x)*dx+(py-y)*dy,off=(px,py)=>Math.abs((px-x)*dy)+Math.abs((py-y)*dx);
  for(const m of R.mirrors)if(m!==from&&off(m.x,m.y)<=1){const a=along(m.x,m.y);if(a>0&&a<best){best=a;hit={m};}}
  for(const e of eaters)if(off(e.x,e.y)<=RAY.eater){const a=along(e.x,e.y);if(a>4&&a<best){best=a;hit={e};}}
  for(const [rx,ry,rw,rh] of rects){
    if(dx){if(y<=ry||y>=ry+rh)continue;const a=dx>0?rx-x:x-(rx+rw);if(a>=-.5&&a<best){best=Math.max(0,a);hit={};}}
    else{if(x<=rx||x>=rx+rw)continue;const a=dy>0?ry-y:y-(ry+rh);if(a>=-.5&&a<best){best=Math.max(0,a);hit={};}}
  }
  return {a:best,hit};
}
/** Every stretch of light in the room: {x, y, d, len, ex, ey, end}. */
export function trace(R,rects,states=null,eaters=R.eaters){
  const segs=[];
  for(const [sx,sy,sd] of R.sources){let x=sx,y=sy,d=sd,from=null;
    for(let n=0;n<RAY.turns;n++){                                      // (two mirrors can hand it to and fro for ever)
      const {a,hit}=reach(R,x,y,d,rects,from,eaters),len=Math.min(a,4000),[dx,dy]=DIR[d];
      segs.push({x,y,d,len,ex:x+dx*len,ey:y+dy*len,end:hit?.e?'eater':hit?.m?'mirror':'wall'});
      if(!hit||!hit.m)break;from=hit.m;x=from.x;y=from.y;d=BEND[states?states[R.mirrors.indexOf(from)]:from.s][d];}}
  return segs;
}
const level=s=>(s.d==='L'||s.d==='R')&&s.len>=RAY.least;
/** One tick. rects: what ends a ray; eyes: [[x, y], …]. What happened is in the list it gives back: {type, ...}. */
export function stepRays(R,dt,rects,eyes){
  const E=R.events;E.length=0;
  for(const m of R.mirrors)m.age+=dt;
  // (one that goes along the ray eats all the way: no light gets by while it moves from perch to perch)
  for(const e of R.eaters){e.shy=Math.max(0,e.shy-dt);if(e.fly>0){e.fly=Math.max(0,e.fly-dt);const k=1-e.fly/RAY.flight,[tx,ty]=e.perches[e.i];e.x=e.ox+(tx-e.ox)*k;e.y=e.oy+(ty-e.oy)*k;if(!e.fly)E.push({type:'eater-sits',x:e.x,y:e.y});}}
  if(R.done&&!R.kept){                                                 // everywhere it was ever asked to lie, for good
    R.kept=[];for(const st of R.after)for(const s of trace(R,rects,st,[]))if(!R.kept.some(q=>q.x===s.x&&q.y===s.y&&q.d===s.d&&q.len>=s.len))R.kept.push(s);
    for(const e of R.eaters)E.push({type:'eater-gone',x:e.x,y:e.y});R.eaters=[];
  }
  R.segs=R.kept||trace(R,rects);
  const seen=new Set();
  for(const s of R.segs){if(!level(s))continue;
    let v=R.vines.find(v=>v.lit&&!seen.has(v)&&v.x===s.x&&v.y===s.y&&v.d===s.d);
    if(!v){v={x:s.x,y:s.y,d:s.d,len:s.len,grow:R.done&&R.fresh===undefined?s.len:0,dead:0,out:0,lit:true};R.vines.push(v);if(v.grow<v.len)E.push({type:'leaves',x:s.x,y:s.y});}
    seen.add(v);if(s.len<v.len&&v.grow>s.len){
      // cut short, what lies beyond the cut holds its breath like any other leaves (one tail, also when the cut moves on)
      const tail=R.vines.find(q=>!q.lit&&q.cut&&q.x===v.x&&q.y===v.y&&q.d===v.d&&q.dead===v.len&&q.out<=RAY.linger);
      if(tail)tail.dead=s.len;else{R.vines.push({x:v.x,y:v.y,d:v.d,len:v.len,grow:v.grow,dead:s.len,out:0,lit:false,cut:true});E.push({type:'wither',x:v.x+DIR[v.d][0]*s.len,y:v.y});}
      v.grow=s.len;}
    v.len=s.len;v.grow=Math.min(v.len,v.grow+RAY.grow*dt);}
  if(R.fresh===undefined)R.fresh=false;
  for(const v of R.vines)if(!seen.has(v)){if(v.lit)E.push({type:'wither',x:v.x,y:v.y});v.lit=false;v.out+=dt;if(v.out>RAY.linger)v.dead+=RAY.wither*dt;if(v.dead>=v.grow)v.gone=true;}
  // light in a bowl of dew: it steams, and the leaf goes up in it
  for(const b of R.bowls){
    const on=R.done||R.segs.some(s=>s.end==='wall'&&Math.abs(s.ex-b.x)<=RAY.eye&&Math.abs(s.ey-b.y)<=RAY.eye),was=b.warm;
    b.warm=Math.max(0,Math.min(1,was+(on?dt/RAY.warm:-dt/RAY.cool)));if(was<.5&&b.warm>=.5)E.push({type:'steam',x:b.x,y:b.y});else if(was>=.5&&b.warm<.5)E.push({type:'steam-out',x:b.x,y:b.y});}
  const air=R.bowls.filter(b=>b.warm>=.5);if(air.length!==R.air.length)R.air=air.map(b=>[b.x-RAY.air,b.x+RAY.air,b.top,b.y]);
  // (an eye is lit by any ray that comes to it or goes over it)
  R.lit=eyes.map(([x,y])=>R.segs.some(s=>s.x===s.ex?Math.abs(s.x-x)<=RAY.eye&&y>=Math.min(s.y,s.ey)-RAY.eye&&y<=Math.max(s.y,s.ey)+RAY.eye:Math.abs(s.y-y)<=RAY.eye&&x>=Math.min(s.x,s.ex)-RAY.eye&&x<=Math.max(s.x,s.ex)+RAY.eye));
  return E;
}
/** It has come to the ground: from now on it stays. */
export function settleRays(R){if(R.done)return false;R.done=true;return true;}
/** What of a vine can be stood on: [x, w] or null. */
export function footing(v){const c=RAY.cell,a=Math.ceil(v.dead/c)*c,b=Math.floor(v.grow/c)*c;if(b-a<RAY.least)return null;return v.d==='R'?[v.x+a,b-a]:[v.x-b,b-a];}
export function mountRays(R,world){
  for(let i=R.vines.length-1;i>=0;i--){const v=R.vines[i],f=v.gone?null:footing(v);
    if(!f||v.f&&(v.f[0]!==f[0]||v.f[1]!==f[1])){if(v.solid){world.removeSolid(v.solid);v.solid=null;}}
    if(f&&!v.solid){v.solid=world.addSolid(f[0],v.y,f[1],RAY.h,{oneWay:true});v.f=f;}
    if(v.gone)R.vines.splice(i,1);}
}
export function unmountRays(R,world){for(const v of R.vines)if(v.solid){world.removeSolid(v.solid);v.solid=null;}}
/** Is this foot on leaves? (They are no place to be set back to.) */
export const onLeaves=(R,mid,feet)=>!!R&&R.vines.some(v=>v.solid&&v.y===feet&&mid>=v.f[0]-5&&mid<=v.f[0]+v.f[1]+5);
/** The blade: lays a mirror over, sends an eater on. @returns '', 'mirror', 'soft', 'eater' or 'shy' */
export function strike(R,meets,dir=1){
  for(const e of R.eaters)if(e.fly<=0&&meets([e.x,e.y])){              // it goes where the blow sends it: to the next perch on that side. Where there is none it only draws in its legs
    let to=-1;e.perches.forEach((p,i)=>{if((p[0]-e.x)*dir>0&&(to<0||Math.abs(p[0]-e.x)<Math.abs(e.perches[to][0]-e.x)))to=i;});
    if(to<0){e.shy=.4;return 'shy';}e.i=to;e.ox=e.x;e.oy=e.y;e.face=dir;e.fly=RAY.flight;return 'eater';}
  for(const m of R.mirrors)if(meets([m.x,m.y])){
    // (a stroke that follows at once finds the mirror still ringing: three quick cuts are one turn)
    const rang=m.age<RAY.rest;m.age=0;m.dir=dir;if(R.done||rang)return 'soft';m.s=1-m.s;return 'mirror';}
  return '';
}
