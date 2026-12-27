// The cracked toll as it is seen (v3.8). Not a bell that fell: splinters of bronze that the ringing and the roots hold
// in the shape of one (the world bot). The body is made once for each angle it is seen at and drawn as runs: a round
// thing of bronze whose light stays at the upper left however it lies (v4.0.1: it was one flat picture turned about, so
// its shade turned with it). Between two poses it is on its way (`poseNow`); the rules of bell.js know nothing of that.
// Roots, cracks, light and all that it throws are drawn over it each frame.
import { styles, RAMPS, SPRITES_CHIME } from './art.js';
import { BELL, lyingAt } from './bell.js';
import { drawRuns } from './sprites.js';
import { coarse } from './mould.js';
import { S, RX, RY, held } from './grow.js';

const FL=272,ADD={blend:'add',lit:false,z:0},VEIL={blend:'alpha',lit:false,z:.40};
const BR=RAMPS.TOLL,VG=[0x172a2b,0x213b37,0x2f5046],ROOT=[0x111c1c,0x1c2d2a,0x2f473f,0x4b6a5c];
// (v4.4, docs/decisions/0034) no outline, blocks of two px at whatever angle it lies, four tones of a duller bronze: with
// a dark line round it and an orange of its own it was a thing from another game among these walls
const SEAM=0x17110f;
// (v5.16) six tones to the cast body, so that its relief can stand out of it, and none as bright as a lantern's
export const CAST=[0x0c0a0b,0x130f0f,0x1d1715,0x29201b,0x392d23,0x54432f],HELD=[0x0c1413,0x14211c,0x1f3128,0x2f4a3b];
/** Half the bell's width at row y (0 the crown, 56 the lip). */
function halfAt(y){
  if(y<7)return y<2?4.4:6;
  if(y<17)return 7+9*Math.sqrt((y-7)/10);
  if(y<44)return 16+2*(y-17)/27;
  return 18+6*Math.min(1,(y-44)/11)**1.4;
}
const H=56,CX=24,CY=28,RIDGE=[18,44,52];
// the splinters: each px belongs to the nearest of these, each a little lighter or darker than the next
const SPLIT=[[14,13],[33,14],[12,33],[27,29],[38,36],[17,50],[36,52]],TONE=[.1,-.45,.45,.05,-.4,-.35,.35];
// each crack as it ran: the main one from the shoulder down, and where it forked (three even waves side by side read as sound, not as breaks: Gemini)
const CRACKS=[[[[15,9],[12,16],[17,21],[14,26],[16,31],[10,38],[13,46]],[[17,21],[21,25]],[[10,38],[7,42]]],
  [[[26,8],[23,15],[27,18],[24,27],[28,32],[25,37],[29,43],[27,52]],[[24,27],[20,33]],[[28,32],[32,34]]],
  [[[36,19],[34,27],[38,32],[35,38],[39,44],[40,50]],[[35,38],[32,43]]]];
/** What the bronze is at a place of the upright bell, kept for every half px: its shape and its make do not change with
 *  how it lies, only the light does. @returns null outside it, else [across, slope, tone, 0 bronze 2 verdigris] */
const MADE=new Map();
function madeAt(u,v){
  const k=Math.floor(u*2)*1000+Math.floor(v*2);let m=MADE.get(k);if(m===undefined)MADE.set(k,m=make((Math.floor(u*2)+.5)/2,(Math.floor(v*2)+.5)/2));return m;
}
function make(u,v){
  if(v<0||v>=H)return null;
  const h=halfAt(v),n=(u-CX)/h;if(Math.abs(n)>=1)return null;
  if(v>1.8&&v<5.6&&Math.abs(Math.abs(u-CX)-2.7)<1.35)return null;     // the two eyes of the crown
  if(NOTCH.some(([a,w,d])=>v>H-d*(1-Math.abs(u-a)/w)))return null;   // what the fall broke out of its lip
  let slope=v<7?0:(halfAt(Math.min(55,v+1))-halfAt(Math.max(7,v-1)))/2,tone=0;
  for(const k of RIDGE)slope+=v>=k-1&&v<k+1?1.3:v>=k+1&&v<k+3?-1.3:0;   // a ridge: one side of it to the light, one away
  // what was cast on it goes round it: two lines under the shoulder, studs over the lip
  const round=Math.asin(n)/Math.PI*22+.5,k=Math.floor(round);
  if(v>=23&&v<24.6||v>=27.4&&v<29)tone+=.9;
  if(v>=47.4&&v<50.6)tone+=((k%2)+2)%2?.9:-.7;
  if(v>=53.5)tone-=1;
  const near=SPLIT.map(([a,b],i)=>[Math.hypot(u-a,(v-b)*.9),i]).sort((p,q)=>p[0]-q[0]);
  const spot=Math.sin(u*.3+v*.17+1)+Math.sin(u*.14-v*.26+2)+(v>19&&v<26||v>45&&v<51?.7:0)+n*.35;   // verdigris gathers under the ridges, on the side the light leaves (darker than the cry it throws: the design bot)
  // the roots that hold the splinters together lie over them: up from the lip on the one side, across to the shoulder on the other
  for(const [f,w] of HOLD){const e=v-f(u);if(Math.abs(e)<w&&v>9&&v<54)return [n,slope-e/w*1.1,0,3];}
  return [n,slope,TONE[near[0][1]]*.7+tone,spot>2.05&&v>18?2:0];
}
const NOTCH=[[37,4.4,7]],HOLD=[[u=>50-(u-4)*.86+Math.sin(u*.3)*2.2,2]];
/** Its colour there, the light coming from (lx, ly) of the bell's own frame; 0 outside it. */
function bronze(u,v,lx,ly){
  if(v<0||v>=H||u<0||u>=CX*2)return 0;const m=madeAt(u,v);if(!m)return 0;
  const [n,slope,tone,kind]=m,lit=Math.max(0,(n*lx-slope*ly+Math.sqrt(1-n*n)*.66)/Math.sqrt(1+slope*slope));
  if(kind===3)return HELD[Math.max(0,Math.min(3,Math.round(-.2+3.3*lit)))];
  const c=Math.max(0,Math.min(5,Math.round(-.3+4.9*lit+tone)));
  return kind===2?VG[Math.min(2,c>>1)]:CAST[c];
}
/** The body turned by `deg` about its middle, its mouth seen `mouth` px wide: runs of [x, y, length, colour, crack] two px
 *  high from the middle (crack: 1..3, 9 the last of the sound in the mouth), edge: the blocks at its rim, low: its lowest row. */
