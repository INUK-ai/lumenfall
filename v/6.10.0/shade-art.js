// The light that is laid down, as it is seen (v6.8, docs/decisions/0069): how far it goes and where it is stopped, the roots that grow where it is
// not, the cloth that stops it, the stilt-walkers and the nest birds, the mother of the cold nests. dark.js and nest.js have the rules and
// know nothing of this. Everything is moulded in the grain of the other creatures (mould.js); only light is light.
import { styles } from './art.js';
import { S, RX, RY } from './grow.js';
import { DARK } from './dark.js';
import { NEST } from './nest.js';
import { ell, cap, limb, poly, cutBy, lathe, mould as mouldOf, coarse, hash } from './mould.js';
import { LINEN, PALE } from './shade-kit.js';
import { HAZE, STONE, BRONZE, TIMBER, IVORY, MOSS } from './ramps.js';
import { rampFrom, makeStyle } from './engine/pixelcore.js';

/** They take little of a lamp that stands under them, or they turn to chalk beside it. */
const BEAST=makeStyle({z:.35,occ:0,emis:0,emisGI:null,outline:null,shade:'flat',receive:.16}),ROOTS=makeStyle({z:.404,occ:0,emis:0,emisGI:null,outline:null,shade:'flat',receive:.6});
const BIND=makeStyle({z:.34,occ:0,emis:0,emisGI:null,outline:null,shade:'flat',receive:.5});
/** Whoever holds it up against themselves is not burnt white by it. */
const HOLDS=makeStyle({z:.35,occ:0,emis:0,emisGI:null,outline:null,shade:'flat',receive:.045});
const GOLDEN=0xffe6ad,WARM=0xe8c788,CORE=0xfff6dc,AMBER=[0x88551c,0xd67010,0xf9bf59,0xfee183,0xfff6dc];
const DUSK=rampFrom([0x0f141c,0x1d2230,0x2f3546,0x4a4d5c,0x6e705d],9),DOWN=rampFrom([0x2f3835,0x5c6159,0x8f8c78,0xcbc5a7,0xeae3c5],10),ASH=rampFrom([0x17242a,0x2b3f46,0x4c6468,0x829b91,0xa9b8a8],9);
const ADD={blend:'add',lit:false,z:0},AIR={blend:'add',lit:false,z:.6},BEHIND={blend:'add',lit:false,z:.36},VEIL={blend:'alpha',lit:false,z:.5};
const mould=P=>mouldOf(P.map(p=>Array.isArray(p[0])?[p[0].flat(9),...p.slice(1)]:p));
const KEEP=new Map(),kept=(name,fn)=>(...a)=>{const k=name+a.join();let m=KEEP.get(k);if(!m)KEEP.set(k,m=fn(...a));return m;};
const rnd=s=>{let q=Math.imul(s|0,2654435761)>>>0||1;return (a=0,b=1)=>{q=Math.imul(q^q>>>15,2246822519)>>>0;q^=q>>>13;return a+(q>>>0)/4294967296*(b-a);};};
const beam=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const v=(y-y0)/(y1-y0)*2-1;return [0,v,Math.sqrt(Math.max(0,1-v*v)),(x-x0)/(x1-x0),v];}});
const rod=(x0,y0,x1,y1)=>({b:[x0,y0,x1,y1],at(x,y){if(x<x0||x>x1||y<y0||y>y1)return null;const u=(x-x0)/(x1-x0)*2-1;return [u,0,Math.sqrt(Math.max(0,1-u*u)),u,(y-y0)/(y1-y0)];}});
/** A moulded thing, its middle at x and its foot at y (units), dx and dy px from there. */
export function put(b,m,x,y,{dx=0,dy=0,flip=false,style=BEAST,to=m.h,ink=null}={}){
  const B=b.raw,R=m.runs,left=RX(x)+dx-m.w/2,top=RY(y)+dy-m.h;let glow=false;b.style(style);
  for(let k=0;k<R.length;k+=5){if(R[k+1]>=to)continue;if(R[k+4]){glow=true;continue;}B.rect(flip?left+m.w-R[k]-R[k+2]:left+R[k],top+R[k+1],R[k+2],1,ink??R[k+3]);}
  if(!glow)return;b.style(styles.spriteGlow);
  for(let k=0;k<R.length;k+=5)if(R[k+4]&&R[k+1]<to)B.rect(flip?left+m.w-R[k]-R[k+2]:left+R[k],top+R[k+1],R[k+2],1,R[k+3]);
}

