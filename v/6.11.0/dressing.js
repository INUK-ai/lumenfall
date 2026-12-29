// One great thing to a room that had none (v5.11, docs/decisions/0055). Four rooms were walked through and not remembered: arches,
// or trunks, and nothing one would name the place by. Each now has one ruin of its own size, standing on the plane of
// the ruins in front of the room's light (backlight.js), so that its outline is read before its detail. None of them points at a way
// or at an answer, and none can be stood on: they are dark, they are far, and they have no line of light on top.
import { RAMPS, IRON } from './ramps.js';
import { rng, stone, plain, surface, root, brushAt, crack } from './art.js';
import { shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, formFlat, formRound, formBevel, patternOf } from './grow.js';
import { ROOM_HEIGHT, FLOOR, geometry, WORLD, KEPT, FALLEN } from './world.js';
import { regionOf } from './regions.js';
import { onPlane } from './backlight.js';

const {STONE,MOSS,TIMBER,BRONZE,WATER,HAZE,VERDIGRIS}=RAMPS,FOOT=300,Z=.79;
const or=(...s)=>s.reduce((a,b)=>shapeOp(a,b,'or')),cut=(a,...b)=>b.reduce((q,s)=>shapeOp(q,s,'sub'),a),both=(a,b)=>shapeOp(a,b,'and');
const old=(seed,body=2)=>plain(VERDIGRIS,body,{wear:.4,vary:.6,seed,detail:.6});
/** An edge that broke: teeth along the line from (x0, y) to (x1, y), everything on the `s` side of them. */
function teeth(x0,x1,y,s,seed,amp=9){
  const r=rng(seed),pts=[x0-4,y+s*90];for(let x=x0-4;x<=x1+4;x+=5+r()*5)pts.push(x,y+s*(r()*amp));pts.push(x1+6,y,x1+6,y+s*90);return shapePoly(pts);
}
const bolts=(p,pts,z)=>{brushAt(p,z);for(const [x,y] of pts){p.rect(x,y,2,2,BRONZE[5]);p.rect(x,y+2,2,2,BRONZE[1]);}};

/** The hidden waterway: a siphon that lifted the water over the wall. The far leg has come off, and lies there. */
function siphon(p,x,seed){
  const y=112,R=80,W=38,tube=old(seed,2);
  const left=shapeRect(x-R,y,W,FOOT-y),right=cut(shapeRect(x+R-W,y,W,90),teeth(x+R-W,x+R,y+52,1,seed+3));
  const bow=both(cut(shapeEllipse(x,y,R,R*.82),shapeEllipse(x,y,R-W,R*.82-W)),shapeRect(x-R-2,y-R,R*2+4,R));
  surface(p,left,tube,Z,formRound({of:'cylinder',box:[x-R,y,W,FOOT-y],bands:5}));
  surface(p,right,tube,Z,formRound({of:'cylinder',box:[x+R-W,y,W,90],bands:5}));
  surface(p,bow,tube,Z,formBevel(bow,{width:13,profile:'round'}));
  brushAt(p,Z+.001);p.rect(x+R-W+3,y+40,W-6,10,HAZE[0]);                                        // the dark inside the torn end
  const ring=(cx,cy,a,n=W+10)=>{const c=Math.cos(a),s=Math.sin(a),h=n/2,s1=shapePoly([cx-c*h-s*4,cy-s*h+c*4,cx+c*h-s*4,cy+s*h+c*4,cx+c*h+s*4,cy+s*h-c*4,cx-c*h+s*4,cy-s*h-c*4]);
    surface(p,s1,old(seed+Math.round(cx),3),Z-.002,formBevel(s1,{width:2}));bolts(p,[-1,0,1].map(k=>[cx+c*h*.7*k-1,cy+s*h*.7*k-1]),Z-.003);};
  for(const [cx,cy] of [[x-R+W/2,y],[x-R+W/2,y+74],[x+R-W/2,y]])ring(cx,cy,0);
  for(const a of [-Math.PI*.72,-Math.PI*.5,-Math.PI*.28])ring(x+Math.cos(a)*(R-W/2),y+Math.sin(a)*(R*.82-W/2),a);
  const vx=x-R+W/2,vy=y+38,wheel=cut(shapeEllipse(vx,vy,15,15),shapeEllipse(vx,vy,11,11));           // the hand wheel, stuck half way
  surface(p,wheel,plain(BRONZE,3,{light:{gloss:.3}}),Z-.004,formFlat());brushAt(p,Z-.0038);p.rect(vx-12,vy-1,24,3,BRONZE[2]);p.rect(vx-1,vy-12,3,24,BRONZE[2]);p.rect(vx-3,vy-3,6,6,BRONZE[4]);
  const fx=x+R-30,fy=236,f=cut(shapePoly([fx,fy,fx+30,fy-24,fx+92,fy+38,fx+62,fy+70]),teeth(fx-10,fx+36,fy-4,-1,seed+8,8));   // the leg that fell
  surface(p,f,tube,Z-.001,formBevel(f,{width:12,profile:'round'}));ring(fx+60,fy+22,-.76,W+6);
  const r=rng(seed*3);brushAt(p,Z-.0045,24);for(const [d,n,w] of [[5,58,4],[13,18,2],[27,34,2]]){p.rect(x+R-W+d,y+56,w,n,WATER[4]);if(w>2)p.rect(x+R-W+d,y+56,2,n*.7,WATER[6]);for(const g of [8,18])p.rect(x+R-W+d,y+56+n+g,2,2,WATER[5]);}
  brushAt(p,Z-.0042);for(let k=0;k<7;k++){const q=x-R+3+r()*(W-8);p.rect(q,y+82+r()*30,2,14+r()*60,VERDIGRIS[r()<.5?4:1]);}           // where it has run down the outside for years
}