const TURNED=new Map(),STEP=7.5;
function turned(deg,mouth=0){
  deg=((Math.round(deg/STEP)*STEP)%360+360)%360;const key=deg*10+mouth;
  let T=TURNED.get(key);if(T)return T;
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),R=56,N=R*2,px=new Int32Array(N*N),ck=new Uint8Array(N*N);
  const lx=-.5*c-.56*s,ly=.5*s-.56*c;                                // the room's light, as the turned bell sees it
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x-R+.5)/S,dy=(y-R+.5)/S,u=dx*c+dy*s+CX,v=-dx*s+dy*c+CY,i=y*N+x;
    if(mouth){const e=((u-CX)/21)**2+((v-H+1)/mouth)**2;if(e<1){px[i]=e>.74?(-s*(v-H+1)+(u-CX)*c<0?CAST[4]:CAST[2]):0x0f0b0b;if(((u-CX)/10)**2+((v-H+1)/(mouth*.5))**2<1)ck[i]=9;continue;}}
    px[i]=bronze(u,v,lx,ly);
  }
  // its tones lie in patches of two px and more, as in all that is small in the garden, at any place (v5.14)
  const raw=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(px[y*N+x])raw.push(x,y,1,px[y*N+x],ck[y*N+x]===9?1:0);
  px.fill(0);ck.fill(0);{const g=coarse({w:N,h:N,runs:raw}).runs;for(let k=0;k<g.length;k+=5)for(let i=0;i<g[k+2];i++){const p=g[k+1]*N+g[k]+i;px[p]=g[k+3];if(g[k+4])ck[p]=9;}}
  // the cracks are drawn at this angle, not turned with the rest: two px across everywhere, and whole
  CRACKS.forEach((F,q)=>{for(const L of F)for(let k=1;k<L.length;k++){
    const P=[L[k-1],L[k]].map(([u,v])=>[((u-CX)*c-(v-CY)*s)*S+R,((u-CX)*s+(v-CY)*c)*S+R]),dx=P[1][0]-P[0][0],dy=P[1][1]-P[0][1],n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)));
    for(let j=0;j<=n;j++)for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const i=(Math.floor(P[0][1]+dy*j/n)+b)*N+Math.floor(P[0][0]+dx*j/n)+a;if(px[i]&&!ck[i])ck[i]=q+1;}
  }});
  const runs=[],edge=[],at=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&px[y*N+x]!==0;let low=0;
  for(let y=0;y<N;y++){
    for(let x=0;x<N;){if(!at(x,y)){x++;continue;}let n=1;while(x+n<N&&px[y*N+x+n]===px[y*N+x]&&ck[y*N+x+n]===ck[y*N+x])n++;runs.push([x-R,y-R,n,px[y*N+x],ck[y*N+x]]);low=y-R;x+=n;}
    for(let x=0;x<N;x++)if(at(x,y)&&!ck[y*N+x]&&(!at(x-1,y)||!at(x+1,y)))edge.push([at(x+1,y)?x-R:x-R-1,y-R,at(x+1,y)?-1:1]);   // (-1 on its left, 1 on its right)
  }
  T={runs,edge,low};TURNED.set(key,T);return T;
}
/** Every way it can lie, made as its room is (Codex: made in the fight, the first fall and the first roll stood still for it). */
export function warmBell(){for(let a=0;a<360;a+=STEP)turned(a);for(let a=0;a<=90;a+=STEP)for(const m of [2,4,6]){turned(a,m);turned(-a,m);}}
const LIGHT={x:0,y:0,color:0xf7c078,radius:70,intensity:1,kind:'point',name:'toll'};
/** The body, its lowest px on the row over the line `foot`. dark: how many cracks are out; half: the next is dimmed;
 *  glow: 0..1.5 how bright the rest are; cut: nothing is drawn under this line (what lies sunk in the ground). */