// ---- how far the light goes: a pool on what stands behind, in two whole steps, with the shadows cut out of it row by row
const ROWS=2/S;export const cutL=new Float64Array(64),cutR=new Float64Array(64);
/** The shadow a box throws on one row is one stretch (what lies behind a box, seen from a point, has no hollows). @returns how many stretches */
export function shadowsOn(lx,ly,y,R,rects){
  const dy=y-ly;let n=0;
  for(const [rx,ry,rw,rh] of rects){
    if(rx>lx+R||rx+rw<lx-R)continue;
    let s0=(ry-ly)/dy,s1=(ry+rh-ly)/dy;if(s0>s1){const q=s0;s0=s1;s1=q;}if(s1<=1e-4||s0>=1)continue;s0=Math.max(1e-4,s0);s1=Math.min(1,s1);
    const a=rx-lx,b=rx+rw-lx,l=Math.min(a/s0,a/s1),r=Math.max(b/s0,b/s1);if(r<-R||l>R||n>=64)continue;
    let i=n++;while(i>0&&cutL[i-1]>l){cutL[i]=cutL[i-1];cutR[i]=cutR[i-1];i--;}cutL[i]=l;cutR[i]=r;
  }
  return n;
}
const on2=v=>Math.round(v*S/2)*2/S;
function pool(r,lx,ly,k,rects){
  const fx=r.fx;fx.style(AIR);
  for(const [R,a,w] of POOL){
    const y0=Math.max(8,Math.floor((ly-R)/ROWS)*ROWS),y1=Math.min(320,ly+R);
    for(let y=y0;y<y1;y+=ROWS){
      // (the rim is worn, in strokes two rows high: a clean circle reads as a thing drawn over the picture)
      const m=y+ROWS/2+.013,d=m-ly,row=Math.floor(y/ROWS/2),Q=R-hash(row,w,3)*w;if(Math.abs(d)>=Q)continue;const half=Math.sqrt(Q*Q-d*d),off=(hash(row,w,9)-.5)*w*.8,n=shadowsOn(lx,ly,m,R,rects);let x=Math.max(-R,-half+off);const end=Math.min(R,half+off);
      for(let i=0;i<=n&&x<end;i++){const to=i<n?Math.min(end,cutL[i]):end;if(to-x>1){const p=on2(lx+x),q=on2(lx+to);if(q>p)fx.part(p,y,q-p,ROWS,GLOW,a*k);}if(i<n)x=Math.max(x,cutR[i]);}
    }
  }
}
const GLOW=0xf2c680,POOL=[[DARK.reach,.058,4],[DARK.reach*.8,.030,8],[DARK.reach*.58,.034,8],[DARK.reach*.36,.040,6]];
const LAMP_LIGHT={x:0,y:0,color:[1,.78,.46],intensity:.95,radius:DARK.reach,kind:'point',important:true,name:'laid'},CARRIED={...LAMP_LIGHT,intensity:.55,name:'carried'},TAKEN={...LAMP_LIGHT,intensity:.16,name:'taken'};