/** The deep channel: the tower the water was read on, cracked through, and the wheel that turned it, sunk to its hub. */
function gauge(p,x,seed){
  const tx=x+44,tw=44,top=44,tower=cut(shapeRect(tx,top,tw,FOOT-top),teeth(tx,tx+tw,top+20,-1,seed+1,18));
  surface(p,tower,{...stone(seed+2,4,.6),pattern:patternOf('courses',{cell:[13,8],jitter:.3,seed,relief:2}),vary:.8},Z+.002,formBevel(tower,{width:4}));
  for(const y of [104,176]){const b=shapeRect(tx-5,y,tw+10,9);surface(p,b,stone(seed+y,5,.6),Z+.001,formBevel(b,{width:2}));}
  surface(p,shapeRect(tx+14,72,16,FOOT-72),plain(HAZE,0),Z+.0008,formFlat());                          // the slot, its marks, and the float left hanging
  brushAt(p,Z+.0005);for(let y=78,k=0;y<250;y+=7,k++){const n=k%5?5:12;p.rect(tx+14,y,n,2,k%5?STONE[6]:BRONZE[5]);}
  p.rect(tx+25,74,2,86,BRONZE[1]);p.rect(tx+21,158,9,12,BRONZE[3]);p.rect(tx+21,158,9,2,BRONZE[6]);
  for(const [a,b] of [[6,116],[30,190]])crack(p,tx+a,b,26,seed+b,Z+.0004);
  const cy=250,R=78,met=old(seed+5,2),box=[x-R,cy-R,R*2,R*2];                                         // the wheel, leaning on it
  let rim=cut(shapeEllipse(x-22,cy,R,R),shapeEllipse(x-22,cy,R-15,R-15));
  for(let i=0;i<18;i++){if(i===14||i===11)continue;const a=i*Math.PI/9+.09,c=Math.cos(a),s=Math.sin(a),q=R+9,X=x-22;rim=or(rim,shapePoly([X+c*(R-3)-s*7,cy+s*(R-3)+c*7,X+c*q-s*5,cy+s*q+c*5,X+c*q+s*5,cy+s*q-c*5,X+c*(R-3)+s*7,cy+s*(R-3)-c*7]));}
  surface(p,rim,met,Z-.002,formBevel(rim,{width:4,profile:'round'}));
  for(let i=0;i<6;i++){if(i===4)continue;const a=i*Math.PI/3+.35,c=Math.cos(a),s=Math.sin(a),X=x-22,sp=shapePoly([X+c*10-s*7,cy+s*10+c*7,X+c*(R-13)-s*4,cy+s*(R-13)+c*4,X+c*(R-13)+s*4,cy+s*(R-13)-c*4,X+c*10+s*7,cy+s*10-c*7]);surface(p,sp,met,Z-.0015,formBevel(sp,{width:2}));}
  const hub=shapeEllipse(x-22,cy,19,19);surface(p,hub,plain(BRONZE,2,{light:{gloss:.3},wear:.3,seed}),Z-.003,formRound({of:'sphere',box:[x-41,cy-19,38,38]}));
  bolts(p,[0,1,2,3,4].map(k=>[x-23+Math.cos(k*1.257)*12,cy-1+Math.sin(k*1.257)*12]),Z-.004);
}

