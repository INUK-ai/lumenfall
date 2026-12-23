// The cracked toll as it is seen (v3.8). Not a bell that fell: splinters of bronze that the ringing and the roots hold
// in the shape of one (the world bot). The body is made once as a small map of px, turned to the few angles the fight
// needs, and drawn as runs; roots, cracks, light and all that it throws are drawn over it each frame.
import { styles, RAMPS, SPRITES_CHIME } from './art.js';
import { BELL, lyingAt } from './bell.js';
import { drawRuns } from './sprites.js';

const FL=272,ADD={blend:'add',lit:false,z:0},VEIL={blend:'alpha',lit:false,z:.40};
const BR=[0x120e0d,0x1e1512,0x2d1e18,0x3d2a20,0x4f3627,0x664631,0x835b3c,0xa87a50],VG=RAMPS.VERDIGRIS,ROOT=[0x111c1c,0x1c2d2a,0x2f473f,0x4b6a5c];
const EDGE=0x0b1418,SEAM=0x141c1e;
/** Half the bell's width at row y (0 the crown, 55 the lip). */
function halfAt(y){
  if(y<7)return y<2?3:5;
  if(y<17)return Math.round(7+9*Math.sqrt((y-7)/10));
  if(y<44)return Math.round(16+2*(y-17)/27);
  return Math.round(18+6*((y-44)/12)**1.4);
}
const W=48,H=56,CX=24;
// the splinters: each px belongs to the nearest of these, each a little lighter or darker than the next
const SPLIT=[[14,13],[33,14],[12,33],[27,29],[38,36],[17,50],[36,52]],TONE=[0,-.6,.5,.2,-.5,-.4,.3];
const CRACKS=[[[13,15],[16,22],[12,28],[16,36],[13,45]],[[25,11],[23,20],[27,27],[24,35],[28,43],[26,51]],[[35,17],[33,24],[37,31],[34,39],[38,48]]];
/** px: 0 empty, else colour; crack: 1..3 where a crack runs. */
const BASE=(()=>{
  const px=new Int32Array(W*H),crack=new Uint8Array(W*H);
  for(let y=0;y<H;y++){
    const h=halfAt(y);
    for(let x=CX-h;x<CX+h;x++){
      if(y>1&&y<6&&Math.abs(x+.5-CX)<2)continue;                     // the eye of the crown
      const nx=(x+.5-CX)/h,near=SPLIT.map(([a,b],i)=>[Math.hypot(x-a,(y-b)*.9),i]).sort((p,q)=>p[0]-q[0]);
      // lit from the upper left; the far edge falls away into the dark, with a thin light on its very rim
      let v=5.4-4.4*(nx+.42)**2-(nx>.3?1.4*(nx-.3):0)+(y<18?(18-y)*.06:0)-(y>46?(y-46)*.07:0)+TONE[near[0][1]];
      if(y===18||y===44||y===52)v+=1.6;if(y===19||y===45||y===53)v-=1.7;
      if(nx>.9)v+=1.1;
      const c=Math.max(0,Math.min(7,Math.round(v)));let col=BR[c];
      const spot=Math.sin(x*.42+y*.23+1)+Math.sin(x*.19-y*.37+2)+(y>18&&y<25||y>44&&y<50?.7:0);   // verdigris gathers under the ridges
      if(spot>1.5)col=VG[Math.max(0,Math.min(3,c-3))];
      const seam=near[1][0]-near[0][0];if(seam<.9)col=y>20&&(x*3+y)%11<5?ROOT[2]:SEAM;else if(seam<2.2&&nx<.3)col=BR[Math.min(7,c+1)];   // where two splinters meet: dark, or a root that holds them
      px[y*W+x]=col;
    }
  }
  CRACKS.forEach((L,i)=>{for(let k=1;k<L.length;k++){const [x0,y0]=L[k-1],[x1,y1]=L[k],n=y1-y0;for(let s=0;s<=n;s++){const x=Math.round(x0+(x1-x0)*s/n),y=y0+s;for(const q of s%3===1&&k%2?[0,1,2]:[0,1])if(px[y*W+x+q])crack[y*W+x+q]=i+1;}}});
  return {px,crack};
})();
/** The body turned by `deg` about its middle: runs of [x, y, length, colour, crack], from the middle; edge: its outline. */
const TURNED=new Map();
function turned(deg){
  let T=TURNED.get(deg);if(T)return T;
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),R=40,N=R*2,px=new Int32Array(N*N),ck=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=x+.5-R,dy=y+.5-R,u=Math.floor(dx*c+dy*s+W/2),v=Math.floor(-dx*s+dy*c+H/2);
    if(u>=0&&u<W&&v>=0&&v<H&&BASE.px[v*W+u]){px[y*N+x]=BASE.px[v*W+u];ck[y*N+x]=BASE.crack[v*W+u];}
  }
  const runs=[],edge=[],at=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&px[y*N+x]!==0;let low=0;
  for(let y=0;y<N;y++){
    for(let x=0;x<N;){if(!at(x,y)){x++;continue;}let n=1;while(x+n<N&&px[y*N+x+n]===px[y*N+x]&&ck[y*N+x+n]===ck[y*N+x])n++;runs.push([x-R,y-R,n,px[y*N+x],ck[y*N+x]]);low=y-R;x+=n;}
    for(let x=0;x<N;){const e=q=>!at(q,y)&&(at(q-1,y)||at(q+1,y)||at(q,y-1)||at(q,y+1));if(!e(x)){x++;continue;}let n=1;while(x+n<N&&e(x+n))n++;edge.push([x-R,y-R,n]);x+=n;}
  }
  T={runs,edge,low};TURNED.set(deg,T);return T;
}
const LIGHT={x:0,y:0,color:0xf7c078,radius:70,intensity:1,kind:'point',name:'toll'};
/** The body with its middle at (x, y). dark: how many cracks are out; half: the next is dimmed; glow: 0..1.5 how
 *  bright the rest are; cut: nothing is drawn under this line (what lies sunk in the ground). */