// ---- roots. A bed is moulded once, whole, in three ages, and shown cell by cell as it has grown
const aged=new WeakMap();
function bedArt(D,b,i){
  let A=aged.get(b);if(A)return A;
  const W=Math.round(b.w*S),H=Math.round(b.h*S),r=rnd(i*97+b.x*3+b.y),c=DARK.cell*S,ages=[];
  for(const [fat,n,hang] of [[.55,.6,.4],[.8,.8,.7],[1,1,1]]){
    const P=[],q=rnd(i*97+b.x*3+b.y);
    if(b.leaf){
      // one that bears while it is looked at: a stem, and leaves as broad as a hand's breadth laid flat along it; shut, they are buds
      const pts=[];for(let x=0;x<=W;x+=8)pts.push([x-W/2,9+Math.sin(x*.11+b.x)*1.5]);P.push([limb(pts,2.6*fat+.5),TIMBER,.2,.8]);
      const m=Math.max(4,Math.round(W/9));for(let k=0;k<m;k++){const x=(k+.5)/m*W-W/2,d=k&1?1:-1,l=(9+q(0,3))*fat,low=k%3===2;P.push([ell(x+d*l*.3,low?11:5.4+q(-.6,.6),l,low?3.6*fat:4.4*fat,d*(low?.5:.12)),MOSS,low?.2:.4,low?.62:1,{steps:4,tex:(nx,ny,nz,u,v)=>Math.abs(v)<.16?-1:0}]);}
      if(fat===1)P.push([beam(-W/2+2,1,W/2-2,3),MOSS,.86,1,{flat:1}]);
    }else if(b.great){
      // one so old that no lantern moves it: two or three trunks of it, ringed and dark, wound round each other
      const tall=b.h>=b.w,L=tall?H:W,T=tall?W:H,m=Math.max(2,Math.round(T/11));for(const back of [1,0])for(let k=0;k<m;k++){const o=(k+.5)/m*T,p0=k*2.4+back*1.6,pts=[];for(let u=-4;u<=L+4;u+=7){const v=Math.max(4,Math.min(T-4,o+Math.sin(u*.062+p0)*T*.26));pts.push(tall?[v-W/2,u]:[u-W/2,v]);}
        P.push([limb(pts,(back?5:6.6)*fat+.5),TIMBER,back?0:.14,back?.4:.86,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>Math.floor((tall?y:x)+400)%9<1.6?-2:hash(Math.floor(x/3),Math.floor(y/3),k)<.1?1:0}]);}
      if(fat>.6)for(let u=8;u<L-6;u+=15)P.push([ell(tall?q(-T*.3,T*.3):u-W/2,tall?u:T/2+q(-T*.3,T*.3),2.6,2.2),BRONZE,.3,.8]);
    }else if(b.ledge){
      // one that bears: three strands laid along each other, trodden flat on top, fine ends that hang
      for(let k=0;k<3;k++){const pts=[],f=.05+q(0,.03),o=q(0,6);for(let x=0;x<=W;x+=9)pts.push([x-W/2,5.2+k*1.6+Math.sin(x*f+o+k*2.1)*(1.6+k*.8)]);P.push([limb(pts,(3.6-k*.5)*fat+.5),PALE,k===2?.05:.16,k===0?.86:.62]);}
      for(let x=5+q(0,6);x<W-3;x+=8+q(0,7)){const l=(6+q(0,13))*hang,d=q(-2.5,2.5);P.push([limb([[x-W/2,8],[x-W/2+d,8+l*.6],[x-W/2+d*.4,9+l]],1.7*fat,.9),PALE,.05,.46]);}
      if(fat===1)P.push([beam(-W/2+1,1,W/2-1,3),PALE,.86,1,{flat:1}]);
    }else if(b.den){
      // over a nest: they come up on both sides and close above it like the ribs of a basket
      const arch=(k,m,back)=>{const s=1-(k+.5)/m*.92,pts=[],o=q(0,6),lean=q(-.10,.10);for(let u=0;u<=12;u++){const a=Math.PI*(1-u/12),cx=Math.cos(a),sy=Math.sin(a);pts.push([Math.sign(cx)*Math.abs(cx)**.62*(W/2-3)*(.35+.65*s)+lean*H*sy+Math.sin(u*1.3+o)*1.3,H+2-sy**.62*(H-4)*s+Math.sin(u*1.7+o)*1.2]);}
        P.push([limb(pts,(back?3:4.2)*fat+.4),PALE,back?0:.14,back?.32:.52+.26*s,{tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor(x/3),Math.floor(y/3),k)<.12?-1:0}]);},m=Math.max(3,Math.round(7*n));
      for(let k=0;k<m;k++)arch(k+.5,m+1,true);for(let k=m-1;k>=0;k--)arch(k,m,false);
      if(fat>.6)for(const u of [-.62,-.28,.06,.4,.7]){const x=u*W/2;P.push([limb([[x*1.1,H],[x+q(-5,5),H*.55],[x*.72+q(-4,4),6+Math.abs(u)*8]],2.4*fat,1.4),PALE,.1,.72]);}
    }else{
      // one that bars: as many as fit, up and down and through each other, and thinner ones across
      const tall=b.h>=b.w,L=tall?H:W,T=tall?W:H,m=Math.max(2,Math.round(T/9*n)),line=(k,back)=>{const o=(k+.5)/m*T,f=.028+q(0,.03),p0=q(0,6),A=T/m*.75,pts=[];for(let u=-3;u<=L+3;u+=11){const v=Math.max(3,Math.min(T-3,o+Math.sin(u*f+p0)*A));pts.push(tall?[v-W/2,u]:[u-W/2,v]);}
        P.push([limb(pts,(back?2.7:3.9)*fat+.4),PALE,back?0:.12,back?.34:.7,{tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor(x/3),Math.floor(y/3),k)<.12?-1:0}]);};
      for(let k=0;k<m;k++)line(k,true);for(let k=0;k<m;k++)line(k,false);
      for(let u=14;u<L-8;u+=22+q(0,16)){const pts=tall?[[-W/2+2,u],[0,u+q(-7,7)],[W/2-2,u+q(-5,5)]]:[[u-W/2,2],[u-W/2+q(-7,7),H/2],[u-W/2+q(-5,5),H-2]];if(fat>.6)P.push([limb(pts,2.2*fat),PALE,.16,.82]);}
    }
    // moulded with its corner at (-W/2, 0): the moulder wants what it draws over its foot
    const lift=p=>Array.isArray(p[0])?[p[0].map(up),...p.slice(1)]:[up(p[0]),...p.slice(1)],D0=H+28,up=s=>({b:[s.b[0],s.b[1]-D0,s.b[2],s.b[3]-D0],at:(x,y)=>s.at(x,y+D0)});
    const m=coarse(mould(P.map(lift))),cells=Array.from({length:b.nx*b.ny},()=>[]);
    for(let k=0;k<m.runs.length;k+=5){
      let x=m.runs[k]-m.w/2+W/2,left=m.runs[k+2];const y=m.runs[k+1]-m.h+D0,j=Math.max(0,Math.min(b.ny-1,Math.floor(y/c)));
      while(left>0){const ci=Math.max(0,Math.min(b.nx-1,Math.floor((x+.01)/c))),end=ci===b.nx-1?1e9:Math.round((ci+1)*c),w=Math.min(left,Math.max(1,end-x));cells[j*b.nx+ci].push(x,y,w,m.runs[k+3]);x+=w;left-=w;}
    }
    ages.push(cells);
  }
  // drawn back: only the ends of them are left, curled up where they come out. Of one that bore, one thread that sags: nobody takes it for a
  // floor, and it says where there was one (or, with buds on it, where there will be)
  const ends=[],sag=Math.min(11,W*.17),thread=x=>Math.round((4+Math.sin(Math.min(1,x/W)*Math.PI)*sag)/2)*2,bud=b.leaf?12:19,off=Math.round(r(3,7));for(let k=0;k<b.nx*b.ny;k++){const i=k%b.nx,j=k/b.nx|0,e=[];if(b.ledge){
      if(!j)for(let x=Math.round(i*c/2)*2;x<Math.round((i+1)*c/2)*2&&x<W;x+=2){const y=thread(x),K=b.leaf?TIMBER:PALE;e.push(x,y,2,K[2],x,y+1,2,K[1]);
        if((x-off%2-off+bud*9)%bud<2&&x>3&&x<W-5)if(b.leaf)e.push(x-1,y+2,4,MOSS[1],x-1,y+3,4,MOSS[2],x-1,y+4,4,MOSS[2],x-1,y+5,4,MOSS[1],x,y+6,2,MOSS[1],x,y+7,2,MOSS[0]);else e.push(x,y+2,2,K[1],x,y+3,2,K[1],x+1,y+4,2,K[1],x+1,y+5,2,K[0]);}
    }else if(b.den?j===b.ny-1&&(i===0||i===b.nx-1):b.h>=b.w?j===0||j===b.ny-1:i===0||i===b.nx-1){const x=Math.round((i+.5)*c+r(-2,2)),y=Math.round(b.h>=b.w?(j?H-4:2):(j+.5)*c);e.push(x-1,y,4,PALE[3],x-1,y+1,2,PALE[2],x+1,y+2,2,PALE[1],x-1,y+3,2,PALE[1]);}ends.push(e);}
  aged.set(b,A={ages,ends});return A;
}
function drawBed(b0,D,b,i,t){
  const A=bedArt(D,b,i),B=b0.raw,X=RX(b.x),Y=RY(b.y);b0.style(ROOTS);
  for(let n=0;n<b.g.length;n++){
    const g=b.g[n],R=g<.2?A.ends[n]:A.ages[g<.5?0:g<.9?1:2][n];
    for(let k=0;k<R.length;k+=4)B.rect(X+R[k],Y+R[k+1],R[k+2],1,R[k+3]);
  }
}
/** What holds her: roots drawn over her as she sits, one after the other. n: how many have come over. */
const bindArt=kept('bind',n=>{const P=[],q=rnd(53);for(let k=0;k<n;k++){const [x0,y0,x1,y1,x2,y2]=[[-46,2,-14,-28,40,-12],[46,2,18,-36,-34,-16],[-46,-6,2,-16,46,-2],[-40,2,-30,-40,-4,-46],[42,2,40,-34,22,-44]][k],pts=[];
  for(let u=0;u<=10;u++){const v=u/10,a=(1-v)*(1-v),b=2*v*(1-v),c=v*v;pts.push([a*x0+b*x1+c*x2+q(-1.2,1.2),a*y0+b*y1+c*y2+q(-1.2,1.2)]);}
  P.push([limb(pts,5,2.4),TIMBER,0,.3],[limb(pts.map(([x,y])=>[x,y-1.2]),3.8,1.8),k&1?TIMBER:PALE,.3,1,{tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor(x/3),Math.floor(y/3),k)<.12?-1:0}]);for(const u of [3,7]){const [x,y]=pts[u];P.push([limb([[x,y],[x+q(-4,4),y+6],[x+q(-5,5),y+11]],1.7,.8),PALE,.1,.6]);}}
  return coarse(mould(P));});