/** The old root cellar: the ribs of a glass dome, older than the garden over it. The roots have had it since. */
function dome(p,x,seed){
  const y=214,R=88,iron=old(seed,2),lost=shapePoly([x+18,y-R-20,x+70,y-R-10,x+58,y-34,x+30,y-52]);
  const hoop=(rx,ry,w)=>both(cut(shapeEllipse(x,y,rx,ry),shapeEllipse(x,y,Math.max(1,rx-w),ry-w)),shapeRect(x-R-2,y-R-4,R*2+4,R+4));
  for(const [rx,w,z] of [[30,4,.001],[62,5,.0005],[R,8,0]]){const s=cut(hoop(rx,R,w),lost);surface(p,s,iron,Z+z,formBevel(s,{width:2}));}
  for(const [q,w] of [[40,5],[68,4]]){const h=Math.sqrt(1-(q/R)**2)*R,b=cut(shapeRect(x-h,y-q,h*2,w),lost);surface(p,b,iron,Z-.0005,formBevel(b,{width:1}));}
  surface(p,shapeRect(x-R-8,y,R*2+16,9),old(seed+2,3),Z-.001,formBevel(shapeRect(x-R-8,y,R*2+16,9),{width:2}));
  bolts(p,[-80,-54,-28,0,28,54,80].map(q=>[x+q-1,y+3]),Z-.002);
  for(const q of [-R,-34,26,R-9]){const c=shapeRect(x+q,y+9,9,FOOT-y);surface(p,c,iron,Z-.0006,formRound({of:'cylinder',box:[x+q,y,9,90],bands:3}));}
  surface(p,shapeRect(x-3,y-R-20,6,18),plain(BRONZE,3),Z-.001,formFlat());surface(p,shapeEllipse(x,y-R-22,6,6),plain(BRONZE,3,{light:{gloss:.3}}),Z-.0015,formRound({of:'sphere',box:[x-6,y-R-28,12,12]}));
  for(const [a,b,w,h] of [[-60,-38,28,36],[-29,-68,27,26],[-58,-66,28,26]])surface(p,both(cut(shapeRect(x+a,y+b,w,h),shapePoly([x+a+w,y+b+h,x+a+w*.45,y+b+h,x+a+w,y+b+h*.4])),shapeEllipse(x,y,R-8,R-8)),plain(RAMPS.FROST,1),Z+.002,formFlat());             // three panes that stayed
  root(p,[[x+64,-14],[x+40,54],[x+52,112],[x+14,168],[x+24,FOOT]],[17,9],Z-.004,seed+1,TIMBER,3);
  root(p,[[x+50,100],[x+84,150],[x+76,206],[x+104,FOOT]],[10,6],Z-.0045,seed+2,TIMBER,3);
  root(p,[[x+24,150],[x-24,176],[x-58,226],[x-52,FOOT]],[8,5],Z-.0042,seed+3,TIMBER,4);
}

/** The deep seed burrow: the husk of the first seed, burst from within, turned to stone where it lay. */
function husk(p,x,seed){
  const shell=(s,cx,cy,rx,ry,z)=>{
    const o=shapeOp(shapeEllipse(cx,cy,rx,ry),shapePoly([cx+s*rx*.1,cy-ry-22,cx+s*rx*.75,cy-ry*.5,cx-s*rx*.2,cy-ry*.7]),'or');
    const m=cut(o,shapeEllipse(cx-s*rx*.62,cy+4,rx*.86,ry*.82));
    surface(p,m,{...plain(TIMBER,3,{vary:.5,seed,detail:.7}),pattern:patternOf('streaks',{cell:7,along:'v',amount:.6,seed})},z,formBevel(m,{width:11,profile:'round'}));
    const inner=cut(both(m,shapeEllipse(cx-s*rx*.5,cy+4,rx*.98,ry*.92)),shapeEllipse(cx-s*rx*.62,cy+4,rx*.86,ry*.82));surface(p,inner,plain(TIMBER,1),z-.0004,formFlat());
    brushAt(p,z-.0006);for(let k=0;k<9;k++){const t=-.8+k*.2,h=Math.sqrt(1-t*t),q=cx+s*rx*h*.96;for(const [d,c] of [[7,5],[14,2]])if(h>.4)p.rect(q-s*d-1,cy+t*ry,2,8,TIMBER[c]);}      // ribs along it
  };
  shell(-1,x-26,190,54,82,Z);shell(1,x+34,204,50,74,Z-.001);
  root(p,[[x+2,FOOT],[x-4,232],[x+10,190],[x-2,150],[x+16,118]],[11,3],Z+.001,seed+4,TIMBER,3);                      // what came out of it, and dried
  root(p,[[x+8,186],[x+30,164],[x+36,140]],[5,2],Z+.0012,seed+5,TIMBER,3);root(p,[[x-3,160],[x-22,142],[x-24,122]],[4,2],Z+.0012,seed+6,TIMBER,3);
  for(const [dx,w] of [[-92,13],[-70,8],[88,11],[104,7]]){const s=shapeEllipse(x+dx,262,w,w*.6);surface(p,s,stone(seed+dx,4,.5),Z-.002,formRound({of:'dome',box:[x+dx-w,262-w,w*2,w*2]}));}
}

/** Where they stand, in the room: each before a pool of its light. */
export const LANDMARKS={culvert:[siphon,1080,118],deepdrain:[gauge,960,124],cellar:[dome,420,96],seedroot:[husk,480,132]};
/** What stands on the wall in front of one leaves it free. */
export const clearOf=room=>{const l=!room.way&&LANDMARKS[room.theme],x=l&&onPlane(l[1],.72);return l?[x-l[2],x+l[2]]:undefined;};
export function landmark(p,room){const l=!room.way&&LANDMARKS[room.theme];if(l)l[0](p,Math.round(onPlane(l[1],.42)),room.seed+900);}