function body(r,x,foot,deg,{dark=0,half=false,glow=1,cut=1e9,rim=0,mouth=0,front=0}={}){
  const b=r.batch.raw,T=turned(deg,mouth),X=RX(x),Y=RY(foot)-1-T.low;cut=cut<1e8?RY(cut):cut;   // (v5.2: px of the picture)
  const block=(dx,dy,n,c)=>{const y=Y+dy;if(y<cut)b.rect(X+dx,y,n,1,c);};
  b.style(styles.sprite);
  for(const [dx,dy,n,c,k] of T.runs)if(!k||k<=dark)block(dx,dy,n,k?SEAM:c);
  b.style(styles.spriteGlow);
  if(rim)for(const [dx,dy,side] of T.edge)if(side===front&&dx*front>13)block(side>0?dx-2:dx,dy,4,rim);   // the side it comes with glows (it was a red line all the way round)
  for(const [dx,dy,n,,k] of T.runs)if(k>dark)block(dx,dy,n,k===9?(glow>1?0xe0a45c:0x9c6238):k===dark+1&&half?0x7c5030:glow>1?0xffeec0:glow>.6?0xf7d98c:0xd7925b);
  if(dark<3&&glow>0){LIGHT.x=x;LIGHT.y=foot-1-T.low/S;LIGHT.radius=60+16*glow;LIGHT.intensity=(.22+.26*Math.min(1,glow))*(3-dark+1)/4;r.addLight(LIGHT);}
}
/** Where the body is on its way from one pose to the next. `to`: where the rules have it, [x, foot, deg, mouth]; when the
 *  mode changes, what is drawn starts from where it was and comes to it within SWING[mode] s. Only what is seen: what
 *  can hurt and what can be come down on is where bell.js says from the first tick. @returns [x, foot, deg, mouth, 0..1] */
const SWING={open:.26,close:.5,shift:.5,stuck:.12,back:.4,turn:.3,rise:.6,act:.16,tell:.12,won:.3},AT=new WeakMap();
function poseNow(d,key,to){
  let A=AT.get(d);if(!A)AT.set(d,A={key,at:-9,off:[0,0,0,0],was:to.slice()});
  if(A.key!==key){
    A.key=key;A.at=d.t;A.off=A.was.map((v,i)=>v-to[i]);
    let turn=((A.off[2]%360)+540)%360-180;if(Math.abs(turn)>172)turn=-Math.abs(turn)*d.dir;A.off[2]=turn;   // the short way round; half a turn goes on the way it rolled
  }
  const q=Math.max(0,Math.min(1,(d.t-A.at)/(SWING[d.mode]||.2))),k=1-q*q*(3-2*q);
  A.was=to.map((v,i)=>v+A.off[i]*k);return [...A.was,1-k];
}
/** Its angle as it rolls: what the ground under it has turned it by, so that it comes to the wall at the 45° it sticks at. */
const WHEEL=26;
function rollAngle(d){const end=d.dir>0?BELL.arena[1]-BELL.half:BELL.arena[0]+BELL.half;return Math.round((d.dir*45+(d.x-end)/WHEEL*180/Math.PI)/15)*15;}
/** The roots it stands on: from the lip to the ground, splayed; `hang` 0..1 they dangle; `lift` they let go and kick. */
function legs(r,x,lip,t,{hang=0,lift=0,grown=1}={}){
  if(grown<=0)return;
  const b=r.batch;b.style(styles.leaf);
  for(let i=0;i<6;i++){
    const s=i<3?-1:1,k=i%3,x0=x+s*(5+k*7),n=Math.round((hang?10+k*5+(i%2)*4:Math.max(0,FL-lip)+3)*grown),kick=lift?Math.round(Math.sin(t*22+i*1.9)*2*lift):0;
    for(let j=-6;j<n;j+=2){const q=Math.max(0,j)/Math.max(1,n),bend=hang?Math.round(Math.sin(t*1.7+i+q*3)*2*q):s*Math.round(q*q*(4+k*4)),X=Math.round(x0+bend+kick*q)-2,w=q<.7?4:2,y=Math.round(lip+j);b.rect(X,y,w,2,ROOT[i%2?1:2]);if(w>2)b.rect(X,y,2,2,ROOT[i%2?2:3]);}
  }
}
const pulse=(t,s=4)=>.5+.5*Math.sin(t*s);
/** A dark breath of air behind it, so that the great rings of the wall do not run into its outline (the art bot). */
function veil(r,x,y,a=.34){r.fx.style(VEIL);for(const [w,h,k] of [[60,46,.4],[48,38,.5],[37,32,.6]])for(let j=-h;j<h;j+=4){const n=Math.round(w*Math.sqrt(1-((j+2)/h)**2));if(n>0)r.fx.rect(Math.round(x)-n,Math.round(y)+j,n*2,4,0x07111a,a*k);}}