/** The roots that shut her room while she fights. k: how far they have come. */
const curtainArt=kept('curtain',()=>{const P=[],q=rnd(71);for(let k=0;k<6;k++){const pts=[];for(let u=0;u<=344;u+=14)pts.push([-13+k*5.2+Math.sin(u*.03+k*1.7)*4,u-344]);P.push([limb(pts,k%2?4:2.8),k%2?PALE:TIMBER,.05,k%2?.62:.6]);}for(let u=20;u<330;u+=34)P.push([limb([[-14,u-344],[0,u-338+q(-6,6)],[14,u-346]],2.2),PALE,.1,.66]);return coarse(mould(P));});

// ---- cloth that hangs in the way of the light
const clothArt=kept('cloth',(h,sway,stand)=>{
  const w=stand?15:12,s={b:[-w/2-3,-h,w/2+3,0],at(x,y){const v=(y+h)/h,m=Math.sin(v*1.6)*sway;if(v<0||v>1)return null;const u=(x-m)/(w/2+v*1.6);if(Math.abs(u)>=1||y>-1-((Math.floor((x+40)/3)*7)%3)*1.6)return null;return [Math.sin(u*7+1)*.8,-.2,.6,u,v];}};
  const P=[[s,LINEN,.16,.84,{steps:4,tex:(nx,ny,nz,u,v)=>v<.12?1:v>.93?-2:0}]];
  if(stand)P.unshift([rod(-11,-h-2,-8.6,0),TIMBER,.1,.8],[rod(8.6,-h-2,11,0),TIMBER,.05,.6]);
  P.push([beam(-(stand?13:8),-h-4,stand?13:8,-h),TIMBER,.2,1]);return coarse(mould(P));
});
// ---- the stilt-walker: a shell as flat as a table, a face that looks down, and legs as long as a wall
export const walker=kept('walker',(frame,stone,h)=>{
  const H=h*S,top=-H,R=stone?ASH:DOWN,C=stone?ASH:LINEN,E=stone?ASH:TIMBER,y=top+17,a=frame/8*Math.PI*2,far=[],near=[];
  // four legs, the knee out and high, as a heron's; the two of the far side darker
  for(const [k,hip,knee,foot,back] of [[0,-7,-15,-9,1],[1,6,14,8,1],[2,-9,-20,-15,0],[3,8,18,13,0]]){
    const g=a+[0,Math.PI,Math.PI,0][k],q=stone?[.3,-.2,0,.3][k]:Math.sin(g),up=stone?0:Math.max(0,Math.cos(g)),fx=foot+q*7,fy=-up*8,kx=knee+q*3,ky=y+(fy-y)*(.4-up*.06),L=back?far:near;
    L.push([limb([[hip,y+4],[kx,ky],[fx,fy-2]],back?2.6:3.4,back?1.7:2.1),E,back?.02:.16,back?.36:.82],[ell(kx,ky,back?2.9:3.7,back?2.9:3.7),E,back?.08:.26,back?.4:.9],[[cap(fx,fy-1.6,fx+5,fy-1.4,1.6,1),cap(fx,fy-1.6,fx-3,fy-1.4,1.5,1)],E,.1,back?.36:.7]);
  }
  // a shawl thrown over it: it falls from under the shell, longest behind, in rags
  const shawl={b:[-19,top+5,14,top+32],at(x,yy){const u=(x+2.5)/16,v=(yy-top-6)/(24-Math.abs(u)*7+((Math.floor((x+40)/4)*5)%3)*2.4-u*3);if(Math.abs(u)>1||v<0||v>1)return null;return [Math.sin(u*9)*.75,-.1,.66,u,v];}};
  const head=(x,Y)=>[[limb([[x-13,Y-5],[x-6,Y-6]],4.6,4),R,.06,.4],[limb([[x+3,Y],[x+8,Y+6],[x+10.5,Y+14]],3,1.3),BRONZE,.1,.62],[ell(x,Y-2,7,7.4,.2),R,.18,.86,{steps:4}],
    ...(stone?[[limb([[x-.6,Y-2],[x+1.6,Y-1.2],[x+3.8,Y-2]],1),[0x17242a],0,1,{flat:1}]]:[[ell(x+1.6,Y-2.4,2.6,3),[0x0f141c],0,1,{flat:1}],[ell(x+2,Y-2.4,1.5,1.5),[GOLDEN],0,1,{flat:1,glow:1}]])];
  const bob=stone?4:Math.round(Math.sin(a*2)*1);
  return coarse(mould([...far,[ell(-1,y+1,15,12),C,.02,.42],[shawl,C,.08,.74],...near,...head(15,top+20+bob),
    // what it carries on its back is flat, and one can stand on it
    [poly([-19,top+4,19,top+4,14,top+11,-14,top+11],[-.1,.35,.8]),stone?STONE:TIMBER,.08,.46],[beam(-19,top,19,top+6),stone?STONE:TIMBER,.4,1,{steps:3,tex:(nx,ny,nz,u,v,x)=>hash(Math.floor((x+40)/6),2,3)<.25?-1:0}],[beam(-19,top,19,top+2),stone?STONE:PALE,.88,1,{flat:1}]]));
});
// ---- the nest bird: a small round thing with a long tail, that wants a light for its nest
export const nestBird=kept('bird',(pose,look)=>{
  const body=(x,y,a)=>[[ell(x-9,y+4,9,2.6,a+.35),DUSK,.3,.8],[ell(x,y,8,6.6,a),DOWN,.16,.86,{steps:4,tex:(nx,ny,nz,u,v)=>v>.1&&u>-.3&&(Math.floor((u+2)*4)&1)?-1:0}]],head=(x,y)=>[[ell(x,y,5,4.8),DOWN,.4,1],[poly([x+3.6,y-1.4,x+9,y+1,x+3.6,y+2.4]),BRONZE,.5,.9],[ell(x+1.6,y-.6,1.5,1.7),[0x0f141c],0,1,{flat:1}],[limb([[x-1,y-4],[x-3,y-8]],1.2,.8),DUSK,.5,1],[limb([[x+1,y-4],[x,y-9]],1.2,.8),DUSK,.5,1]];
  if(pose>=2){const u=[-9,-2,7,0][pose-2];return coarse(mould([[limb([[0,-13],[-7,-13+u*.8],[-15,-12+u*1.5]],4.4,1.6),DUSK,.12,.5],...body(0,-11,-.1),...head(9,-14),[limb([[1,-13],[-5,-14+u],[-14,-13+u*1.9]],5,1.8),DUSK,.3,.95,{tex:(nx,ny,nz,u,v)=>u>.7?-1:0}]]));}
  return coarse(mould([[limb([[-1,-5],[-1.5,0]],1.2),BRONZE,.3,.6],[limb([[3,-5],[3,0]],1.2),BRONZE,.3,.8],...body(0,-10-pose,-.35),[ell(-2,-10-pose,6.6,4.2,-.4),DUSK,.3,.9,{tex:(nx,ny,nz,u,v)=>u<-.3?-1:0}],...head(6+look,-18-pose)]));
});
const perchArt=kept('perch',h=>coarse(mould([[limb([[0,0],[-1.5,-h*.4],[1.5,-h*.75],[0,-h]],3.2,2.2),TIMBER,.08,.7],[limb([[-13,-h-1],[0,-h+1],[13,-h-2]],2.2,1.6),TIMBER,.3,.95],[limb([[-6,0],[0,-7],[6,0]],2),TIMBER,.1,.6]])));
/** A nest gone cold. w px wide; `cords`: it hangs, by so much of a cord. */
export const nestArt=kept('nest',(w,cords,warm)=>{const P=[],q=rnd(w*7+3),h=Math.round(w*.42);if(cords)for(const x of [-w*.4,w*.4])P.push([limb([[x,-h*.6],[x*.5,-h-cords*.55],[x*.2,-h-cords]],1.3,1.1),TIMBER,.1,.6]);
  P.push([ell(0,-h*.92,w*.42,h*.26),warm?[0x6e3a28,0xb86b42,0xffc782]:[0x0f141c,0x1d2230],.1,.9,{flat:warm?0:1,glow:warm?1:0}]);
  for(let k=0;k<Math.round(w*.8);k++){const u=q(-1,1),v=q(0,1),x=u*w/2*(1-v*.42),y=-h*.95+v*h*.9,l=q(6,13),a=q(-.35,.35)+(u*.5)*(1-v);P.push([cap(x-Math.cos(a)*l/2,y-Math.sin(a)*l/2,x+Math.cos(a)*l/2,y+Math.sin(a)*l/2,1.7,1),k%4===0?PALE:TIMBER,.1+.3*(1-v),.5+.4*(1-v)]);}
  return coarse(mould(P));});

