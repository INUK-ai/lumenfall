// The works of the garden as they are seen (v4.6, docs/decisions/0036): the art bot's sizes, colours and beats. Blocks of
// two px, no outline, three or four tones of each stuff, lit from the upper left. What the wind can move shows dew
// (#c9ecd6, #e6fff0); gold stays with the light one carries. works.js has the rules and knows nothing of this.
import { styles } from './art.js';
import { RAFT, shut, isDry } from './works.js';

const BRONZE=[0x2b2019,0x523c2a,0x7a5b3e,0x8c735a],PATINA=[0x12302e,0x285850,0x3d7166,0x6ea692],PLANK=[0x3c2f26,0x594536,0x785e49,0x8c735a],CLOTH=[0x55655e,0x808b79,0xa6a58f],STONE=[0x17313a,0x30535b,0x5c7b7d];
const SAIL=[0x285850,0x3d7166,0x6ea692,0xa5d7bd];
const DEW=0xc9ecd6,PALE=0xe6fff0,FOAM=0x8eaa8a;
const BED={blend:'alpha',lit:false,z:.36},DEEP=[0x1a4248,0x163a41,0x112f37,0x0b252d],ADD={blend:'add',lit:false,z:0},WATER_FRONT={blend:'alpha',lit:false,z:.27};
// a wheel of any kind, once for each of its poses: 2 px blocks, each asked what it is; lit from the upper left
function poses(n,span,r,what){
  return Array.from({length:n},(_,k)=>{
    const a0=k*span/n,out=[];
    for(let y=-r;y<r;y+=2){let run=null;for(let x=-r;x<r;x+=2){
      const cx=x+1,cy=y+1,c=what(Math.hypot(cx,cy),Math.atan2(cy,cx)-a0,cx,cy);
      if(run&&run[4]===c)run[2]+=2;else{if(run&&run[4]!==null)out.push(run);run=[x,y,2,2,c];}
    }if(run&&run[4]!==null)out.push(run);}
    return out;
  });
}
const lit=(cx,cy)=>cx+cy<-5?2:cx+cy>6?0:1,turnOf=(a,m)=>((a%m)+m)%m;
/** Four sails, each bent the same way: a thing that waits for wind. */
const SAILS=poses(4,Math.PI/2,12,(d,a,cx,cy)=>{
  if(d<3)return BRONZE[cx+cy<0?3:1];if(d>11)return null;
  const q=turnOf(a+d*.085,Math.PI/2),w=(d<5?3:5.4)/d;
  return q<w?SAIL[Math.min(3,1+lit(cx,cy)-(q<w*.45?0:1))]:null;
});
/** Rim, six spokes, six cups. */
const MILL=poses(6,Math.PI/3,18,(d,a,cx,cy)=>{
  if(d<4)return BRONZE[cx+cy<0?3:1];const q=turnOf(a,Math.PI/3),m=Math.min(q,Math.PI/3-q);
  if(d>=12&&d<14.6)return BRONZE[lit(cx,cy)];
  if(d>=14.6&&d<17&&q<.34)return PATINA[1+(cx+cy<0?1:0)];
  return d<12&&m*d<1.6?BRONZE[lit(cx,cy)]:null;
});
const put=(b,list,x,y)=>{for(const [dx,dy,w,h,c] of list)b.rect(x+dx,y+dy,w,h,c);};
/** Which pose, and one breath of it while nothing turns: every 2.4 s the sails stir by one step and fall back. */
const poseOf=(turn,span,n)=>Math.floor(turnOf(turn,span)/span*n)%n;
export function drawVane(r,v,t,i,foot){
  const b=r.batch,fx=r.fx,spin=v.left>0,stir=!spin&&(t+i*.7)%2.4<.22;
  b.style(styles.slab);
  if(foot)b.rect(v.x-1,v.y,2,foot-v.y,BRONZE[1]),b.rect(v.x-3,foot-2,6,2,BRONZE[2]);
  else{b.rect(v.x-2,v.y-2,4,4,BRONZE[0]);}
  b.style(styles.pod);const k=(poseOf(v.turn,Math.PI/2,4)+(stir?1:0))%4;put(b,SAILS[k],v.x,v.y);
  const last=v.left<1,on=spin&&(!last||Math.floor(v.left/.15)%2===0);
  fx.style(ADD);
  for(let j=0;j<4;j+=spin?1:2){
    const a=(k/4+j)*Math.PI/2-.55,q=spin?on?.95:.3:.45;
    fx.rect(Math.round(v.x+Math.cos(a)*9)-1,Math.round(v.y+Math.sin(a)*9)-1,2,2,spin?PALE:DEW,q);
  }
  if(spin&&!last){const n=Math.floor(t*14);for(let j=0;j<5;j++){const a=n*.9+j*1.26;fx.rect(Math.round(v.x+Math.cos(a)*12),Math.round(v.y+Math.sin(a)*12),2,1,DEW,.35);}}
}
/** What it holds, told by dew: grains fly from the pinwheel to its shutter as it starts to turn. */
export function drawThread(r,v,s){
  const age=v.hold-v.left;if(v.left<=0||age>.75)return;
  const fx=r.fx,x1=s.x+s.w/2,y1=s.y-6;fx.style(ADD);
  for(let k=0;k<9;k++){
    const q=(age-k*.035)/.45;if(q<=0||q>=1)continue;const u=q*q*(3-2*q),lift=Math.sin(q*Math.PI)*Math.min(26,Math.abs(x1-v.x)*.12);
    fx.rect(Math.round(v.x+(x1-v.x)*u),Math.round(v.y+(y1-v.y)*u-lift+(k%3-1)*2),2,1,k%3?DEW:PALE,.8*(1-q*.4));
  }
}
/** A grille of verdigris that goes up into its hood; on the hood a stud for each pinwheel that holds it. */
export function drawShutter(r,s,vanes,t,dry=false){
  const b=r.batch,h=Math.round(s.h*(1-s.open)/2)*2,x=s.x;
  b.style(styles.slab);
  if(h>0){
    for(let i=0;i<4;i++){const X=x+1+i*4;b.rect(X,s.y,2,h,PATINA[i===0?3:2]);b.rect(X+1,s.y,1,h,PATINA[1]);}
    b.rect(x,s.y,1,h,BRONZE[1]);b.rect(x+15,s.y,1,h,BRONZE[0]);
    for(let y=s.y+h-14;y>s.y;y-=14)b.rect(x,y,16,2,BRONZE[1]);
    b.rect(x,s.y+h-4,16,2,BRONZE[2]);b.rect(x,s.y+h-2,16,2,BRONZE[0]);
  }
  b.rect(x-2,s.y-12,20,2,BRONZE[3]);b.rect(x-2,s.y-10,20,8,BRONZE[1]);b.rect(x-2,s.y-2,20,2,BRONZE[0]);b.rect(x-2,s.y-10,2,8,BRONZE[2]);
  const by=s.by||[],n=Math.max(1,by.length);
  for(let k=0;k<n;k++){
    const X=x+8-n*3+1+k*6,Y=s.y-8,v=by.length?vanes[by[k]]:null,on=!s.free&&!dry&&v&&v.left>0&&(v.left>.8||Math.floor(v.left/.13)%2===0);
    b.style(styles.slab);b.rect(X,Y,4,4,PATINA[1]);b.rect(X+1,Y+1,2,2,s.free?PATINA[3]:PATINA[0]);
    if(on){b.style(styles.spriteGlow);b.rect(X,Y,4,4,DEW);b.rect(X+1,Y+1,2,2,PALE);r.fx.style(ADD);r.fx.rect(X-2,Y-2,8,8,DEW,.22);r.fx.rect(X-1,Y-4,6,12,DEW,.12);}
  }
}
/** A wheel for water. Its hub breathes dew while the wind can still reach it; under water it is out. */
export function drawMill(r,v,A,t){
  const b=r.batch,under=A&&A.s<v.y-4,q=.5+.5*Math.sin(t*Math.PI*2/3.2),post=v.kind==='fill'?22:v.kind==='drain'?20:20;
  b.style(styles.slab);b.rect(v.x-6,v.y,2,post,BRONZE[1]);b.rect(v.x+4,v.y,2,post,BRONZE[0]);b.rect(v.x-8,v.y+post-2,16,2,BRONZE[2]);
  // what each does, by its pipe: one brings water up, one lets it down, one leads it away to the east
  if(v.kind==='fill'){b.rect(v.x-18,v.y-2,4,post+2,BRONZE[1]);b.rect(v.x-18,v.y-2,2,post+2,BRONZE[2]);b.rect(v.x-20,v.y-6,8,4,BRONZE[2]);b.rect(v.x-20,v.y-6,8,2,BRONZE[3]);}
  else if(v.kind==='drain'){b.rect(v.x+6,v.y+post-6,14,2,BRONZE[2]);b.rect(v.x+6,v.y+post-4,14,2,BRONZE[0]);b.rect(v.x+16,v.y+post-4,4,14,BRONZE[1]);b.rect(v.x+14,v.y+post+8,8,4,BRONZE[2]);}
  else{b.rect(v.x+6,v.y+post-6,40,2,BRONZE[2]);b.rect(v.x+6,v.y+post-4,40,4,BRONZE[1]);b.rect(v.x+44,v.y+post-8,4,10,BRONZE[2]);}
  b.style(styles.chime);const k=poseOf(v.turn,Math.PI/3,6);put(b,MILL[k],v.x,v.y);
  if(under){b.rect(v.x-2,v.y-2,4,4,PATINA[0]);return;}
  r.fx.style(ADD);r.fx.rect(v.x-2,v.y-2,4,4,DEW,.35+.4*q);r.fx.rect(v.x-1,v.y-1,2,2,PALE,.3+.4*q);
  if(v.left>0)for(let j=0;j<5;j++){const p=((1.1-v.left)*2.2+j*.2)%1;r.fx.rect(v.x-14+j*7,Math.round(v.y+8+p*20),2,2,j%2?FOAM:DEW,.7*(1-p));}
}
/** The raft: planks, a post, and a small sail that fills when the wind goes by. */
export function drawRaft(r,R,A,t,sail){
  const b=r.batch,x=Math.round(R.x),bob=A&&Math.abs(R.v)<20&&!R.held?Math.round(Math.sin(t*2.1)*.7):0,y=Math.round(R.y)+bob;
  b.style(styles.sprite);
  b.rect(x,y,RAFT.w,2,PLANK[3]);b.rect(x,y+2,RAFT.w,4,PLANK[2]);b.rect(x+2,y+6,RAFT.w-4,2,PLANK[0]);
  for(const [px,w] of [[10,2],[24,2],[38,2]])b.rect(x+px,y+2,w,4,PLANK[1]);
  for(const px of [6,46])b.rect(x+px,y,2,8,BRONZE[1]);b.rect(x,y+2,2,4,PLANK[1]);b.rect(x+RAFT.w-2,y+2,2,4,PLANK[0]);
  const d=sail>0?R.dir:1,mx=x+(d>0?4:RAFT.w-6);
  b.rect(mx,y-16,2,16,PLANK[1]);b.rect(mx,y-16,2,2,BRONZE[2]);
  if(sail>0){b.rect(d>0?mx+2:mx-10,y-14,10,2,CLOTH[2]);b.rect(d>0?mx+2:mx-10,y-12,10,4,CLOTH[1]);b.rect(d>0?mx+4:mx-10,y-8,8,2,CLOTH[1]);b.rect(d>0?mx+2:mx-8,y-6,8,2,CLOTH[0]);
    r.fx.style(ADD);r.fx.rect(d>0?mx+11:mx-10,y-13,1,7,DEW,.6);}
  else{b.rect(mx+2,y-14,6,2,CLOTH[2]);b.rect(mx+2,y-12,4,8,CLOTH[1]);b.rect(mx+6,y-12,2,6,CLOTH[0]);}
  r.fx.style(ADD);r.fx.rect(mx,y-18,2,2,DEW,.45);
  if(A&&Math.abs(R.v)>40){r.fx.style(ADD);const s=Math.sign(R.v),back=s>0?x:x+RAFT.w,n=Math.floor(t*20);for(let j=0;j<6;j++)r.fx.rect(back-s*(2+j*5+(n+j)%4),Math.round(A.s)-((n+j*3)%5),2,1,j%2?DEW:FOAM,.75-.1*j);r.fx.rect(s>0?x+RAFT.w-1:x,y,1,8,DEW,.5);}
}
/** Where water can stand in a basin: its columns without the stone in them, [x, w, top, foot]. */
export function basinOf(W){
  const A=W.water,xs=new Set([A.x0,A.x1]),B=W.blocks.filter(b=>b.x<A.x1&&b.x+b.w>A.x0),out=[];
  for(const b of B){xs.add(Math.max(A.x0,b.x));xs.add(Math.min(A.x1,b.x+b.w));}
  const X=[...xs].sort((a,b)=>a-b);
  for(let i=1;i<X.length;i++){
    let y=0;const x=X[i-1],w=X[i]-x,here=B.filter(b=>b.x<=x&&b.x+b.w>=x+w).sort((a,b)=>a.y-b.y);
    for(const b of here){if(b.y>y)out.push([x,w,y,b.y]);y=Math.max(y,b.y+b.h);}
    if(y<320)out.push([x,w,y,320]);
  }
  return out;
}
/** The water stands before the keeper and what has gone under: thin enough to see both by. */
export function drawWater(r,W,t){
  const A=W.water;if(!A)return;W.basin??=basinOf(W);
  const fx=r.fx,s=Math.round(A.s),c0=Math.floor(r.camera.x)-4,c1=c0+488,deep=s+Math.round((300-s)*.6),fast=A.v?1:0;
  fx.style(WATER_FRONT);
  for(const [x,w,y0,y1] of W.basin){
    if(y1<=s||x>c1||x+w<c0)continue;const top=Math.max(y0,s),mid=Math.max(top,Math.min(y1,deep));
    if(mid>top)fx.rect(x,top,w,mid-top,0x1d494e,.34);// (the deep begins in four steps, not at a line: the art bot)
    for(let k=0;k<4;k++){const yy=mid+k*4,hh=Math.min(k<3?4:1e3,y1-yy);if(hh>0)fx.rect(x,yy,w,hh,DEEP[k],[.34,.37,.4,.44][k]);}
    if(y0>=s)continue;
    // the face: a broken line of dew, a band that goes up and down by a px, and its light under it
    for(let X=Math.max(x,Math.floor(c0/8)*8);X<Math.min(x+w,c1);X+=8){
      const R=W.raft,k=X>>3,up=R&&X+8>R.x&&X<R.x+RAFT.w&&Math.abs(R.y+RAFT.ride-s)<3?2:Math.round(Math.sin(t*(2+fast*3)+k*.9)),W8=Math.min(8,x+w-X);
      fx.rect(X,s+1+up,W8,2,FOAM,.7);fx.rect(X,s+3+up,W8,1,0x47847c,.4);
      if((k*5+Math.floor(t*(3+fast*6)))%4)fx.rect(X,s+up,W8,1,DEW,.85);
    }
    if(A.drift)for(let j=0;j<Math.ceil(w/34);j++){                       // which way it runs
      const X=x+w-((t*58+j*34)%w);fx.rect(Math.round(X),s+7+(j*7)%14,4,1,FOAM,.4);if(j%2)fx.rect(Math.round(X)+9,s-1,2,1,DEW,.7);
    }
  }
}
/** The wind has come back to the keeper in the air: three grains of dew go round them until it is used or the ground is met. */
export function drawWindBack(r,x,y,t){
  r.fx.style(ADD);const n=Math.floor(t*15);
  for(let k=0;k<3;k++){const a=(n+k*5)%15/15*Math.PI*2,X=Math.round(x+Math.cos(a)*11),Y=Math.round(y+Math.sin(a)*5);r.fx.rect(X-1,Y-1,2,2,PALE,.9);r.fx.rect(X-2,Y-2,4,4,DEW,.3);}
  r.fx.rect(x-5,y-8,10,16,DEW,.12);
}
/** Everything that stands behind the keeper. */
export function drawWorks(r,W,t){
  // over drowned thorns the stream is thick: nothing in it is to be feared any more
  if(W.water&&W.water.drift){r.fx.style(BED);r.fx.rect(W.water.x0,Math.round(W.water.s)+2,W.water.x1-W.water.x0,60,0x12363c,.78);}
  for(const s of W.shutters){drawShutter(r,s,W.vanes,t,isDry(W,s));for(const i of s.free||isDry(W,s)?[]:s.by||[])drawThread(r,W.vanes[i],s);}
  for(let i=0;i<W.vanes.length;i++)drawVane(r,W.vanes[i],t,i,W.vanes[i].y>240?272:0);
  for(const v of W.wheels)drawMill(r,v,W.water,t);
  if(W.raft)drawRaft(r,W.raft,W.water,t,Math.abs(W.raft.v)>90?1:0);
}
export { shut };