function body(r,x,y,deg,{dark=0,half=false,glow=1,cut=1e9,rim=0,stand=false}={}){
  const b=r.batch,T=turned(deg),X=Math.round(x),Y=Math.round(stand?y-1-T.low:y);   // (stand: its lowest corner on the line y, at whatever angle)
  b.style(styles.sprite);
  for(const [dx,dy,n] of T.edge)if(Y+dy<cut)b.rect(X+dx,Y+dy,n,1,rim||EDGE);
  for(const [dx,dy,n,c,k] of T.runs)if(Y+dy<cut&&(!k||k<=dark))b.rect(X+dx,Y+dy,n,1,k?SEAM:c);
  b.style(styles.spriteGlow);
  for(const [dx,dy,n,,k] of T.runs)if(k>dark&&Y+dy<cut)b.rect(X+dx,Y+dy,n,1,k===dark+1&&half?0x7c5030:glow>1?0xfff6d6:glow>.6?0xf7d98c:0xd7925b);
  if(dark<3&&glow>0){LIGHT.x=X;LIGHT.y=Y;LIGHT.radius=60+16*glow;LIGHT.intensity=(.3+.35*Math.min(1,glow))*(3-dark+1)/4;r.addLight(LIGHT);}
}
/** The roots it stands on: from the lip to the ground, splayed; `hang` 0..1 they dangle; `lift` they let go and kick. */
function legs(r,x,lip,t,{hang=0,lift=0}={}){
  const b=r.batch;b.style(styles.leaf);
  for(let i=0;i<6;i++){
    const s=i<3?-1:1,k=i%3,x0=x+s*(5+k*7),n=hang?10+k*5+(i%2)*4:Math.max(0,FL-lip)+3,kick=lift?Math.round(Math.sin(t*22+i*1.9)*2*lift):0;
    for(let j=-5;j<n;j++){const q=Math.max(0,j)/Math.max(1,n),bend=hang?Math.round(Math.sin(t*1.7+i+q*3)*2*q):s*Math.round(q*q*(4+k*4));b.rect(Math.round(x0+bend+kick*q)-1,Math.round(lip+j),q<.6?3:2,1,ROOT[(i+j)%4===0?3:2]);if(j>2&&j%7===i%7)b.rect(Math.round(x0+bend)+s*2-1,Math.round(lip+j),2,1,ROOT[2]);}
  }
}
const pulse=(t,s=4)=>.5+.5*Math.sin(t*s);
/** A dark breath of air behind it, so that the great rings of the wall do not run into its outline (the art bot). */
function veil(r,x,y,a=.34){r.fx.style(VEIL);for(const [w,h,k] of [[116,88,.4],[92,74,.5],[70,64,.6]])r.fx.rect(Math.round(x-w/2),Math.round(y-h/2),w,h,0x07111a,a*k);}