// ---- the mother. A cloak of feathers, a smooth face, and twigs she has worn so long that they have grown on
const FACE=(x,y,a,eye)=>{const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+u*c-v*s,y+u*s+v*c],e=(u,v,rx,ry)=>ell(...at(u,v),rx,ry,a);
  const twig=(u,v,l,b)=>limb([at(u,v),at(u+b*.5,v-l*.55),at(u+b,v-l)],1.9,.9),out=[[[twig(-6,-9,15,-7),twig(-2,-11,19,-2),twig(3,-11,17,4),twig(7,-8,12,8)],TIMBER,.25,.95],[[twig(-4,-15,8,-7),twig(5,-16,8,7)],TIMBER,.2,.8]];
  out.push([e(0,0,12.5,13.5),DOWN,.2,.72,{steps:4}],[e(1.5,1,9.4,10.8),IVORY,.35,1,{steps:4}],[poly([...at(1,4),...at(6.5,5),...at(3,11)].flat()),BRONZE,.3,.7]);
  for(const u of [-3,6])if(eye===0)out.push([limb([at(u-2.4,-.6),at(u,.6),at(u+2.4,-.6)],1),[0x2f3546],0,1,{flat:1}]);else{out.push([e(u,-1,3.2,eye===2?4:3.4),[0x0f141c],0,1,{flat:1}],[e(u+.4,-1.4,1.5,eye===2?2:1.5),[eye===2?GOLDEN:WARM],0,1,{flat:1,glow:1}]);}
  return out;};