// ---- what carries the ledges -----------------------------------------------------------------------------------------------------
// A slab that hung in the air was the plainest sign that somebody had put it there for jumping. Each now stands on something or hangs from
// something, of the stuff its region is built of. It is drawn well behind the slab and darker, and has no line of light:
// nothing of it can be stood on.
const BACK=.474,DARK=.476;
/** Where a post under (x, y) comes to rest, and where a rod over it is made fast. */
const under=(G,x,y)=>Math.min(ROOM_HEIGHT,...G.filter(q=>q.kind!=='ledge'&&q.y>=y&&q.x<=x&&q.x+q.w>=x).map(q=>q.y));
const over=(G,x,y)=>Math.max(-6,...G.filter(q=>q.kind==='mass'&&q.y+q.h<=y&&q.x<=x&&q.x+q.w>=x).map(q=>q.y+q.h));
function post(p,x,y,to,w,ramp,body,seed){
  const s=shapeRect(x,y,w,to-y);surface(p,s,plain(ramp,body,{vary:.4,seed,wear:.2}),BACK,formRound({of:'cylinder',box:[x,y,w,to-y],bands:3}));
}
function rod(p,x,from,to,ramp,links){
  brushAt(p,BACK);
  if(links)for(let q=to-6,k=0;q>from-6;q-=6,k++){p.rect(x,q,2,6,ramp[k%2?3:2]);if(k%2)p.rect(x-1,q+2,4,2,ramp[3]);}
  else if(to>from){p.rect(x,from,2,to-from,ramp[3]);for(let q=to-14;q>from;q-=44)p.rect(x-1,q,4,5,ramp[4]);}
}
const strut=(p,x0,y0,x1,y1,w,ramp,body,seed)=>{const s=shapePoly([x0,y0,x0+w,y0,x1+w,y1,x1,y1]);surface(p,s,plain(ramp,body,{vary:.3,seed}),DARK,formBevel(s,{width:1}));};
/** A root holds it at either end: from the roof, from a wall over it, or from the next slab up. */
function hung(p,G,g,a,b,seed){
  for(const [x,d,w] of [[a,-9,7],[b,8,6]]){const top=Math.max(over(G,x,g.y),...G.filter(q=>q.kind==='ledge'&&q.y<g.y-8&&q.x<=x&&q.x+q.w>=x).map(q=>q.y+q.h)),h=g.y-top,k=Math.min(1,h/90);
    root(p,[[x+d*2*k,top-4],[x-d*.6*k,top+h*.4],[x+d*.5*k,top+h*.75],[x,g.y+4]],[w,w-2],BACK,seed+x,TIMBER,3);}
}
export function carry(p,room,g,seed){
  const G=geometry(room),reg=regionOf(room),mid=g.x+g.w/2,foot=g.y+g.h,mass=g.kind==='mass';
  const open=reg==='salt'||reg==='snow'||reg==='mint',box=mass&&open&&g.w>=80&&g.y>0&&foot<FLOOR&&!G.some(q=>q!==g&&q.x<g.x+g.w&&q.x+q.w>g.x&&Math.abs(q.y-foot)<2);      // (under an open sky a chamber stands on its lowest slab)
  if(mass&&!box){                                                            // a block with nothing over it or under it, and nothing beside it
    if(g.y<=0||foot>=FLOOR||G.some(q=>q!==g&&q.kind!=='ledge'&&q.x<g.x+g.w&&q.x+q.w>g.x&&(Math.abs(q.y-foot)<2||Math.abs(q.y+q.h-g.y)<2))||G.some(q=>q!==g&&q.kind==='mass'&&(q.x+q.w===g.x||g.x+g.w===q.x)&&q.y<foot&&q.y+q.h>g.y))return;
    if(G.some(q=>q!==g&&q.x===g.x&&q.w===g.w&&q.y>foot))return;            // (two of one wall: builtWall holds it)
  }else if(reg==='bell')return;                                        // (hung in its chains since v5.6)
  const a=g.x+(g.w>40?8:4),b=g.x+g.w-(g.w>40?8:4),la=under(G,a,foot),lb=under(G,b,foot),low=Math.max(la,lb)-foot<=96&&la<ROOM_HEIGHT&&lb<ROOM_HEIGHT;
  if(low){
    if(reg==='water'&&!room.works?.plates){for(const [x,to] of [[a-2,la],[b-3,lb]]){post(p,x,foot-2,to,5,VERDIGRIS,1,seed+x);surface(p,shapeRect(x-2,to-5,9,5),plain(VERDIGRIS,2),BACK-.001,formFlat());}if(la-foot>26)strut(p,a+2,foot+4,a+2+Math.min(26,la-foot-8),foot+2+Math.min(28,la-foot-8),3,VERDIGRIS,1,seed);return;}
    if(reg==='root'||reg==='road'){hung(p,G,g,a,b,seed);return;}
    if(reg==='glass'){for(const [x,to] of [[a-1,la],[b-2,lb]])post(p,x,foot-2,to,3,VERDIGRIS,1,seed+x);strut(p,a+2,foot,a+16,foot+16,2,VERDIGRIS,1,seed);strut(p,b-16,foot+16,b-2,foot,2,VERDIGRIS,1,seed);return;}
    if(reg==='court'||reg==='snow'){                                   // the stump of a column that bore something else once
      const w=12,x=Math.round(mid-w/2),to=under(G,mid,foot);surface(p,shapeRect(x,foot,w,to-foot),stone(seed,5,.7),DARK,formRound({of:'cylinder',box:[x,foot,w,to-foot],bands:4}));
      surface(p,shapeRect(x-6,foot-1,w+12,6),stone(seed+1,7,.6),BACK,formBevel(shapeRect(x-6,foot-1,w+12,6),{width:1}));surface(p,shapeRect(x-4,to-7,w+8,7),stone(seed+2,6,.6),BACK,formFlat());return;
    }
    if(reg==='tower'){for(const [x,to] of [[a-2,la],[b-3,lb]])post(p,x,foot-2,to,5,IRON,2,seed+x);if(Math.min(la,lb)-foot>24)strut(p,a+2,foot+4,b-6,Math.min(la,lb)-6,3,IRON,2,seed);return;}
    if(reg!=='water')for(const [x,to] of [[a-3,la],[b-3,lb]])post(p,x,foot-2,to,6,TIMBER,2,seed+x);                                            // book, salt, mint: a trestle
    if(reg!=='water'){if(Math.min(la,lb)-foot>24)strut(p,a+2,foot+4,b-6,Math.min(la,lb)-6,4,TIMBER,1,seed);return;}
  }
  if(mass&&(box||la<ROOM_HEIGHT&&lb<ROOM_HEIGHT)){                                 // a block high up: a scaffold down to the floor
    const T=reg==='water'||reg==='glass'?VERDIGRIS:reg==='tower'?IRON:TIMBER;for(const [x,to] of [[a-3,la],[b-4,lb]])post(p,x,foot-2,to,7,T,2,seed+x);
    if(b-a>96){for(let x=a+58;x<b-40;x+=64)post(p,x,foot-2,under(G,x,foot),5,T,1,seed+x);for(const [x,s] of [[a+4,1],[b-7,-1]])strut(p,x,foot+34,x+s*30,foot+2,4,T,2,seed);return;}
    const to=Math.min(la,lb),n=Math.max(1,Math.round((to-foot)/54)),h=(to-foot)/n;for(let k=0;k<n;k++){const y=foot+k*h;k%2?strut(p,a,y+2,b-5,y+h-2,4,T,1,seed+k):strut(p,b-5,y+2,a,y+h-2,4,T,1,seed+k);surface(p,shapeRect(a-2,y+h-3,b-a+4,4),plain(T,2),DARK-.001,formFlat());}return;
  }
  if(room.lighthouse||reg==='salt'||reg==='mint'){                          // under an open sky nothing can hang: one mast, and a brace to either end
    const at=[mid,g.x+g.w*.25,g.x+g.w*.75,g.x+8,g.x+g.w-8].find(x=>under(G,x,foot)<ROOM_HEIGHT);if(at===undefined)return;const to=under(G,at,foot),l=Math.min(34,at-g.x-6),q=Math.min(34,g.x+g.w-at-6);   // (over a hole the mast stands at its rim)
    post(p,at-3,foot-2,to,7,TIMBER,2,seed);if(l>8)strut(p,at-l,foot,at-2,foot+l*.7,4,TIMBER,2,seed);if(q>8)strut(p,at+q-4,foot,at-1,foot+q*.7,4,TIMBER,1,seed+1);return;
  }
  if(reg==='root'||reg==='road'){hung(p,G,g,a,b,seed);return;}
  const R=reg==='glass'||reg==='water'?VERDIGRIS:reg==='tower'?IRON:BRONZE;for(const x of [a-1,b-1])rod(p,x,over(G,x,g.y),g.y,R,reg!=='glass');
}

