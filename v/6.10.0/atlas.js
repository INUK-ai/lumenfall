/**
 * The keeper's own map (v4.5, docs/decisions/0035). It is drawn from the rooms themselves, one map px to twelve of the
 * world's, and only as far as the keeper has walked: floors, ledges, rock, holes and the passages between. It never says
 * what lies in a room or where to go next. What is worth coming back for, the keeper marks: four signs, set by hand.
 * Pure: no page, no clock. `drawAtlas` paints through a `rect(x,y,w,h,colour,alpha)` it is given.
 */
import { WASH, toneAt, greatAt } from './chart-art.js';
import { regionOf } from './regions.js';
import { WORLD, FLOOR, ROOM_HEIGHT, geometry, slabsOf, lidOf, awake, FALLEN } from './world.js';

export const MAP={w:896,h:250,scale:12,column:80,near:170};
export const PIN_KINDS=['thorn','star','arrow','ring'],PIN_MAX=32;
/** Danger, come back, out of reach, shut: the garden's own signs in the garden's own colours (the art bot). */
export const PIN_ART={
  thorn:{color:0xc85a44,rows:['...##...','...##...','.#.##.#.','.######.','..####..','.######.','##.##.##','#..##..#']},
  star:{color:0xe8c788,rows:['...##...','...##...','..####..','########','########','..####..','...##...','...##...']},
  arrow:{color:0xa5d7bd,rows:['...##...','..####..','.######.','##.##.##','...##...','...##...','...##...','...##...']},
  ring:{color:0x6ea692,rows:['..####..','.##..##.','##....##','##....##','########','###..###','###..###','########']},
};
/** The same four on the sheet itself, small enough to leave the room round them to be seen (Gemini). */
export const PIN_SMALL={thorn:['..##..','#.##.#','.####.','######','.####.','#....#'],star:['..##..','..##..','######','######','..##..','..##..'],arrow:['..##..','.####.','######','..##..','..##..','..##..'],ring:['.####.','.#..#.','######','##..##','##..##','######']};
export const INK={paper:0x181c1a,room:0x23302d,awake:0x3a3b2b,edge:0x466256,floor:0x8eaa8a,ledge:0x6f8d78,way:0x35473f,water:0x47847c,lit:0xffd27a,keeper:0xf1ead0};
// Where each room lies, in px of the world: a hole of one stands as near over the shaft of the next as the rows allow.
const ROW=34*12;
// (v5.0) One sheet for the whole journey: the gardens beyond lie where one walks to them, the way home runs under it all.
const PLACES={archive:[0,1],garden:[800,1],atrium:[1760,1],aqueduct:[2720,1],belfry:[3840,1],canopy:[1900,0],
  cellar:[-120,2],depths:[828,2],culvert:[2130,2],bellroot:[3930,2],seedroot:[-120,3],echoheart:[900,3],deepdrain:[2080,3],bellpit:[3830,3],
  outerglass:[1500,-2],riser:[2690,-2],crosspipe:[3880,-2],
  seedloft:[330,-1],glassroof:[1230,-1],mistspan:[2290,-1],windnest:[4120,-1],
  silverhall:[973,0],dawnwell:[-197,0],shadecourt:[-1349,0],stiltway:[-2661,0],coldnest:[-3469,0],leanstair:[-4237,-1],hollowlamp:[-4201,-2],
  salt:[-1920,1],mint:[4800,1],snow:[354,-2],windway:[-2140,4],frostway:[-760,4],mistway:[620,4]};
export const placesOf=()=>PLACES;
let layout=null;
/** Every room on the map: {id: {x, y, w, h}} in map px, the whole of it in the middle of the sheet. */
export function layoutOf(){
  if(layout)return layout;
  const G=WORLD,S=MAP.scale,h=Math.round(ROOM_HEIGHT/S);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const [id,[x,row]] of Object.entries(PLACES)){x0=Math.min(x0,x);x1=Math.max(x1,x+G[id].width);y0=Math.min(y0,row*ROW);y1=Math.max(y1,row*ROW+ROOM_HEIGHT);}
  const ox=Math.round((MAP.w-(x1-x0)/S)/2),oy=Math.round((MAP.h-(y1-y0)/S)/2)+2,out={};
  for(const [id,[x,row]] of Object.entries(PLACES))out[id]={x:ox+Math.round((x-x0)/S),y:oy+Math.round((row*ROW-y0)/S),w:Math.round(G[id].width/S),h};
  return layout=out;
}
export const columnsOf=room=>Math.ceil(room.width/MAP.column);
export const fullMask=room=>2**columnsOf(room)-1;