const plumes=(nx,ny,nz,u,v)=>{const k=Math.floor((v+1)*4+(u*1.4));return (k&1?-1:0)+(v>.55?-1:0);};
/** A wing: from the shoulder (x, y), opened by a (0 straight up, π/2 out to the side, π down), l long; its far edge is in long feathers. */
const wing=(x,y,a,l,back,bend=.5)=>{const out=[],n=6,sx=Math.sin(a),cy=-Math.cos(a),ex=x+sx*l*.52,ey=y+cy*l*.52,R=back?[.04,.5]:[.2,.95];
  for(let k=n-1;k>=0;k--){const b=a+bend*(k/(n-1))*1.35,o=k/(n-1),fx=ex+(x-ex)*o*.8,fy=ey+(y-ey)*o*.8,L=l*(.62-.16*o);out.push([limb([[fx,fy],[fx+Math.sin(b)*L*.55,fy-Math.cos(b)*L*.55],[fx+Math.sin(b+bend*.12)*L,fy-Math.cos(b+bend*.12)*L]],5.6,2.1),DUSK,R[0]+.06*(k%2),R[1]*(.6+.1*(k%2))]);}
  out.push([limb([[x,y],[(x+ex)/2,(y+ey)/2-2],[ex,ey]],8.4,5),DOWN,back?.04:.16,back?.36:.78,{tex:plumes}]);return out;};
/** What lies round her neck: long pale feathers, the shawl of somebody who has sat up many nights. */
const ruff=(x,y,a,open=1)=>{const out=[];for(let k=0;k<9;k++){const q=(k-4)/4,b=Math.PI+a-q*1.15*open,l=17-Math.abs(q)*4+(k&1)*3;out.push(limb([[x+q*9,y+7-Math.abs(q)*3],[x+q*9+Math.sin(b)*l,y+7-Math.cos(b)*l]],4.2,1.7));}return [[out.filter((_,k)=>k&1),DOWN,.12,.56],[out.filter((_,k)=>!(k&1)),DOWN,.26,.86]];};
/** Three long feathers of her tail, that follow her. */
const train=(x,y,a,l,bend=0)=>[-.3,0,.3].map((d,k)=>[limb([[x,y],[x+Math.sin(a+d)*l*.5,y-Math.cos(a+d)*l*.5],[x+Math.sin(a+d+bend)*l*(k===1?1.25:1),y-Math.cos(a+d+bend)*l*(k===1?1.25:1)]],4.8,1.8),DUSK,k===1?.24:.1,k===1?.9:.66]);
const GROW=1.3,grown=P=>P.map(p=>{const up=s=>({b:s.b.map(v=>v*GROW),at:(x,y)=>s.at(x/GROW,y/GROW)}),a=Array.isArray(p[0])?p[0].flat(9).map(up):up(p[0]);return [a,...p.slice(1)];});
/** pose: fly0..fly3, draw, dive, skid, nest, startle, sleep. In the air her middle is at (0, -52); sitting, her foot is at 0. */
export const motherArt=kept('mother',(pose,eye)=>{
  const y=-40,trunk=(rx,ry,a=0,yy=y)=>[ell(0,yy,rx,ry,a),DOWN,.08,.66,{steps:5,tex:plumes}];
  const F={fly0:[.55,-.2],fly1:[1.15,.25],fly2:[1.95,.5],fly3:[1.5,.1]}[pose];let P;
  if(F)P=[...train(-6,y+10,Math.PI*1.16,30,F[1]*.3),...wing(-5,y-4,-F[0],62,true,-.55-F[1]*.2),trunk(14,18,.12),...wing(5,y-4,F[0],64,false,.55+F[1]*.2),...ruff(6,y-15,.08),...FACE(6,y-19,.08,eye)];
  else if(pose==='draw')P=[...train(-3,y+12,Math.PI*1.04,28),...wing(-8,y-4,-.42,64,true,-.34),trunk(14,19),...wing(10,y-3,.46,64,false,.34),...ruff(4,y-13,.2,.8),...FACE(4,y-17,.2,eye)];
  else if(pose==='dive')P=[...train(-1,y-12,-.06,34),...wing(-7,y-2,-.5,60,true,.14),trunk(12,19,0),...wing(8,y-2,.5,60,false,-.14),[[limb([[-6,y+12],[-12,y+20],[-11,y+31]],2.6,1),limb([[8,y+12],[15,y+19],[15,y+31]],2.6,1)],BRONZE,.2,.8],...ruff(1,y-3,Math.PI,.5),...FACE(1,y+12,.06,eye)];
  else if(pose==='skid')P=[...wing(-8,-20,-1.62,58,true,-.24),...train(-16,-12,Math.PI*1.44,28),[ell(-1,-16,21,14,.06),DOWN,.08,.7,{steps:5,tex:plumes}],...wing(4,-20,1.7,54,false,.2),...ruff(12,-21,-.1,.9),...FACE(13,-26,.16,eye)];
  else if(pose==='bound')                                                // held down: bent over, both wings half out and pushing
    P=[...train(-18,-7,Math.PI*1.40,24),...wing(-13,-18,-1.12,46,true,-.30),[ell(0,-14,27,15),DOWN,.06,.6,{steps:5,tex:plumes}],[ell(-12,-12,16,11,.5),DUSK,.12,.7,{steps:4,tex:plumes}],...wing(13,-17,1.16,46,false,.30),...ruff(8,-24,.16,1.1),...FACE(10,-27,.24,eye)];
  else{
    // she sits: a heap of feathers with the wings laid round it
    const up=pose==='startle'?9:pose==='sleep'?-7:0;
    P=[...train(-18,-9,Math.PI*1.38,26),...(pose==='startle'?wing(-14,-22,-.95,50,true,-.5):[]),[ell(0,-17,27,18+up*.3),DOWN,.06,.62,{steps:5,tex:plumes}],
      [ell(-12,-15,17,13.5,.5),DUSK,.12,.74,{steps:4,tex:plumes}],...(pose==='startle'?wing(12,-22,.95,50,false,.5):[[ell(16,-12,14,11,-.5),DUSK,.2,.9,{steps:4,tex:plumes}]]),
      ...ruff(6,-31-up,pose==='sleep'?.2:0,1.1),...FACE(7,-35-up,pose==='sleep'?.3:0,eye)];
  }
  return coarse(mouldOf(grown(P)));
});
const featherArt=kept('feather',k=>coarse(mould([[{b:[-5,-26,5,-4],at(x,y){const v=(y+26)/22,w=4.4*Math.sin(Math.min(1,v*1.1)*Math.PI*.92+.12);if(v<0||v>1||Math.abs(x)>w)return null;return [x/w*.7,-.2,.7,x/w,v];}},DUSK,.3,1,{tex:(nx,ny,nz,u,v)=>Math.abs(u)<.2?2:(Math.floor(v*7)&1)?-1:0}],[poly([-1.6,-6,1.6,-6,0,0]),IVORY,.6,1]])));