/** Outside the fight. how: 'shut' (it waits, and trembles) or 'quiet' (at rest for good, leaning in the moss). */
export function drawBell(r,x,y,t,how,dark){
  if(how==='shards'){for(let i=0;i<PIECES.length;i++)piece(r,i,x+PIECES[i][0],y,t);return;}   // (v4.7: before it has met anyone it is not a bell yet)
  if(how==='quiet'){
    veil(r,x,y-26,.2);legs(r,x+2,y-6,0);body(r,x,y+3,15,{dark:3,cut:y});
    const b=r.batch;b.style(styles.leaf);for(let i=0;i<15;i++){const X=x-29+i*4,h=2+(i*7)%4;b.rect(X,y-h,3,h,RAMPS.MOSS[3+(i%3)]);}
    return;
  }
  const shiver=Math.floor(t*14)%2&&t%2.4<.7?1:0;
  veil(r,x,y-30);legs(r,x,y-10,t);body(r,x+shiver,y-9,0,{dark,glow:.35+.35*pulse(t,2.6)});
}

/** The two curtains of roots at the ends of its ground: k 0..1 how far they have grown. Upright, dark, no red in them. */
function drawCurtain(r,k){
  if(k<=0)return;
  const b=r.batch;b.style(styles.leaf);
  for(const [x,s] of [[BELL.arena[0],-1],[BELL.arena[1],1]])for(let i=0;i<4;i++){
    const X=x+s*(2+i*4),n=Math.round((FL-20+(i*13)%17)*k);
    for(let y=0;y<n;y+=3){const w=Math.round(Math.sin(y*.07+i*1.7+x)*2);b.rect(X+w-1,FL-y-3,4,3,ROOT[i%2]);if((y+i*5)%4<2)b.rect(X+w-1,FL-y-3,1,3,ROOT[2]);if((y/3+i*7)%11<1)b.rect(X+w+(i%2?3:-4),FL-y-2,3,1,ROOT[1]);}
  }
}
function drawRing(r,q){
  // a wave on the ground, its crest leaning the way it runs
  const x=Math.round(q.x),b=r.batch,a=q.second?0xffb08c:0xff8a5c;
  b.style(styles.blade);
  for(let j=0;j<16;j++){const o=Math.round((j/15)**2*9)-4,w=j<3?9:j<7?7:j<12?5:3,X=x+q.dir*o-(w>>1);b.rect(X,FL-1-j,w,1,j>12?0x9c3f2c:j>8?0xe65c3e:a);b.rect(q.dir>0?X-2:X+w,FL-1-j,2,1,0x9c3f2c);}
  r.fx.style(ADD);for(let k=1;k<5;k++)r.fx.rect(x-q.dir*(5+k*6)-2,FL-2-(k%2),5,1,a,.6-k*.12);for(let j=1;j<4;j++)r.fx.rect(x-q.dir*(6+j*4)-1,FL-3-j*3,3,1,a,.5-j*.1);
}
function drawRoot(r,q,t){
  // three lashes from the roof, thorned; their tips end over a standing keeper's head
  const b=r.batch,low=BELL.root.low;
  for(let i=0;i<3;i++){
    const x0=q.x+(i-1)*12;b.style(styles.leaf);
    for(let y=0;y<low-i%2*4;y+=2){const k=y/low,x=Math.round(x0-q.dir*(1-k)*-34*(1-k)+Math.sin(y*.05+t*9+i*2)*3*k-q.dir*k*k*8);if(k>.72)b.style(styles.blade);b.rect(x-2,y,k>.86?3:k>.72?4:5,2,k>.93?0xff8a5c:k>.72?0xc84b38:k>.6?0x7c2f28:ROOT[1+(y+i)%2]);b.style(styles.leaf);if(y%14===i*4){b.style(styles.blade);b.rect(x+(i%2?3:-5),y,3,2,0xe65c3e);b.style(styles.leaf);}}
  }
  const fx=r.fx;fx.style(ADD);
  for(let k=0;k<3;k++){const n=28-k*5,X=q.x-q.dir*16;for(let j=0;j<n;j+=4)fx.rect(Math.round(X-q.dir*j)-2,low-4-k*11,4,1,0xe65c3e,.75*(1-j/n));}
  const [a,e]=BELL.arena;for(let X=a+6;X<e;X+=12)fx.rect(X,low,7,1,0xe65c3e,.4);   // the line it keeps to: who stands is under it
}
function drawShardFall(r,s,d,t,top){
  const x=s.x,hang=Math.max(14,Math.round(top)+30),fx=r.fx,b=r.batch;
  if(d.mode==='tell'){
    const q=1-Math.max(0,d.timer)/(BELL.shards.tell*(d.ease?1.3:1)),w=2*Math.round(3+6*q);
    b.style(styles.dark);b.rect(x-w/2-1,FL-3,w+2,4,0x07111a);b.rect(x-w/2+1,FL-4,w-2,1,0x07111a);
    fx.style(ADD);fx.part(x-w/2-2,FL-2,2,2,0xff8a5c,.95);fx.part(x+w/2,FL-2,2,2,0xff8a5c,.95);
    for(let y=hang+4+Math.floor(t*60)%12;y<FL-8;y+=12)fx.rect(x-(q>.5?1:0),y,q>.5?2:1,5,0xff8a5c,.25+.4*q);
    drawRuns(b,SPRITES_CHIME,x+(Math.floor(t*24)%2),hang,!s.main,styles.sprite,s.main?styles.spriteGlow:styles.sprite);
    if(s.main){fx.style(ADD);fx.rect(x-w/2,FL-4,w,1,0xf7d98c,.35+.5*q);}
  }else if(!s.lit){drawRuns(b,SPRITES_CHIME,x,Math.max(hang,s.y),!s.main,styles.sprite,s.main?styles.spriteGlow:styles.sprite);fx.style(ADD);fx.rect(x-3,s.y-52,6,38,0xd7925b,.35);}
}
const CALL={x:0,y:0,color:0xf7c078,radius:58,intensity:1,kind:'point',name:'ringing-shard'};
/** The shard that goes on ringing: it calls in rings of gold, framed in the amber of a slab that can be broken. */
function drawCalling(r,s,t){
  const x=s.x,fx=r.fx,late=s.life<1.2&&Math.floor(t*12)%2;
  drawRuns(r.batch,SPRITES_CHIME,x+(Math.floor(t*14)%2),FL,false,styles.sprite,styles.spriteGlow);
  CALL.x=x;CALL.y=FL-10;CALL.intensity=late?.4:1+.3*Math.sin(t*6);r.addLight(CALL);
  fx.style(ADD);const a=late?.3:.9;
  fx.rect(x-13,FL-1,26,1,0xf7d98c,a);for(const k of [-1,1])fx.rect(x+k*13-(k>0?1:0),FL-5,1,5,0xf7d98c,a);
  for(let j=0;j<2;j++){const q=(t*.8+j*.5)%1,R=8+q*30,n=16;for(let i=0;i<n;i++){const g=(i+j*.5)/n*Math.PI*2,y=FL-8+Math.sin(g)*R*.8;if(y<FL)fx.rect(Math.round(x+Math.cos(g)*R),Math.round(y),1,1,0xf7d98c,.9*(1-q));}}
  if(!late)drawFromAbove(r,x,FL-30,t,30);   // down on it
}
function drawOrb(r,q,t){return orbAt(r,q,t);}
const orbAt=held(orb,q=>[q.x,q.y]);
function orb(r,q,t){
  const x=Math.round(q.x),y=Math.round(q.y),b=r.batch,c=q.back?0xfff6cc:0x7fe0d0,h=q.back?0xffffff:0xedfff8,l=Math.hypot(q.vx,q.vy)||1;
  b.style(styles.blade);const c2=q.back?0xd8b373:0x2f8f86;b.rect(x-4,y-3,8,6,c2);b.rect(x-3,y-4,6,8,c2);b.rect(x-2,y-2,4,4,q.back?0xf0d9a0:0x58bfb2);b.rect(x-2,y-2,2,2,h);
  r.fx.style(ADD);const g=Math.floor(t*16);for(let i=0;i<8;i++){const a=i/8*Math.PI*2+g*.4;r.fx.rect(Math.round(x+Math.cos(a)*9)-1,Math.round(y+Math.sin(a)*9)-1,2,2,c,.55);}
  for(let k=1;k<6;k++)r.fx.rect(Math.round(x-q.vx/l*(3+k*5))-1,Math.round(y-q.vy/l*(3+k*5))-1,k<3?3:2,k<3?3:2,c,.6-k*.1);
}
/** Light that falls on it from above while it can be come down on: the same sign each time. */
function drawFromAbove(r,x,top,t,h=34){
  const fx=r.fx;fx.style(ADD);
  for(const [o,k] of [[-7,.5],[0,1],[7,.5]])fx.rect(Math.round(x+o)-1,top-h,2,h-4,0xfff4cc,(.16+.12*pulse(t,7))*k);
  const m=Math.floor(t*8)%6;for(let k=0;k<4;k++)fx.rect(Math.round(x)-4+k,top-14+k+m,9-k*2,1,0xfff4cc,.9);
}