// ---- what the keeper has walked, and marked -------------------------------------------------------------------
export const emptyChart=()=>({v:1,laid:2,seen:{},pins:[],read:[]});
/** A chart read back: only rooms this journey has been in, columns that exist, marks that lie in them. A room that was
 *  visited before there were charts is known whole. `old`: a chart of the far road of before v4.9. */
export function sanitizeChart(raw,visited,old=false){
  const G=WORLD,src=raw&&typeof raw==='object'?raw:{},seen={},pins=[];
  // (v4.9) the salt court was turned about: what was walked and marked in it before turns with it (Gemini)
  const turn=old&&src.v===1&&src.laid!==2,about=m=>{let q=0;const n=columnsOf(G.salt);for(let i=0;i<n;i++)if(m>>i&1)q|=1<<n-1-i;return q;};
  for(const id of visited){
    if(!Object.hasOwn(G,id))continue;
    const m=src.seen&&typeof src.seen==='object'&&Object.hasOwn(src.seen,id)?src.seen[id]:null,full=fullMask(G[id]);
    seen[id]=Number.isInteger(m)&&m>=0&&m<=full?(turn&&id==='salt'?about(m):m):src.v===1&&m===null?0:full;
  }
  for(const p of Array.isArray(src.pins)?src.pins:[]){
    if(pins.length>=PIN_MAX||!p||typeof p!=='object'||!Object.hasOwn(seen,p.r)||!PIN_KINDS.includes(p.k)||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
    pins.push({r:p.r,k:p.k,x:Math.max(0,Math.min(G[p.r].width,Math.round(turn&&p.r==='salt'?G.salt.width-p.x:p.x))),y:Math.max(0,Math.min(ROOM_HEIGHT,Math.round(p.y)))});
  }
  // the stones this keeper has read: 'room', or 'room+' once the same stone has something new to say
  const read=[...new Set(Array.isArray(src.read)?src.read.filter(v=>typeof v==='string'&&Object.hasOwn(seen,v.replace(/:\d+\+?$/,''))&&/^[a-z]+:\d+\+?$/.test(v)):[])];
  return {v:1,laid:2,seen,pins,read};
}
/** (v5.0) The maps of the three journeys of before as one: what was walked in any of them, every mark (the furthest
 *  journey's first, where there are too many) and every stone read. `old`: {day, night, far}, each {raw, visited} or null.
 *  A night's word on a stone is number 9 of its room, the morning's in the atrium 8 (main.js stones()). */
export function joinCharts(old,visited){
  const out=emptyChart(),read=new Set();
  for(const hour of ['far','night','day']){
    const v=old[hour];if(!v)continue;const c=sanitizeChart(v.raw||{},(Array.isArray(v.visited)?v.visited:[]).filter(id=>visited.includes(id)),hour==='far');
    for(const [id,m] of Object.entries(c.seen))out.seen[id]=(out.seen[id]||0)|m;
    out.pins.push(...c.pins.slice(0,PIN_MAX-out.pins.length));
    for(const r of c.read)read.add(hour==='night'?r.replace(/:\d+/,':9'):hour==='far'&&r.startsWith('atrium:')?'atrium:8':r);
  }
  out.read=[...read];return sanitizeChart(out,visited);
}
/** The keeper stands at x of a room: the columns about him are known from now on. True when one is new. */
export function walk(chart,id,x){
  const room=WORLD[id];if(!room)return false;
  let m=chart.seen[id]||0;const was=m,C=MAP.column;
  for(let i=0,n=columnsOf(room);i<n;i++)if(Math.abs(Math.min(room.width,(i+.5)*C)-x)<=MAP.near)m|=1<<i;
  chart.seen[id]=m;return m!==was;
}
const knows=(chart,id,room,x)=>!!((chart.seen[id]||0)>>Math.max(0,Math.min(columnsOf(room)-1,Math.floor(x/MAP.column)))&1);
/** The mark under a point of the map, or -1. */
export function pinAt(chart,x,y,reach=6){
  const L=layoutOf();let best=-1,d=reach+.01;
  chart.pins.forEach((p,i)=>{const b=L[p.r];if(!b)return;const q=Math.max(Math.abs(b.x+p.x/MAP.scale-x),Math.abs(b.y+p.y/MAP.scale-y));if(q<d){d=q;best=i;}});
  return best;
}
/** The known room nearest a point of the map, within a few px of it. */
export function roomAt(chart,x,y,reach=5){
  const L=layoutOf();let best=null,d=reach+.01;
  for(const id of Object.keys(chart.seen)){const b=L[id];if(!b||!chart.seen[id])continue;const q=Math.max(b.x-x,x-(b.x+b.w),b.y-y,y-(b.y+b.h),0);if(q<d){d=q;best=id;}}
  return best;
}
/** A press on the map: a mark under it goes; where there is none, one of kind `k` is set. 'set', 'gone', 'full' or ''. */
export function press(chart,x,y,k,reach){
  const i=pinAt(chart,x,y,reach);if(i>=0){chart.pins.splice(i,1);return 'gone';}
  const r=roomAt(chart,x,y);if(!r)return '';
  if(chart.pins.length>=PIN_MAX)return 'full';
  const b=layoutOf()[r],room=WORLD[r],S=MAP.scale;
  chart.pins.push({r,k,x:Math.max(0,Math.min(room.width,Math.round((x-b.x)*S))),y:Math.max(0,Math.min(ROOM_HEIGHT,Math.round((y-b.y)*S)))});return 'set';
}

// ---- the sheet ------------------------------------------------------------------------------------------------
/** The passages: each pair of rooms once, with the two mouths. A mouth is [x, y] on the map and the way it leads out. */
function waysOf(){
  const L=layoutOf(),G=WORLD,S=MAP.scale,out=[],done=new Set(),fy=Math.round(FLOOR/S)-2;
  const mouth=(id,d)=>{const b=L[id];return d.side==='left'?{x:b.x,y:b.y+fy,dx:-1,dy:0,wx:0}:d.side==='right'?{x:b.x+b.w,y:b.y+fy,dx:1,dy:0,wx:G[id].width-1}:
    {x:b.x+Math.round(d.x/S),y:d.side==='down'?b.y+b.h:b.y,dx:0,dy:d.side==='down'?1:-1,wx:d.x};};
  for(const id of Object.keys(L))for(const d of G[id].doors){
    if(!L[d.to]||done.has(d.to+'>'+id))continue;done.add(id+'>'+d.to);
    const back=G[d.to].doors.find(e=>e.to===id);
    const from=mouth(id,d),to=back?mouth(d.to,back):L[d.to].y===L[id].y?{x:L[d.to].x,y:L[d.to].y+fy,dx:-1,dy:0,wx:0}:{x:L[d.to].x+L[d.to].w-8,y:L[d.to].y+L[d.to].h,dx:0,dy:1,wx:G[d.to].width-90};   // (a way that cannot be walked back has no mouth of its own there)
    out.push({a:id,b:d.to,from,to,shut:d.shortcut||null,arrive:!!d.arrive||!!back?.arrive,dawn:!!d.dawn||!!back?.dawn,day:!!d.day||!!back?.day,work:d.work||back?.work||null,back:!!back,crack:d.crack!==undefined?`${id}:${d.crack}`:back?.crack!==undefined?`${d.to}:${back.crack}`:null});
  }
  return out;
}
/** The px of a passage, from its first mouth to its second: out of each mouth, then along and up or down. */
export function wayPath(w){
  const pts=[[w.from.x,w.from.y]],out=5,A=[w.from.x+w.from.dx*out,w.from.y+w.from.dy*(w.from.dy?4:0)],B=[w.to.x+w.to.dx*out,w.to.y+w.to.dy*(w.to.dy?4:0)];
  if(w.from.dx&&w.to.dx&&w.from.y===w.to.y&&w.from.dx!==w.to.dx){pts.push([w.to.x,w.to.y]);return pts;}
  pts.push(A);
  if(w.from.dx&&w.from.dx===w.to.dx&&w.from.y===w.to.y){const y=w.from.y+9;pts.push([A[0],y],[B[0],y],B,[w.to.x,w.to.y]);return pts;}   // (both mouths open the same way: round and under)
  if(w.from.dy||w.to.dy){const y=w.from.dy?A[1]:B[1];pts.push([A[0],y],[B[0],y]);}else pts.push([A[0],B[1]]);
  pts.push(B,[w.to.x,w.to.y]);return pts;
}
/** The roof is drawn by hand: it steps down 1 to 3 px at the corners and in long uneven runs, never over a shaft. */
export function roofOf(room,b){
  const up=[...room.doors.filter(d=>d.side==='up').map(d=>d.at),...room.roof?[room.roof]:[]].map(a=>[Math.floor(a[0]/MAP.scale)-1,Math.ceil(a[1]/MAP.scale)+1]),out=[];let h=0,run=0,n=room.seed>>>0;
  const next=()=>(n=(Math.imul(n^n>>>15,2246822519)+0x9e3779b9)>>>0)/2**32;
  for(let x=0;x<b.w;x++){
    if(run--<=0){run=3+Math.floor(next()*9);h=Math.floor(next()*3);}
    const c=Math.min(x,b.w-1-x);out.push(up.some(([a,z])=>x>=a&&x<=z)?0:Math.max(h,c<1?4:c<3?3:c<6?2:0));
  }
  return out;
}
const hash=(x,y)=>((x*73856093^y*19349663)>>>0)%7;
/**
 * The whole map, or one half of it: 'ground' is what does not change while the map is open (it is dear to draw), 'marks' is
 * what does. `at` is the keeper {id, x, y} or null, `lit(id, i)` says of a night's lantern whether this keeper woke it,
 * `held` the tick of a slow blink for the keeper's mark.
 */
export function drawAtlas(rect,{chart,save,at=null,blink=0,cursor=null,part=null}){
  if(part!=='marks')drawGround(rect,chart,save);
  if(part!=='ground')drawMarks(rect,layoutOf(),chart,at,blink,cursor);
}
/** A room that is awake again in the night: its wash with the lantern's warmth in it. */
const warmed=c=>[16,8,0].reduce((v,s)=>v|Math.round((c>>s&255)*.62+(INK.awake>>s&255)*.62)<<s,0);
/** The passages as far as they are known, px by px: [x, y, how plain it is]. Whole when both ends are known, else fading out from the end that is. */
function waysKnown(chart,save){
  const G=WORLD,out=[];
  for(const w of waysOf()){
    // under a floor that is whole, or a pane that is shut, no way is known yet (Gemini)
    if(w.crack&&!(save.broken||[]).includes(w.crack))continue;
    if(w.work&&!(save.works||[]).includes(w.work))continue;
    if(w.from.dy>0&&lidOf(G[w.a],save)||w.to.dy>0&&lidOf(G[w.b],save))continue;
    const ka=chart.seen[w.a]&&knows(chart,w.a,G[w.a],w.from.wx),kb=w.back&&chart.seen[w.b]&&knows(chart,w.b,G[w.b],w.to.wx);
    if(!ka&&!kb)continue;
    const shut=w.shut&&!save.seals.includes(w.shut)||w.dawn&&save.mode!=='far'||w.day&&save.mode==='night',both=!shut&&!!chart.seen[w.a]&&!!chart.seen[w.b],P=wayPath(w),line=[];
    for(let i=1;i<P.length;i++){let [x,y]=P[i-1];const [xx,yy]=P[i],sx=Math.sign(xx-x),sy=Math.sign(yy-y);while(x!==xx||y!==yy){line.push([x,y]);if(x!==xx)x+=sx;else y+=sy;}}
    line.push(P[P.length-1]);
    const N=line.length;if(!both&&N<5)continue;                         // (two rooms side by side: no stub between them)
    for(let i=0;i<N;i+=2){
      const k=both?0:shut&&ka&&kb?Math.min(i,N-1-i)+4:ka?i:N-1-i;                 // (a sluice that is shut: the way breaks off between the two. The design bot)
      if(!both&&k>13)continue;
      if(!both&&k>4&&(k>>1)%2)continue;
      const [x,y]=line[i];out.push([x,y,both?1:Math.max(.25,1-k/15)]);
    }
  }
  return out;
}
/** Where the name of a room can stand over it, nearest to `mid`: beside the passages that are drawn there, not on them. [its middle, its foot] */
export function nameAt(chart,save,id,mid,half){
  const b=layoutOf()[id],busy=waysKnown(chart,save).filter(([,y])=>y>b.y-9&&y<b.y+1).map(([x])=>x);
  const over=m=>busy.filter(x=>Math.abs(x-m)<half+2).length;let best=mid,least=over(mid);
  for(let d=1;least&&d<b.w;d++)for(const m of [mid-d,mid+d]){if(m<b.x+Math.min(half,b.w/2)-4||m>b.x+b.w-Math.min(half,b.w/2)+4)continue;const n=over(m);if(n<least){least=n;best=m;}}
  return least?[mid,b.y+11]:[best,b.y];                                              // (a roof that is all passage: it is written under it, in the room itself)
}
/** Names that would run into each other give way: [{x, y, half, lo, hi}], the first of the list keeps its place. Each stays over its own
 *  room (lo to hi) or is left out: {x} becomes null. `tall`: the height of a line. */
export function spread(list,tall){
  const set=[];
  for(const n of list){
    const hits=x=>set.find(q=>Math.abs(q.y-n.y)<tall&&Math.abs(q.x-x)<q.half+n.half+3),free=x=>x>=n.lo&&x<=n.hi&&!hits(x);
    if(hits(n.x)){let to=null;for(let d=1;to===null&&d<=n.hi-n.lo;d++)for(const x of [n.x-d,n.x+d])if(free(x)){to=x;break;}n.x=to;}
    if(n.x!==null)set.push(n);
  }
  return list;
}
function drawGround(rect,chart,save){
  const L=layoutOf(),G=WORLD,S=MAP.scale;
  for(const [x,y,a] of waysKnown(chart,save))rect(x-1,y-1,3,3,INK.way,a);          // the passages first, under the rooms
  for(const [id,b] of Object.entries(L)){
    const mask=chart.seen[id];if(!mask)continue;
    const room=G[id],geo=geometry(room),lit=save.mode!=='day'&&awake(save,id),region=regionOf(room),wash=lit?WASH[region].map(warmed):WASH[region],C=MAP.column/S,slabs=slabsOf(id,save),roof=roofOf(room,b);
    const solid=(wx,wy)=>geo.some(p=>!p.oneWay&&wx>=p.x&&wx<p.x+p.w&&wy>=p.y&&wy<p.y+p.h)||slabs.some(c=>wx>=c[0]&&wx<c[0]+c[2]&&wy>=c[1]&&(c[1]>=FLOOR||wy<c[1]+c[3]));
    const known=mx=>{if(mx<0||mx>=b.w)return false;const c=Math.min(columnsOf(room)-1,Math.floor(mx/C));return !!(mask>>c&1);};
    // the edge of what is known frays: it is not a wall
    const inside=(mx,my)=>{
      if(!known(mx))return false;
      const l=!known(mx-1)&&mx>0||!known(mx-2)&&mx>1,r=!known(mx+1)&&mx<b.w-1||!known(mx+2)&&mx<b.w-2;
      return !(l||r)||hash(mx+b.x,my+b.y)<3;
    };
    const open=(mx,my)=>mx>=0&&mx<b.w&&my>=roof[mx]&&my<b.h&&!solid(mx*S+S/2,my*S+S/2);
    // (v5.15) the wash of its region, with the way it is built; the ground under it hatched, as one hatches what is solid
    const F=Math.round(FLOOR/S),great=greatAt(id,room),mid=great===null?null:Math.round(great/S);
    for(let my=0;my<b.h;my++){let from=0,was=-1;for(let mx=0;mx<=b.w;mx++){
      const c=mx>=b.w||!inside(mx,my)?-1:open(mx,my)?wash[toneAt(id,region,mx,my,F,room.seed,mid)]:my>roof[mx]?(mx+my)%4?wash[0]:wash[1]:-1;
      if(c===was)continue;if(was>=0)rect(b.x+from,b.y+my,mx-from,1,was,1);from=mx;was=c;}}
    const holeUp=mx=>room.roof&&mx*S+S/2>=room.roof[0]&&mx*S+S/2<=room.roof[1]||room.doors.some(d=>d.side==='up'&&mx*S+S/2>=d.at[0]&&mx*S+S/2<=d.at[1]);
    for(let mx=0;mx<b.w;mx++){
      if(!known(mx))continue;
      if(!holeUp(mx)){const t=roof[mx],n=Math.max(t,Math.min(b.h,roof[mx-1]??t),Math.min(b.h,roof[mx+1]??t));rect(b.x+mx,b.y+t,1,n-t+1,INK.edge,.9);}
      for(let my=roof[mx]+1;my<b.h;my++){
        if(open(mx,my))continue;
        const top=my>0&&open(mx,my-1),side=open(mx-1,my)||open(mx+1,my),under=my+1<b.h&&open(mx,my+1);
        if(top)rect(b.x+mx,b.y+my,1,2,INK.floor,1);else if((side||under)&&!open(mx,my-2))rect(b.x+mx,b.y+my,1,1,INK.edge,1);
      }
    }
    const wall=(mx,side)=>{if(!known(mx))return;const door=room.doors.some(d=>d.side===side&&(!d.dawn||save.mode==='far')),h=Math.round(FLOOR/S),t=roof[mx];rect(b.x+mx,b.y+t,1,(door?h-5:h)-t,INK.edge,.9);};
    wall(0,'left');wall(b.w-1,'right');
    for(const p of geo){
      if(!p.oneWay)continue;
      for(let mx=Math.round(p.x/S);mx<Math.round((p.x+p.w)/S);mx++)if(known(mx))rect(b.x+mx,b.y+Math.round(p.y/S),1,1,INK.ledge,1);
    }
    // a floor that rings hollow is a floor with a crack in it, no more; whether it leads anywhere is for the keeper to find
    for(const c of slabs)for(let mx=Math.round(c[0]/S);mx<Math.round((c[0]+c[2])/S);mx++)if(known(mx))rect(b.x+mx,b.y+Math.round(c[1]/S),1,2,mx===Math.round((c[0]+c[2]/2)/S)?INK.edge:INK.floor,1);
    const lid=lidOf(room,save);
    if(lid)for(let mx=Math.round(lid[0]/S);mx<Math.round((lid[0]+lid[2])/S);mx++)if(known(mx))rect(b.x+mx,b.y+Math.floor(lid[1]/S),1,1,mx%2?INK.ledge:INK.edge,1);
    // what the keeper did stays on the sheet: the water that was sent on, the lanterns that burn, the lighthouse
    const A=room.works?.water;
    if(A&&A.needs&&(save.works||[]).includes(A.needs))for(let mx=Math.round(A.x0/S);mx<Math.round(A.x1/S);mx++)if(known(mx)&&open(mx,Math.round(A.low/S)))rect(b.x+mx,b.y+Math.round(A.low/S),1,2,INK.water,1);
    for(const l of save.lamps||[]){const [r,i]=l.split(':');if(r!==id||!room.lamps?.[i])continue;const [x,y]=room.lamps[i];if(known(Math.round(x/S)))rect(b.x+Math.round(x/S)-1,b.y+Math.round(y/S)-1,2,2,INK.lit,1);}
    // where the day's shards were found: at night each lies there again, until it is picked up (one that fell is not where it was, and the sheet says nothing)
    if(save.mode==='night')for(const l of save.past?.gems||[]){const [r,i]=l.split(':');if(r!==id||save.gems.includes(l)||FALLEN[l]||!room.gems?.[i])continue;const [x,y]=room.gems[i];if(known(Math.round(x/S)))rect(b.x+Math.round(x/S),b.y+Math.round(y/S),1,2,INK.lit,.7);}
    if(room.lighthouse&&(save.lit||[]).includes(id)){const x=b.x+Math.round(room.lighthouse[0]/S),y=b.y+Math.round(room.lighthouse[1]/S);rect(x-1,y-5,2,4,INK.lit,1);rect(x-2,y-4,4,1,INK.lit,.6);}
  }
}
/** (v5.3, the design bot) The ways the morning opened, as far as the keeper has stood before them shut: the px of the first
 *  steps of each, from the end that is known. The sheet lights them while no far garden is awake; it names nothing. */
export function dawnWays(chart){
  const out=[];
  for(const w of waysOf()){
    if(!w.dawn||w.arrive)continue;
    const ka=chart.seen[w.a]&&knows(chart,w.a,WORLD[w.a],w.from.wx),kb=w.back&&chart.seen[w.b]&&knows(chart,w.b,WORLD[w.b],w.to.wx);if(!ka&&!kb)continue;
    const P=wayPath(w),line=[];for(let i=1;i<P.length;i++){let [x,y]=P[i-1];const [xx,yy]=P[i],sx=Math.sign(xx-x),sy=Math.sign(yy-y);while(x!==xx||y!==yy){line.push([x,y]);if(x!==xx)x+=sx;else y+=sy;}}
    if(!ka)line.reverse();for(let i=0;i<line.length&&i<=12;i+=2)out.push([line[i][0],line[i][1],i]);
  }
  return out;
}
const KEEPER=['..PP...','.PPPP..','.PPDD..','.OOP...','.PPPO..','PPPPPLL','.GGG.LL','.GGGG..','GGGGG..'],KEEPER_INK={P:0xf1ead0,D:0x47372b,O:0xd8854a,G:0x5c8f80,L:0xffd27a};
function drawMarks(rect,L,chart,at,blink,cursor){
  const S=MAP.scale;
  for(const p of chart.pins){const b=L[p.r];if(b)drawPin(rect,p.k,b.x+Math.round(p.x/S)-3,b.y+Math.round(p.y/S)-3,true);}
  if(at&&L[at.id]){
    const b=L[at.id],x=b.x+Math.max(1,Math.min(b.w-2,Math.round(at.x/S))),y=b.y+Math.max(4,Math.min(b.h-3,Math.round(at.y/S)));
    // the keeper, as small as a figure can be: hood, mask, scarf, mantle, skirt, and the lantern that says where
    const R=at.f<0?-1:1,put=(i,j)=>[x+R*(i-2),y-8+j];
    KEEPER.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])if((KEEPER[j+c]?.[i+a]??'.')==='.'){const [X,Y]=put(i+a,j+c);rect(X,Y,1,1,INK.paper,1);}});
    KEEPER.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){const [X,Y]=put(i,j);rect(X,Y,1,1,KEEPER_INK[r[i]],1);}});
    if(blink%2)for(const [i,j] of [[6,3],[7,5],[6,8]]){const [X,Y]=put(i,j);rect(X,Y,1,1,INK.lit,.6);}
  }
  if(cursor){const [x,y]=cursor;for(const [dx,dy] of [[-6,-6],[4,-6],[-6,4],[4,4]]){rect(x+dx,y+dy,2,1,INK.keeper,1);rect(x+dx+(dx>0?1:0),y+dy+(dy>0?-1:1),1,1,INK.keeper,1);}}
}
export function drawPin(rect,k,x,y,small=false){
  const a=PIN_ART[k],rows=small?PIN_SMALL[k]:a.rows,n=rows.length;
  for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){                         // a rim of the sheet's own dark, so that it stands off the floors under it
    const on=(ii,jj)=>rows[jj]?.[ii]==='#';if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))rect(x+i,y+j,1,1,INK.paper,1);
  }
  rows.forEach((row,j)=>{for(let i=0;i<n;i++)if(row[i]==='#')rect(x+i,y+j,1,1,a.color,1);});
}