// ---- close by ----------------------------------------------------------------------------------------------------------------------
// Between the eye and the room, almost black: what the picture is seen past. It hangs from the roof or stands under the floor's edge, never where
// the keeper walks, and not over what is to be found up there: a ledge, a shard, a way.
export function closeBy(p,room){
  const reg=regionOf(room);if(room.lighthouse||room.theme==='stair'||reg==='salt'||reg==='snow'||reg==='mint')return;
  const G=geometry(room),busy=[];const take=(x,y,m=26)=>{if(y<150)busy.push([x-m,x+m]);};
  for(const g of G)if(g.y<142&&g.kind!=='ground'&&(g.kind==='ledge'||g.y>0))busy.push([g.x-14,g.x+g.w+14]);
  for(const d of room.doors)if(d.side==='up')busy.push([(d.at?.[0]??d.x)-20,(d.at?.[1]??d.x)+20]);
  for(const q of [...(room.gems||[]),...(room.lore?[room.lore].flat():[])]){const [x,y]=Array.isArray(q)?q:[q.x,q.y];if(x!==undefined)take(x,y,40);}
  for(const c of room.windchimes||[])take(c[0],0,58);for(const c of [...(room.columns||[]),...(room.winds||[])])busy.push([c[0]-20,c[1]+20]);for(const [id,at] of [...Object.values(KEPT),...Object.values(FALLEN)])if(WORLD[id]===room)take(at[0],at[1],46);for(const l of room.lamps||[])take(l[0],Math.min(l[1],149),16);if(room.beacon)take(room.beacon[0],0,70);if(room.theme==='atrium')busy.push([400,600]);for(const q of [room.upgrade,room.second,room.seal,room.pedestal&&{x:room.pedestal[0],y:0}])if(q)take(q.x,Math.min(q.y,149),60);
  for(const e of room.enemies||[])if(e.y<150)take(e.x,e.y,50);
  for(const k of ['vanes','buds','stones','wheels'])for(const q of room.works?.[k]||[])take(q[0],q[1]-20,34);
  const r=rng(room.seed*13+77);let last=-1;
  for(let x=70+r()*90;x<room.width-60;x+=230+r()*150){
    let at=null;for(const d of [0,40,-40,80,-80]){const c=x+d;if(!busy.some(([a,b])=>c+44>a&&c-44<b)){at=c;break;}}
    if(at===null)continue;bare=!!room.crown;
    let k=Math.floor(r()*3);if(k===last)k=(k+1)%3;last=k;if(bare&&k===2)k=0;   // (over the glass no leaves hang, only the iron)
    (NEAR[reg]||NEAR.court)[k](p,240+1.08*(at-240),room.seed+Math.round(x),r);bare=false;x=at;
  }
}
const dark=(p,s,z=.13,body=1,ramp=HAZE)=>surface(p,s,plain(ramp,body+3,{detail:.6,vary:.4}),z,formBevel(s,{width:3}));
const chain=(p,x,n,ramp=HAZE)=>{brushAt(p,.134);for(let q=-4,k=0;q<n;q+=8,k++)p.rect(x-(k%2?0:1),q,k%2?2:4,8,ramp[k%2?3:4]);};
const NEAR={
  water:[
    (p,x,s,r)=>{const h=88+r()*22;dark(p,shapeRect(x-10,-6,20,h+6));for(const q of [40,h-12])dark(p,shapeRect(x-15,q,30,9),.129,2);brushAt(p,.128);p.rect(x-6,h-2,2,16+r()*20,HAZE[3]);p.rect(x+4,h-2,2,8+r()*10,HAZE[3]);},
    (p,x,s,r)=>{const h=72+r()*16;dark(p,shapeRect(x-54,h-16,108,14));for(const q of [-44,-4,38])dark(p,shapeRect(x+q-5,h-21,10,24),.129,2);for(const q of [-34,28]){brushAt(p,.131);p.rect(x+q,-4,4,h-10,HAZE[1]);}dark(p,shapeRect(x+40,h-16,14,40),.13);},
    (p,x,s,r)=>{const h=66+r()*16;dark(p,shapeRect(x-8,-6,16,h));const e=cut(shapeEllipse(x+16,h-6,24,24),shapeEllipse(x+16,h-6,8,8));dark(p,both(e,shapeRect(x-10,h-8,26,28)));dark(p,shapeRect(x+14,h+2,20,16));dark(p,shapeRect(x+32,h-2,8,24),.129,2);for(const d of [-20,-30])chain(p,x+d,40+r()*50);},
  ],
  bell:[
    (p,x,s,r)=>{dark(p,shapeRect(x-60,18,120,15),.13,2,TIMBER);for(const d of [-44,34])dark(p,shapeRect(x+d,-6,13,48),.129,2,TIMBER);dark(p,shapePoly([x-31,33,x-22,33,x+4,66,x-5,66]),.1305,2,TIMBER);brushAt(p,.128);for(const d of [-46,32])p.rect(x+d,26,17,5,BRONZE[4]);},
    (p,x,s,r)=>{dark(p,shapePoly([x-72,-6,x-54,-6,x+44,96,x+26,96]),.13,2,TIMBER);dark(p,shapeRect(x+22,-6,17,120),.129,2,TIMBER);brushAt(p,.128);p.rect(x+20,86,21,6,BRONZE[2]);},
    (p,x,s,r)=>{for(const [d,n] of [[-26,74],[-4,52],[12,90]]){brushAt(p,.13);for(let q=-4,k=0;q<n;q+=6,k++)p.rect(x+d,q,4,6,TIMBER[k%2?5:4]);p.rect(x+d-2,n,8,4,TIMBER[6]);p.rect(x+d-1,n+4,2,10,TIMBER[4]);p.rect(x+d+3,n+4,2,7,TIMBER[4]);}},
  ],
  root:[
    (p,x,s,r)=>{root(p,[[x-76,-10],[x-34,44],[x-14,84],[x+6,126]],[20,3],.13,s,TIMBER,5);root(p,[[x-44,-10],[x-6,56],[x+30,80],[x+52,112]],[14,2],.129,s+1,TIMBER,5);},
    (p,x,s,r)=>{for(const [d,n,w] of [[-28,92,7],[-12,122,10],[5,98,8],[20,128,5]])root(p,[[x+d,-8],[x+d+6,n*.4],[x+d-6,n*.75],[x+d+2,n]],[w,2],.13-d*.00002,s+d,TIMBER,5);},
    (p,x,s,r)=>{root(p,[[x-78,-10],[x-52,30],[x-14,78],[x+30,66],[x+48,28],[x+74,-10]],[15,6],.131,s,TIMBER,5);root(p,[[x-22,76],[x-26,104],[x-16,130]],[6,2],.13,s+1,TIMBER,5);root(p,[[x+12,80],[x+20,100],[x+13,118]],[5,2],.13,s+2,TIMBER,5);},
  ],
  court:[
    (p,x,s,r)=>{root(p,[[x-80,-12],[x-40,48],[x+4,66],[x+46,96]],[16,3],.131,s,TIMBER,5);leaves(p,x-42,34,40,s);leaves(p,x+4,54,40,s+1);leaves(p,x+42,86,26,s+2);},
    (p,x,s,r)=>{for(const [d,y,w] of [[-40,18,44],[-4,30,56],[36,20,44],[8,48,32]])leaves(p,x+d,y,w,s+d);for(const d of [-24,14])vineDark(p,x+d,46,26+r()*30,s+d);},
    (p,x,s,r)=>{root(p,[[x+70,-12],[x+44,38],[x+10,52],[x-18,88]],[13,3],.131,s,TIMBER,5);leaves(p,x+40,34,34,s);for(const [d,n] of [[30,44],[8,34],[-12,20]])vineDark(p,x+d,54,n+r()*16,s+d);},
  ],
  book:[
    (p,x,s,r)=>{dark(p,shapeRect(x-56,-6,112,68),.13,1,TIMBER);brushAt(p,.128);for(let q=-46;q<44;q+=5+Math.floor(r()*4))if(r()<.75)p.rect(x+q,64,3+Math.floor(r()*3),10+r()*16,TIMBER[r()<.5?1:2]);p.rect(x-58,61,116,4,TIMBER[3]);dark(p,shapeRect(x-58,-6,9,110),.129,2,TIMBER);dark(p,shapeRect(x+49,-6,9,96),.129,2,TIMBER);},
    (p,x,s,r)=>{const h=78+r()*14;chain(p,x+1,h);dark(p,shapePoly([x-28,h+14,x-14,h+4,x+16,h+4,x+30,h+14,x+22,h+20,x-20,h+20]),.129,2,TIMBER);for(const d of [-22,0,23]){brushAt(p,.128);p.rect(x+d-1,h-6,4,12,TIMBER[3]);}},
    (p,x,s,r)=>{for(const o of [0,32])dark(p,shapePoly([x-60+o,-6,x-52+o,-6,x+14+o,122,x+6+o,122]),.13,2,TIMBER);for(let k=1;k<8;k++)dark(p,shapeRect(x-59+k*7.9,k*15.5-4,34,4),.1295,2,TIMBER);},
  ],
  glass:[
    (p,x,s,r)=>{const q=both(cut(shapeEllipse(x,112,78,78),shapeEllipse(x,112,71,71)),shapeRect(x-80,30,160,60));dark(p,q,.13,1,VERDIGRIS);dark(p,shapeRect(x-3,-8,6,44),.13,1,VERDIGRIS);leaves(p,x-58,64,30,s);vineDark(p,x-52,72,40,s);},
    (p,x,s,r)=>{dark(p,shapeRect(x-5,-6,9,48),.13,1,VERDIGRIS);for(const s1 of [1,-1])dark(p,shapePoly([x+s1*2,44,x+s1*8,44,x+s1*46,-6,x+s1*38,-6]),.1305,1,VERDIGRIS);leaves(p,x-30,6,34,s);leaves(p,x+28,4,30,s+1);vineDark(p,x+30,12,40,s);vineDark(p,x-22,14,26,s+2);},
    (p,x,s,r)=>{for(const [d,y,w] of [[-30,18,44],[6,28,54],[40,16,38]])leaves(p,x+d,y,w,s+d);for(const d of [-26,2,30])vineDark(p,x+d,32,26+r()*46,s+d);},
  ],
};
// (v6.9) the lighthouse: what drove its lamp, close to the eye
NEAR.tower=[
  (p,x,s,r)=>{const R=40;let g=cut(shapeEllipse(x,8,R,R),shapeEllipse(x,8,R*.68,R*.68));for(let k=0;k<12;k++){const a=k/12*Math.PI*2+.1,q=(l,d)=>[x+Math.cos(a+d)*l,8+Math.sin(a+d)*l];g=or(g,shapePoly([...q(R-2,-.12),...q(R+8,-.09),...q(R+8,.09),...q(R-2,.12)]));}for(let k=0;k<3;k++){const a=k/3*Math.PI+.4;g=or(g,shapePoly([x+Math.cos(a+1.57)*4+Math.cos(a)*R*.8,8+Math.sin(a+1.57)*4+Math.sin(a)*R*.8,x-Math.cos(a+1.57)*4+Math.cos(a)*R*.8,8-Math.sin(a+1.57)*4+Math.sin(a)*R*.8,x-Math.cos(a+1.57)*4-Math.cos(a)*R*.8,8-Math.sin(a+1.57)*4-Math.sin(a)*R*.8,x+Math.cos(a+1.57)*4-Math.cos(a)*R*.8,8+Math.sin(a+1.57)*4-Math.sin(a)*R*.8]));}dark(p,g,.13,-2,IRON);},
  (p,x,s,r)=>{for(const [d,n] of [[-22,60+r()*30],[2,92+r()*24],[24,40+r()*30]]){chain(p,x+d,n);dark(p,shapePoly([x+d-5,n,x+d+6,n,x+d+8,n+18,x+d-7,n+18]),.129,-2,IRON);}},
  (p,x,s,r)=>{dark(p,shapeRect(x-62,20,124,11),.13,-2,IRON);for(const d of [-46,38])dark(p,shapeRect(x+d,-6,8,48),.129,-1,IRON);for(let q=-54;q<56;q+=14){brushAt(p,.128);p.rect(x+q,24,3,3,IRON[4]);}chain(p,x-2,70+r()*20);},
];
NEAR.road=NEAR.root;
/** A heap of dark leaves, their tips two px and more: the outline is what counts. */
let bare=false;
function leaves(p,x,y,w,seed){
  if(bare)return;
  const r=rng(seed*7+3);let s=shapeEllipse(x,y,w*.5,w*.3);for(let k=0;k<4;k++){const a=k/3*2-1;s=or(s,shapeEllipse(x+a*w*.42,y+3+r()*5,w*.24,w*.2));}
  surface(p,shapeEdge(s,{kind:'chip',amp:3,cell:6,seed,share:.8}),plain(MOSS,3,{vary:.6,seed,detail:.7}),.1285,formRound({of:'dome',box:[x-w*.7,y-w*.4,w*1.4,w]}));
  brushAt(p,.128);for(let k=0;k<w/6;k++){const a=r()*2-1,q=Math.sqrt(1-a*a*.9);p.rect(x+a*w*.46,y-w*.27*q+r()*5,4+2*Math.floor(r()*2),2,MOSS[r()<.5?7:6]);}
}
function vineDark(p,x,y,n,seed){if(bare)return;const r=rng(seed*3+1);brushAt(p,.13);for(let j=0,X=Math.round(x);j<n;j+=2){if(r()<.2)X+=r()<.5?-2:2;p.rect(X,y+j,2,2,MOSS[2]);if(j%6===2)p.rect(X+(j%12===2?2:-4),y+j,4,3,MOSS[j%4?4:3]);}}