export const lampArt=kept('laid',()=>mould([[lathe(0,-6,0,q=>4.2+q*1.6),BRONZE,.1,.85],[ell(0,-10,5.2,5.6),AMBER,.3,1,{steps:4,glow:1}],[rod(-.8,-15,.8,-5),BRONZE,.1,.4],[lathe(0,-19,-14,q=>1.6+q*4.4),BRONZE,.2,1],[cutBy(ell(0,-21,3.4,3.4),ell(0,-21,2,2)),BRONZE,.3,.9]]));

/** All that lives by the light, and how far it goes. o: {room, shut (the roots of her room), note, rects (what stops light, or null)} */
export function drawShade(r,W,L,t,{room,shut=0,rects,open=true}){
  const D=W&&W.dark,b=r.batch,fx=r.fx,c0=r.camera.x-40,c1=c0+560,seen=(x,w=30)=>x+w>c0&&x-w<c1;
  if(rects&&L.on&&(room.shade||!L.held)){pool(r,L.x,L.y,(L.held?.62:1)*(room.shade?1:.7)*(1+.04*Math.sin(t*5.1)),rects);const g=L.held?CARRIED:L.by?TAKEN:LAMP_LIGHT;g.x=L.x;g.y=L.y;r.addLight(g);}
  if(shut>0&&room.nest)put(b,curtainArt(),room.nest.arena[1]+12,274,{style:styles.slab,to:Math.round(344*shut)});
  // where a way out is not open before the light has come: it is grown over, from the floor to the roof
  for(const d of room.doors||[])if(d.work==='dawnwell:light'&&d.side==='left'&&!open)put(b,curtainArt(),9,274,{style:styles.slab});
  if(!D)return;
  for(let i=0;i<D.beds.length;i++){const q=D.beds[i];q.den=!!room.nest&&i<room.nest.nests.length;if((q.at!==undefined&&q.at!==D.stage||D.stage>=q.till)&&q.g.every(g=>g<.05))continue;if(q.x+q.w>c0&&q.x<c1)drawBed(b,D,q,i,t);}
  for(const [x,y,w,h] of W.veils||[])if(seen(x)){const stand=!room.platforms.some(p=>p.y+p.h===y&&p.x<=x&&p.x+p.w>=x+w);put(b,clothArt(Math.round(h*S),Math.round(Math.sin(t*.9+x)*1.2),stand),x+w/2,y+h,{style:BEAST});}
  for(const w of D.walkers)if(seen(w.x)){
    const f=w.stone||w.turn>0?0:Math.floor(w.phase*7)%8,shiver=w.stone&&!D.done&&w.dark>.12?Math.round(Math.sin(t*50)):0;
    put(b,walker(f,w.stone?1:0,w.h),w.x,w.y,{dx:shiver,flip:w.dir<0,style:BEAST});}
  for(const q of D.birds){
    if(seen(q.x)){put(b,perchArt(Math.round((272-q.y)*S)),q.x,272,{style:styles.prop});}
    const [nx,ny]=q.nest;if(seen(nx)){const hangs=ny<100;put(b,nestArt(34,hangs?Math.round((ny-10)*S):0,0),nx,ny+12,{style:styles.prop});}
    if(!seen(q.px))continue;const sits=q.state==='perch'||q.state==='notice'||q.state==='nest';
    put(b,nestBird(sits?(q.state==='notice'?1:Math.floor(t*.7+q.x)%4===0?1:0):2+Math.floor(t*11)%4,sits&&q.state==='perch'&&Math.floor(t*.5+q.x)%3===0?-2:0),q.px,q.py+(sits?0:6),{flip:q.state==='perch'?L.x<q.px:q.face<0});
    if(q.state==='notice'){fx.style(ADD);fx.part(q.px-1,q.py-24,2,6,GOLDEN,.9);fx.part(q.px-1,q.py-16,2,2,GOLDEN,.9);}
  }
}
/** The lantern where it stands, flies or is carried, and the thread it hangs by when it is nearly out of reach. */
export function drawLaid(r,L,t,k=null){
  const b=r.batch,fx=r.fx;put(b,lampArt(),L.x,L.y+DARK.rest,{style:BEAST});
  fx.style(ADD);const f=.8+.2*Math.sin(t*9);fx.part(L.x-7,L.y-1,14,2,WARM,.16*f);fx.part(L.x-1,L.y-7,2,14,WARM,.16*f);fx.part(L.x-2,L.y-3,4,4,CORE,.5*f);
  if(L.back)for(let i=1;i<5;i++)fx.part(L.x-(L.vx||0)*i,L.y,2,2,GOLDEN,.5-.1*i);
  if(!k)return;const d=Math.hypot(k[0]-L.x,k[1]-L.y),q=(d/L.tether-.72)/.28;if(q<=0)return;
  for(let i=1,n=Math.floor(d/9);i<n;i++)if((i+Math.floor(t*10))%3)fx.part(L.x+(k[0]-L.x)*i/n,L.y+(k[1]-L.y)*i/n,2,2,GOLDEN,.5*q);
}
/** Her, and what falls from her. */
export function drawMother(r,M,t,{warm=-1,lamp}){
  const b=r.batch,fx=r.fx,D=M.def,s=M.state;
  for(let i=0;i<D.nests.length;i++){const [x,y]=D.nests[i],on=warm>=0&&i===M.nest;put(b,nestArt(74,0,on?1:0),x,y+2,{style:styles.prop});
    if(on){fx.style(ADD);for(let k=0;k<6;k++){const q=(t*.35+k/6)%1;fx.part(x-20+((k*17)%40),y-18-q*34,2,2,k%2?GOLDEN:WARM,.7*(1-q));}WARMTH.x=x;WARMTH.y=y-22;r.addLight(WARMTH);}}
  const sits=s==='nest'||s==='startle'||s==='bound'||s==='warm'||s==='sleep';
  let pose=sits?s==='startle'?'startle':s==='bound'&&!(M.over&&M.t>3)?'bound':s==='sleep'||s==='warm'?'sleep':'nest':s==='dive'?'dive':s==='skid'?'skid':s==='draw'&&M.t>.12?'draw':s==='shake'?'shake'+(Math.floor(t*22)&1):'fly'+Math.floor((M.t+t)*(s==='rise'?11:8)%4);
  if(s==='shake')pose='fly'+(Math.floor(t*20)%4);
  const eye=s==='sleep'||s==='warm'?0:s==='bound'?M.over?(M.t%2.4<1.6?1:0):2:s==='draw'||s==='dive'||s==='startle'?2:1,quake=s==='draw'&&M.t>.3||s==='shake'?Math.round(Math.sin(t*60)):0;
  const x=M.x,y=sits?(s==='sleep'?M.y+20:M.y+14-8):s==='skid'?M.y+14:M.y,breath=sits&&s!=='startle'?Math.round(Math.sin(t*1.8)*.8+.4):0;
  if(s==='sleep'){b.style(styles.prop);put(b,nestArt(58,Math.round((M.y-6)*S),0),x,M.y+24,{style:styles.prop});}
  put(b,motherArt(pose,eye),x,y,{style:lamp&&lamp.by===M?HOLDS:BEAST,dx:quake,dy:(sits||pose==='skid'?0:52)-breath,flip:M.face<0});
  if(s==='startle'||s==='bound'){const n=s==='bound'?M.over?5:Math.max(1,5-Math.max(0,Math.floor((M.t-NEST.bound+.5)*10))):Math.min(4,Math.floor(M.t*9)),strain=s==='bound'&&!M.over&&M.t%.8<.16?Math.round(Math.sin(t*60)):0;if(n>0)put(b,bindArt(n),M.x,M.y+14,{dx:strain,style:BIND});}
  // where she will come down is seen before she does
  if(s==='draw'&&M.aim){const q=Math.min(1,M.t/.5);fx.style(BEHIND);for(let i=1;i<9;i++)if((i+Math.floor(t*14))%2)fx.part(x+(M.aim[0]-x)*i/9,M.y+(M.aim[1]-M.y)*i/9,2,2,0xeae3c5,.8*q);}
  if(s==='dive'){fx.style(BEHIND);for(const d of [-9,0,9])fx.band(x+d,M.y-6,x+d-M.vx*.09,M.y-6-M.vy*.09,2,1,0xcbc5a7,.32);}
  for(const f of M.feathers){
    const wait=f.t<=NEST.feather.warn,wob=wait?Math.round(Math.sin(f.t*26)*2):0;
    if(wait){fx.style(BEHIND);const q=f.t/NEST.feather.warn;for(let yy=f.y+14;yy<f.ground-4;yy+=12)fx.part(f.x-1,yy,2,4,0xcbc5a7,.13+.2*q);fx.part(f.x-7,f.ground-2,14,2,0xcbc5a7,.25+.3*q);}
    put(b,featherArt(0),f.x,f.y+(wait?0:2),{dx:wob});
  }
}
const WARMTH={x:0,y:0,color:[1,.72,.4],radius:90,intensity:1.1,kind:'point',important:true,name:'nest-warm'};