/** Outside the fight. how: 'shut' (it waits, and trembles) or 'quiet' (at rest for good, leaning in the moss). */
export function drawBell(r,x,y,t,how,dark){
  if(how==='quiet'){
    veil(r,x,y-26,.2);legs(r,x+2,y-6,0);body(r,x,y-25,12,{dark:3,cut:y});
    const b=r.batch;b.style(styles.leaf);for(let i=0;i<15;i++){const X=x-29+i*4,h=2+(i*7)%4;b.rect(X,y-h,3,h,RAMPS.MOSS[3+(i%3)]);}
    return;
  }
  const shiver=Math.floor(t*14)%2&&t%2.4<.7?1:0;
  veil(r,x,y-30);legs(r,x,y-10,t);body(r,x+shiver,y-37,0,{dark,glow:.35+.35*pulse(t,2.6)});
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
    const q=1-Math.max(0,d.timer)/(BELL.shards.tell*(d.ease?1.3:1)),w=Math.round(6+12*q);
    b.style(styles.dark);b.rect(x-w/2-1,FL-3,w+2,4,0x07111a);b.rect(x-w/2+1,FL-4,w-2,1,0x07111a);
    fx.style(ADD);fx.rect(x-w/2-2,FL-2,2,2,0xff8a5c,.95);fx.rect(x+w/2,FL-2,2,2,0xff8a5c,.95);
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
function drawOrb(r,q,t){
  const x=Math.round(q.x),y=Math.round(q.y),b=r.batch,c=q.back?0xfff6cc:0x7fe0d0,h=q.back?0xffffff:0xedfff8,l=Math.hypot(q.vx,q.vy)||1;
  b.style(styles.dark);b.rect(x-5,y-4,10,8,0x07111a);b.rect(x-4,y-5,8,10,0x07111a);
  b.style(styles.blade);const c2=q.back?0xd8b373:0x2f8f86;b.rect(x-4,y-3,8,6,c2);b.rect(x-3,y-4,6,8,c2);b.rect(x-3,y-3,5,5,q.back?0xf0d9a0:0x58bfb2);b.rect(x-2,y-3,2,2,h);
  r.fx.style(ADD);const g=Math.floor(t*16);for(let i=0;i<8;i++){const a=i/8*Math.PI*2+g*.4;r.fx.rect(Math.round(x+Math.cos(a)*8),Math.round(y+Math.sin(a)*8),1,1,c,.8);}
  for(let k=1;k<6;k++)r.fx.rect(Math.round(x-q.vx/l*(3+k*5))-1,Math.round(y-q.vy/l*(3+k*5))-1,k<3?3:2,k<3?3:2,c,.6-k*.1);
}
/** Light that falls on it from above while it can be come down on: the same sign each time. */
function drawFromAbove(r,x,top,t,h=34){
  const fx=r.fx;fx.style(ADD);
  for(const [o,k] of [[-7,.5],[0,1],[7,.5]])fx.rect(Math.round(x+o)-1,top-h,2,h-4,0xfff4cc,(.16+.12*pulse(t,7))*k);
  const m=Math.floor(t*8)%6;for(let k=0;k<4;k++)fx.rect(Math.round(x)-4+k,top-14+k+m,9-k*2,1,0xfff4cc,.9);
}

/** The fight. d: bell.js; curtain 0..1; boxes: what hurts, for the debug draw. */
export function drawBellFight(r,d,t,{curtain=1,boxes=null,top=0}={}){
  const fx=r.fx,M=d.mode,dark=d.stage+(M==='won'?3:0),half=d.half,x=d.x,opt={dark:Math.min(3,dark),half};
  drawCurtain(r,curtain);
  if(d.root)drawRoot(r,d.root,t);
  if(M==='open'){
    const [mx,top]=lyingAt(d),late=d.timer<.9&&Math.floor(t*14)%2?1:0;
    veil(r,mx,top+16,.25);body(r,mx-d.side*2+late,FL-15,d.side*80,{...opt,glow:late?.5:1.5,cut:FL});
    // it lies toward the keeper, its mouth open and the last of the sound burning in it
    const b=r.batch,X=Math.round(mx-d.side*24)+late;b.style(styles.dark);for(let y=0;y<34;y++){const q=(y-17)/17,w=Math.round(6*Math.sqrt(Math.max(0,1-q*q)));if(w)b.rect(X-w,FL-35+y,w*2,1,0x0b0a0c);}
    b.style(styles.spriteGlow);for(let y=8;y<28;y++){const q=(y-18)/10,w=Math.round(3*Math.sqrt(Math.max(0,1-q*q)));if(w)b.rect(X-w,FL-35+y,w*2,1,w>2?0xf7d98c:0xc2784a);}
    drawFromAbove(r,mx,top,t);
  }else if(M==='stuck'){
    legs(r,x-d.dir*6,FL-14,t,{lift:1});body(r,x,FL+3,d.dir*45,{...opt,glow:.9+.5*pulse(t,9),stand:true,cut:FL});
    drawFromAbove(r,x,FL-66,t,20);
    fx.style(ADD);drawFromAbove(r,Math.round(x-d.dir*52),FL-6,t,22);for(let k=0;k<4;k++)fx.rect(Math.round(x-d.dir*(36+k*9))-3,FL-2,6,2,0xfff4cc,.35+.4*pulse(t-k*.2,9));   // or beside it
  }else if(M==='turn'){
    const deg=180;body(r,x,FL-28,deg,{...opt,glow:1.5});fx.style(ADD);
    for(let i=0;i<7;i++){const X=Math.round(x)-15+i*5,n=[26,44,58,70,54,48,24][i]+Math.round(Math.sin(t*11+i*2)*4);for(let j=0;j<n;j+=6)fx.rect(X,FL-58-j-5,i%3===0?2:1,5,j<18?0xfff4cc:0xf7d98c,.7*(1-j/n));}
    for(let i=0;i<9;i++){const q=(t*1.3+i*.37)%1;fx.rect(Math.round(x+Math.sin(i*2.4)*(8+q*14)),Math.round(FL-58-q*62),1,2,0xf7d98c,.9*(1-q));}
    for(let i=0;i<20;i++){const g=i/20*Math.PI*2;fx.rect(Math.round(x+Math.cos(g)*19),Math.round(FL-57+Math.sin(g)*2.5),2,1,0xfff4cc,.6);}
  }else if(M==='rise'||M==='high'||M==='won'){
    const bob=M==='high'?Math.round(Math.sin(t*3)):0,y=d.y+bob,sunk=M==='won'?Math.min(1,d.timer/1.2):0,low=y>FL-10;
    veil(r,x,y-28,.34*(1-sunk));legs(r,x,y-6,t,low?{}:{hang:1});
    body(r,x,y-BELL.tall/2+(low?-6:0)*(1-sunk),M==='won'&&sunk>.8?12:0,{...opt,glow:M==='won'?0:M==='rise'?1.5:1.1+.4*pulse(t,8)});
    if(M==='high')drawFromAbove(r,x,Math.round(y)-BELL.tall,t,42);
    if(d.move==='ring'&&M==='high')ringTell(r,x,d,t);
  }else{
    const tell=M==='tell',m=d.move,q=tell?1-Math.max(0,d.timer)/((BELL[m==='ring2'?'ring':m].tell)*(d.ease?1.3:1)):0;
    const press=tell&&(m==='ring'||m==='ring2')?Math.round(3*Math.min(1,q*2)):0,roll=M==='act'&&m==='roll',shake=tell&&q>.5&&Math.floor(t*30)%2?1:0;
    const walk=M==='back'?Math.floor(t*8)%2:0,swell=tell&&m==='orb'?1:0;
    veil(r,x,FL-34);
    if(roll){                                                        // over and over, along the ground
      const deg=(Math.floor(t*14)%8)*45*d.dir;body(r,x,FL+1,deg,{...opt,glow:1.3,rim:0xe65c3e,stand:true});
      fx.style(ADD);for(let k=1;k<5;k++)fx.rect(Math.round(x-d.dir*(26+k*9))-3,FL-6-(k*7)%30,8,1,0xff8a5c,.7-k*.12);
    }else{
      legs(r,x,FL-10+press-(tell&&m==='roll'?0:walk),t);
      body(r,x+shake,FL-37+press-walk-swell*2,tell&&m==='roll'?-d.dir*Math.round(q*2)*10:0,{...opt,glow:M==='struck'?1.5:M==='shift'||M==='close'?.4:tell?.7+.6*q:.55+.25*pulse(t,3),rim:tell&&m==='roll'?0xe65c3e:0});
      fx.style(ADD);if(M!=='struck')fx.rect(Math.round(x)-5,FL-65+press,8,1,0x9aa8a0,.7);   // the cold light on its crown: shut
    }
    if(tell){
      fx.style(ADD);
      if(m==='ring'||m==='ring2')ringTell(r,x,d,t,m==='ring2');
      if(m==='root'){const y=BELL.root.low,[a,b]=BELL.arena;for(let X=a+Math.floor(t*30)%12;X<b;X+=12)fx.rect(X,y,7,1,0xe65c3e,.3+.5*q);const s=d.dir>0?a+10:b-10;for(let k=0;k<3;k++)fx.star(s+(k-1)*10,Math.round(top)+22+Math.round(q*34),3,0xe65c3e,.5+.5*q,1);
        const bt=r.batch;bt.style(styles.leaf);for(let k=0;k<3;k++)bt.rect(s+(k-1)*10-2,0,4,Math.round(top+14+q*34),ROOT[1+k%2]);}
      if(m==='orb'){const R=3+Math.round(q*5);fx.rect(Math.round(x)-R,FL-68-R,R*2,R*2,0x7fe0d0,.5+.4*q);fx.star(Math.round(x),FL-68,4+Math.round(q*5),0xedfff8,.8,1);}
      if(m==='roll'){fx.star(Math.round(x+d.dir*26),FL-26,4+(Math.floor(t*16)%2)*3,0xe65c3e,.95,1);for(let k=0;k<4;k++)fx.rect(Math.round(x-d.dir*(18+k*6)),FL-2-(k+Math.floor(t*20))%4,3,1,0xb8a184,.6);}
    }
    // the second of two says so again before it comes (the balance bot: the first alone could be read as all there is)
    if(M==='act'&&d.again>0&&m==='ring2'&&d.again<.5)ringTell(r,x,d,t,false,1-d.again/.5);
    if(M==='act'&&d.again>0&&m==='orb'&&d.again<.4){const u=1-d.again/.4;fx.style(ADD);const R=2+Math.round(u*5);fx.rect(Math.round(x)-R,FL-68-R,R*2,R*2,0x7fe0d0,.5+.4*u);fx.star(Math.round(x),FL-68,4+Math.round(u*5),0xedfff8,.85,1);}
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