// ---- what the floor is cut through ------------------------------------------------------------------------------------------------------
// One course after another, from wall to wall, was all that lay under the feet. Now there is something in it here and there: closed, every one, by
// what fills it, for a dark opening under a floor is taken for a way (v3.6).
export function undercroft(p,room,g,seed){
  if(g.kind!=='ground'||g.w<120)return;
  const reg=regionOf(room),r=rng(seed*23+5),y=g.y;
  for(let x=g.x+40+r()*70;x<g.x+g.w-70;x+=240+r()*170){
    const w=30+2*Math.floor(r()*11),cx=x+w/2;
    if(reg==='root'||reg==='road'){                                    // the ribs of something that lay down here before the garden did
      brushAt(p,.4132);for(let k=0;k<5;k++){const h=16-Math.abs(k-2)*3,q=Math.round(x+k*8);for(let j=0;j<h;j+=2)p.rect(q+Math.round(Math.sin(j/h*2.6)*4),y+24+j,2,2,STONE[j<h*.5?9:6]);}p.rect(x-6,y+22,48,2,STONE[8]);p.rect(x-6,y+24,48,2,STONE[4]);continue;
    }
    if(reg==='salt'||reg==='mint'||reg==='snow'||r()<.45){for(let k=0;k<3;k++){const q=x+k*w*.4,s=shapeEllipse(q,y+30+k%2*6,9+r()*7,6);surface(p,s,{...stone(seed+k,6,.7),occ:255},.4148,formRound({of:'dome',box:[q-16,y+22,32,18]}));}continue;}
    const z=reg==='court'?.4132:.4147,top=y+20,R=w/2,arch=or(both(shapeEllipse(cx,top+R*.8,R,R*.8),shapeRect(x,top,w,R*.8)),shapeRect(x,top+R*.8,w,60)),ring=cut(or(both(shapeEllipse(cx,top+R*.8,R+5,R*.8+5),shapeRect(x-6,top-6,w+12,R*.8+6)),shapeRect(x-5,top+R*.8,w+10,60)),arch);
    surface(p,arch,{...stone(seed+x,reg==='court'?4:3,.7),pattern:patternOf('courses',{cell:[9,5],jitter:.2,seed:seed+x,relief:1}),occ:255},z,formFlat());
    surface(p,ring,{...stone(seed+x+1,reg==='bell'?6:7,.7),occ:255},z-.0002,formBevel(ring,{width:2}));
    brushAt(p,z-.0003);p.rect(cx-3,top-6,6,8,STONE[9]);p.rect(cx-3,top-6,6,2,STONE[10]);
    if(reg==='glass'||reg==='water')for(let q=x+5;q<x+w-3;q+=7){brushAt(p,z-.0004);p.rect(q,top+4,2,50,VERDIGRIS[2]);}
  }
}
/** The same way of going along as `each`, but no two gaps alike (v5.11): fn(x, i, gap to the next). */
export function loose(from,to,step,seed,fn,free=.27){const r=rng(seed*31+17);for(let x=from,i=0;x<to;i++){const gap=2*Math.round(step*(1-free+r()*free*2)/2);fn(x,i,gap);x+=gap;}}