/** 1 while its mouth is straight up, 0 once it leans 18° from that. */
const upright=deg=>Math.max(0,Math.min(1,1-(Math.abs(((deg%360)+360)%360-180)-4)/14));
/** The light that pours out of its mouth at (x, y), once that is up. */
function pour(r,x,y,t,up){
  if(up<=0)return;const fx=r.fx;fx.style(ADD);
  for(let i=0;i<7;i++){const X=Math.round(x)-15+i*5,n=Math.round(([26,44,58,70,54,48,24][i]+Math.sin(t*11+i*2)*4)*up);for(let j=0;j<n;j+=6)fx.rect(X,Math.round(y)-1-j-5,i%3===0?2:1,5,j<18?0xfff4cc:0xf7d98c,.7*(1-j/n)*up);}
  for(let i=0;i<9;i++){const q=(t*1.3+i*.37)%1;fx.rect(Math.round(x+Math.sin(i*2.4)*(8+q*14)),Math.round(y-1-q*62*up),1,2,0xf7d98c,.9*(1-q)*up);}
  for(let i=0;i<20;i++){const g=i/20*Math.PI*2;fx.rect(Math.round(x+Math.cos(g)*19),Math.round(y+Math.sin(g)*2.5),2,1,0xfff4cc,.6*up);}
}
// (v4.7) what fell of the bell, where it lies round its place, how big, and where in the bell it belongs: [dx, w, h, slot x, slot y over the ground]
const PIECES=[[-64,12,10,-12,-20],[-30,16,12,8,-14],[6,10,8,-4,-52],[38,16,10,12,-34],[72,12,12,-14,-38]];
function piece(r,i,x,foot,t,hot=0){
  const [,w,h]=PIECES[i],b=r.batch,X=2*Math.round(x/2),Y=2*Math.round(foot/2);
  b.style(styles.sprite);b.rect(X-w/2+2,Y-h,w-4,2,BR[4]??BR[BR.length-1]);b.rect(X-w/2,Y-h+2,w,h-4,BR[3]??BR[2]);b.rect(X,Y-h+2,w/2,h-4,BR[2]);b.rect(X-w/2+2,Y-2,w-2,2,BR[1]);b.rect(X-w/2,Y-h+4,2,2,VG[2]);
  const a=hot||.18+.18*pulse(t+i*.6,2.6);r.fx.style(ADD);r.fx.rect(X-2,Y-h+2,2,h-4,0xd88c4a,a);
}
/** The first meeting: the roots come up, take the pieces one after another and hold them in the shape of a bell. q: s, of 1.6. */
function drawRaise(r,x,q,t){
  const b=r.batch,fx=r.fx,up=Math.min(1,q/.35);
  if(q<.95){
    veil(r,x,FL-30,.34*up);b.style(styles.leaf);
    for(let i=0;i<6;i++){const s=i%2?1:-1,x0=x+s*(14+(i>>1)*24),n=Math.round((30+(i*7)%16)*up);for(let y=0;y<n;y+=2){const k=y/46,X=2*Math.round((x0-s*k*k*(10+(i>>1)*18)+Math.sin(y*.12+t*5+i)*1.5)/2);b.rect(X-2,FL-y-2,y>n-8?2:4,2,ROOT[1+(y>>2)%2]);if(y%6===0)b.rect(X-2,FL-y-2,2,2,ROOT[3]);}}
    PIECES.forEach(([dx,,h,sx,sy],i)=>{
      const u=Math.max(0,Math.min(1,(q-.35-i*.09)/.3)),e=u*u*(3-2*u),shake=u===0&&Math.floor(t*24+i)%2?1:0;
      piece(r,i,x+dx+(sx-dx)*e+shake,FL+(sy+h/2)*e-Math.sin(e*Math.PI)*14,t,.5+.4*up);
      if(u>0&&u<1){fx.style({blend:'alpha',lit:false,z:0});for(let j=0;j<3;j++)fx.rect(Math.round(x+dx+(sx-dx)*e*.7)+j*5-6,FL-8+Math.round(u*8)-j*3,2,2,ROOT[2],.8*(1-u));}
    });
    return;
  }
  const k=Math.min(1,(q-.95)/.35),grow=q<1.05?2:q<1.15?-2:0;
  veil(r,x,FL-30);legs(r,x,FL-10,t);body(r,x,FL-11-grow,0,{glow:1.2+k});
  fx.style(ADD);const n=16+Math.round(k*48);for(let i=0;i<28;i++){const g=i/28*Math.PI*2,y=FL-34+Math.sin(g)*n*.8;if(y<FL)fx.rect(Math.round(x+Math.cos(g)*n)-1,Math.round(y),2,2,0xf2c680,.8*(1-k));}
}
/** How long it has lain open, s. */
const openSince=d=>d.t-(AT.get(d)?.at??-9);
/** The fight. d: bell.js; curtain 0..1; boxes: what hurts, for the debug draw. */
export function drawBellFight(r,d,t,{curtain=1,boxes=null,top=0,raise=false}={}){
  if(raise&&d.mode==='intro'&&d.timer>.3){drawCurtain(r,curtain);drawRaise(r,d.x,BELL.intro-d.timer,t);return;}
  const fx=r.fx,M=d.mode,dark=d.stage+(M==='won'?3:0),half=d.half,x=d.x,opt={dark:Math.min(3,dark),half};
  drawCurtain(r,curtain);
  if(d.root)drawRoot(r,d.root,t);
  if(M==='open'){
    const [mx,top]=lyingAt(d),late=d.timer<.9&&Math.floor(t*14)%2?1:0,[X,foot,deg,mouth,k]=poseNow(d,'open',[mx-d.side*2,FL+9,d.side*82.5,6]);
    // it goes over toward the keeper, comes down with a small bounce, and lies with its mouth open and the last of the sound in it
    const since=openSince(d),hop=since>.26&&since<.42?-Math.round(3*Math.sin((since-.26)/.16*Math.PI)):0;
    veil(r,X,top+16,.25);legs(r,x,FL-10,t,{grown:1-k*2.5});body(r,X+late,foot+hop,deg,{...opt,glow:late?.5:1.5,cut:FL,mouth:2*Math.round(mouth/2)});
    drawFromAbove(r,mx,top,t);
  }else if(M==='stuck'){
    const [X,foot,deg]=poseNow(d,'stuck',[x,FL+3,d.dir*45,0]);
    legs(r,x-d.dir*6,FL-14,t,{lift:1});body(r,X,foot,deg,{...opt,glow:.9+.5*pulse(t,9),cut:FL});
    fx.style(ADD);if(!(d.echo>0))drawFromAbove(r,x,FL-66,t,20);          // (one sign at a time: first the ring that comes back, then the way down)
    if(!(d.echo>0))drawFromAbove(r,Math.round(x-d.dir*52),FL-6,t,22);if(!(d.echo>0))for(let k=0;k<4;k++)fx.rect(Math.round(x-d.dir*(36+k*9))-3,FL-2,6,2,0xfff4cc,.35+.4*pulse(t-k*.2,9));   // or beside it
    if(d.echo>0&&d.echo<=BELL.roll.warn){const q=1-d.echo/BELL.roll.warn;fx.star(Math.round(x+d.dir*14),FL-26,2+(Math.floor(t*16)%2)*2,0xe65c3e,.95,2);for(let i=0;i<5;i++)if(q>i/5)fx.rect(Math.round(x-d.dir*(10+i*7))-2,FL-5-(i%2)*4,4,4,0xe65c3e,.75-i*.1);}   // (v5.7) the stroke the wall gives back, gathering
  }else if(M==='turn'){
    const [X0,foot,deg,,k]=poseNow(d,'turn',[x,FL,180,0]),up=upright(deg);
    body(r,X0,foot,deg,{...opt,glow:1.5,cut:FL});pour(r,x,FL-57,t,up);
  }else if(M==='rise'||M==='high'||M==='won'){
    const bob=M==='high'?Math.round(Math.sin(t*3)):0,y=d.y+bob,sunk=M==='won'?Math.min(1,d.timer/1.2):0,free=Math.min(1,(FL-d.y)/18);
    const lean=M==='won'?Math.max(0,Math.min(1,(d.timer-.7)/.5)):0,[X,foot,deg,,k]=poseNow(d,M==='won'?'won':'air',[x,y-(1-free)*6*(1-sunk)+3*lean,15*lean,0]);
    veil(r,X,y-28,.34*(1-sunk));legs(r,x,y-6,t,{hang:free>.4?1:0,grown:M==='rise'?Math.max(0,1-Math.abs(((deg%360)+540)%360-180)/40):1});   // (its roots come down once its lip does: Gemini)
    if(M==='rise')pour(r,X,foot-57,t,upright(deg)*Math.max(0,1-k*4));
    body(r,X,foot,deg,{...opt,glow:M==='won'?0:M==='rise'?1.5:1.1+.4*pulse(t,8),cut:M==='won'?FL:1e9});
    if(M==='high')drawFromAbove(r,x,Math.round(y)-BELL.tall,t,42);
    if(d.move==='ring'&&M==='high')ringTell(r,x,d,t);
  }else{
    const tell=M==='tell',m=d.move,q=tell?1-Math.max(0,d.timer)/((BELL[m==='ring2'?'ring':m].tell)*(d.ease?1.3:1)):0;
    // what gathers in its warning: it sinks for a ring, swells for a cry, leans back for a roll; let go, it comes back up in a moment
    const press=tell&&(m==='ring'||m==='ring2')?3*Math.min(1,q*2):0,roll=M==='act'&&m==='roll',shake=tell&&q>.5&&Math.floor(t*30)%2?1:0;
    const step=M==='back'?Math.floor(Math.abs(d.x-BELL.home)/7)%2:0,swell=tell&&m==='orb'?2*Math.min(1,q*2):0;
    const [X,foot,deg,mouth,k]=poseNow(d,roll?'roll':M==='tell'?'tell':M==='rest'||M==='act'||M==='struck'?'still':M,
      roll?[x,FL+1,rollAngle(d),0]:[x,FL-9+press-step-swell,tell&&m==='roll'?-d.dir*Math.min(1,q*1.6)*22.5:0,0]);
    veil(r,X,FL-34);
    if(roll){                                                        // over and over, along the ground, as fast as the ground goes by
      body(r,X,foot,deg,{...opt,glow:1,rim:0xe65c3e,front:d.dir});
      fx.style(ADD);for(let k=1;k<5;k++)fx.rect(Math.round(x-d.dir*(26+k*9))-3,FL-6-(k*7)%30,8,1,0xff8a5c,.7-k*.12);
    }else{
      const up=M==='close'||M==='shift'||M==='back';                  // it gets up, and its roots take hold again
      legs(r,x,Math.min(FL-7,foot-1),t,{grown:up?Math.max(0,k*2-1):1});
      body(r,X+shake,foot,deg,{...opt,glow:M==='struck'?1.5:M==='shift'||M==='close'?.4:tell?.7+.6*q:.55+.25*pulse(t,3),rim:tell&&m==='roll'?0xe65c3e:0,front:d.dir,cut:up&&k<1?FL:1e9,mouth:2*Math.round(mouth/2)});
      fx.style(ADD);if(M!=='struck'&&Math.abs(deg)<4)fx.rect(Math.round(X)-4,Math.round(foot)-56,8,2,0x9aa8a0,.3);   // the cold light on its crown: shut
    }
    if(tell){
      fx.style(ADD);
      if(m==='ring'||m==='ring2')ringTell(r,x,d,t,m==='ring2');
      if(m==='root'){const y=BELL.root.low,[a,b]=BELL.arena;for(let X=a+Math.floor(t*30)%12;X<b;X+=12)fx.rect(X,y,7,1,0xe65c3e,.3+.5*q);const s=d.dir>0?a+10:b-10;for(let k=0;k<3;k++)fx.star(s+(k-1)*10,Math.round(top)+22+Math.round(q*34),3,0xe65c3e,.5+.5*q,2);
        const bt=r.batch;bt.style(styles.leaf);for(let k=0;k<3;k++)bt.rect(s+(k-1)*10-2,0,4,Math.round(top+14+q*34),ROOT[1+k%2]);}
      if(m==='orb'){const R=3+Math.round(q*5);fx.rect(Math.round(x)-R,FL-68-R,R*2,R*2,0x7fe0d0,.5+.4*q);fx.star(Math.round(x),FL-68,4+Math.round(q*5),0xedfff8,.8,2);}
      if(m==='roll'){fx.star(Math.round(x+d.dir*26),FL-26,4+(Math.floor(t*16)%2)*3,0xe65c3e,.95,2);for(let k=0;k<4;k++)fx.rect(Math.round(x-d.dir*(18+k*6)),FL-2-(k+Math.floor(t*20))%4,3,1,0xb8a184,.6);}
    }
    // the second of two says so again before it comes (the balance bot: the first alone could be read as all there is)
    if(M==='act'&&d.again>0&&m==='ring2'&&d.again<.5)ringTell(r,x,d,t,false,1-d.again/.5);
    if(M==='act'&&d.again>0&&m==='orb'&&d.again<.4){const u=1-d.again/.4;fx.style(ADD);const R=2+Math.round(u*5);fx.rect(Math.round(x)-R,FL-68-R,R*2,R*2,0x7fe0d0,.5+.4*u);fx.star(Math.round(x),FL-68,4+Math.round(u*5),0xedfff8,.85,2);}
    if(d.thread){                                                    // from the shard to the crack it belongs to
      const f=1-d.thread.t/BELL.thread,x0=d.thread.x,n=26;fx.style(ADD);
      for(let k=0;k<n;k++){const u=k/n;if(u>f*1.15)break;fx.rect(Math.round(x0+(x-x0)*u),Math.round(FL-10-Math.sin(u*Math.PI)*22-u*24),3,2,0xf7d98c,.9);}
    }
  }
  for(const s of d.shards)if(s.lit)drawCalling(r,s,t);else drawShardFall(r,s,d,t,top);
  for(const q of d.rings)drawRing(r,q);
  for(const q of d.orbs)drawOrb(r,q,t);
  if(boxes){fx.style(ADD);for(const [a,b,c,e] of boxes)fx.rect(Math.round(a),Math.round(b),Math.round(c-a),Math.round(e-b),0xff2020,.4);}
}
/** two: a second row over the first, for the second wave. q: how near it is, 0..1. */
function ringTell(r,x,d,t,two=false,q=1-Math.max(0,d.timer)/(BELL.ring.tell*(d.ease?1.3:1))){
  const fx=r.fx;fx.style(ADD);
  if(two)for(const s of [-1,1])for(let k=0;k<4;k++){const w=6+k*3;fx.rect(Math.round(x+s*(18+k*11+(Math.floor(t*24+k+1)%2)))-(s<0?w:0),FL-10-(k%2)*2,w,2,0xffd0b8,(.25+.7*q)*(1-k*.17));}
  for(const s of [-1,1])for(let k=0;k<4;k++){const w=8+k*3;fx.rect(Math.round(x+s*(18+k*11+(Math.floor(t*24+k)%2)))-(s<0?w:0),FL-2-(k%2)*2,w,1,0xff8a5c,(.25+.7*q)*(1-k*.17));}
}
