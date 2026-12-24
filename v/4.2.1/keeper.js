// The keeper of the garden's light as it is drawn (v4.2): a slender pilgrim in a low hood, petals over the shoulders, a
// long skirt and a ribbon that trail, a lantern in the hand. The rig (art.js `explorer`: gait, crouch, cuts, reach) says
// where everything is; this file says what it looks like. It is drawn the way the garden's walls are (measured beside
// them): no outline, clusters of two px and more, edges in steps like cut stone, three tones to a cloth, lit from the
// upper left whichever way the keeper faces. The hood and the mantle are pixel maps, one for each kind of pose; the
// skirt, the ribbon, the arms and the legs are laid in blocks between the rig's joints.
import { contactShadow, Z } from './engine/pixelcore.js';

/** The keeper's cloth, dark to light: the skirt's three tones, then the hood's three. Also in the garden's palette (art.js). */
export const KEEPER_RAMP=[0x203c45,0x2f5558,0x426f68,0x55655e,0x808b79,0xadb099];
const IV1=1,IV2=2,IV3=3,SK1=4,SK2=5,SK3=6,DARK=7,FAR=8,RIB=9,BRZ=10,BRD=11,EYE=12,PET=12;
const COLOR=[0,KEEPER_RAMP[5],KEEPER_RAMP[4],KEEPER_RAMP[3],KEEPER_RAMP[2],KEEPER_RAMP[1],KEEPER_RAMP[0],0x0c181e,0x172526,0x91593f,0x937843,0x5a4b30,0xf2c27a,KEEPER_RAMP[5],KEEPER_RAMP[4],KEEPER_RAMP[3]];
// at night the lantern is all the light there is and hangs a hand away: the same cloth, two steps deeper, or it washes out
const DEEP=COLOR.map((c,i)=>i===DARK?0x04080b:i===FAR?0x0a1114:i===EYE?c:(i<=IV3?[[16,.38],[8,.48],[0,.72]]:i>PET?[[16,.29],[8,.38],[0,.58]]:[[16,.48],[8,.56],[0,.68]]).reduce((a,[q,m])=>a|Math.round((c>>q&255)*m)<<q,0));
const W=72,H=66,OX=36,OY=54,G=new Uint8Array(W*H);
// '#' cloth lit by its place, 'b' the brim, 'k' the dark under it, 'e' the eye. Drawn facing right; [map, column and row of the neck]
const HEADS={
  level:[['....####...','....####...','..#######..','..#######..','########bbb','######kkkkb','######kkekk','######kkekk','#####kkkkk.','.####kkkk..','..###kk....'],4,10],
  down:[['...####....','...#####...','.########..','.########..','.########bb','########kkkb','.######kkkkk','.######kkkek','..####kkkkek','...###kkkkk.','....##kkk...'],5,10],
  up:[['..####.....','..######...','.########..','.########bb','#######kkkk','######kkkek','######kkkek','#####kkkkkk','#####kkkk..','..###kkk...','...##k.....'],4,10],
  front:[['...####....','...####....','..#######..','.########..','.########b.','.##kkkkkkb.','.##kekkekb.','.##kekkekb.','.###kkkkk..','..###kkk...','....kkk....'],5,10],
};
const MANTLES={
  hang:[['..########...','..########...','.##########..','.##########..','.#########...','.##.######...','.##..##......'],6],
  stream:[['.....########','...##########','...##########','############.','############.','.###.######..','......####...'],9],
  puff:[['.##..#####...','.##########..','############.','############.','.##.#######..','.....####....'],6],
  close:[['..#######....','..########...','..########...','..########...','..########...','..###.####...','..###.###....','...#...##....'],5],
};
const S={hx:0,hv:0,lift:0,lv:0,rx:0,ry:-1,rl:5,t:0,head:HEADS.level,hh:0,mantle:MANTLES.hang,mh:0,f:1,cut:false};
const A=new Float64Array(2),B=new Float64Array(2),N=new Float64Array(2),WA=new Float64Array(2),TIP=new Int32Array(2),BOX=new Float64Array(4);
/** The hood's highest point behind (where the bud of the last story opens), root-relative px. */
export const hoodTip=TIP;

const put=(x,y,w,h,c)=>{const x1=Math.min(W,x+OX+w),y1=Math.min(H,y+OY+h);for(let j=Math.max(0,y+OY);j<y1;j++)for(let i=Math.max(0,x+OX);i<x1;i++)G[j*W+i]=c;};
/** A limb two px thick from (x0, y0) to (x1, y1). */
function limb(x0,y0,x1,y1,c){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
  for(let i=0;i<=n;i++)put(Math.round(x0+(x1-x0)*i/n)-1,Math.round(y0+(y1-y0)*i/n)-1,2,2,c);
}
function mapped(rows,col,row,x,y,f,split){
  for(let j=0;j<rows.length;j++){
    const s=rows[j],Y=y+j-row;
    for(let i=0;i<s.length;i++){
      const ch=s[i];if(ch==='.')continue;
      const X=f>0?x+i-col:x-(i-col),q=(f>0?i:s.length-1-i)/(s.length-1);    // q: how far from the light
      put(X,Y,1,1,ch==='#'?(q<split?IV1:IV2):ch==='b'?(f>0?IV3:IV2):ch==='e'?EYE:DARK);
    }
  }
}
/** Once per tick, after the rig has its pose. What hangs is kept in screen space: turned about, it swings through. */
export function tickKeeper(E,dt,vx,vy,o){
  const st=E.states.state,k=Math.min(1,Math.abs(vx)/150),f=E.R.pose.turn<0?-1:1,air=st==='rise'||st==='apex'||st==='fall';
  S.t+=dt;S.f=f;S.cut=!!o.cut;
  const sway=k<.1&&!air?Math.sin(S.t*1.1)*.9:0;                       // standing, the hem breathes
  const want=sway-(o.dash?14:air?8:13)*Math.sign(vx)*(o.dash?1:k)-f*(3*(1-k)+Math.max(0,E.R.pose.bow)*(o.dash?0:o.cut?13:7)-(o.hurt?9:0)),up=o.dash?0:air?(vy>60?Math.min(7,vy/36):0):3*k;
  S.hv+=(want-S.hx)*190*dt;S.hv*=Math.pow(.0012,dt);S.hx+=S.hv*dt*4;
  if(Math.abs(S.hx)>16){S.hx=16*Math.sign(S.hx);S.hv=0;}              // the cloth is only so long: turned about in mid cut it swung out to twice the keeper's height
  S.lv+=(up-S.lift)*150*dt;S.lv*=Math.pow(.002,dt);S.lift+=S.lv*dt*4;
  // the ribbon: down behind at rest, straight back with speed, up in a fall
  const rx=-f*.55*(1-k)-Math.sign(vx)*k*1.1,ry=k*-.05+(1-k)*1-(vy>60?Math.min(1.9,vy/110):0)+(vy<-60?.7:0),e=Math.min(1,dt*9);
  S.rx+=((o.hurt?f*.9:rx)-S.rx)*e;S.ry+=((o.hurt?-.35:ry)-S.ry)*e;S.rl+=((o.dash?16:air?11:5+8*k)-S.rl)*e;
  // which drawing: held at least four ticks, so nothing flickers between two
  const bow=E.R.pose.bow,front=Math.abs(E.R.pose.turn)<.6;
  const head=o.dash?HEADS.down:front?HEADS.front:bow>.27?HEADS.down:bow<-.1||(st==='rise'&&bow<.12)?HEADS.up:HEADS.level;
  if(head!==S.head&&(S.hh<=0||o.dash||head===HEADS.front)){S.head=head;S.hh=4;}else S.hh--;
  const mantle=o.hurt?MANTLES.puff:o.dash||(k>.6&&!air)?MANTLES.stream:st==='fall'?MANTLES.puff:st==='rise'?MANTLES.close:MANTLES.hang;
  if(mantle!==S.mantle&&(S.mh<=0||o.hurt)){S.mantle=mantle;S.mh=4;}else S.mh--;
}
/** Put down somewhere new: everything hangs still. */
export function resetKeeper(facing){S.hx=-3*facing;S.hv=S.lift=S.lv=0;S.rx=-.55*facing;S.ry=1;S.rl=5;S.head=HEADS.level;S.mantle=MANTLES.hang;S.hh=S.mh=0;S.f=facing;}

function skirt(x0,y0,x2,y2,w0,w1,wm){
  const x1=x0+(x2-x0)*.3,y1=y0+(y2-y0)*.55,n=Math.max(4,Math.round((Math.hypot(x1-x0,y1-y0)+Math.hypot(x2-x1,y2-y1))/2));
  for(let i=0;i<=n;i++){
    const s=i/n,a=(1-s)*(1-s),b=2*s*(1-s),c=s*s,x=a*x0+b*x1+c*x2,y=a*y0+b*y1+c*y2,dx=(1-s)*(x1-x0)+s*(x2-x1),dy=(1-s)*(y1-y0)+s*(y2-y1);
    const w=Math.round(w0+(w1-w0)*s+Math.sin(s*3.1)*wm),flat=Math.abs(dx)>Math.abs(dy)*1.15,m=Math.round(w*.45),d=Math.round(w*.8);
    if(flat){const X=Math.round(x)-1,Y=Math.round(y-w*.5);put(X,Y,3,m,SK1);put(X,Y+m,3,d-m,SK2);put(X,Y+d,3,w-d,SK3);}
    else{const X=Math.round(x-w*.5),Y=Math.round(y)-1;put(X,Y,m,3,SK1);put(X+m,Y,d-m,3,SK2);put(X+d,Y,w-d,3,SK3);}
  }
}
/** An arm (v4.2.1): the dress's own sleeve, wider at the cuff, and a gloved hand at (x1, y1). It comes out from under the
 *  petals. Drawn in the petals' cloth it read as the mantle itself growing an arm (the player). */
function arm(x0,y0,x1,y1,c,d,g){
  const L=Math.hypot(x1-x0,y1-y0)||1,k=Math.max(0,L-2)/L,dx=(x1-x0)*k,dy=(y1-y0)*k,flat=Math.abs(dx)>=Math.abs(dy),n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2));
  for(let i=0;i<=n;i++){
    const s=i/n,X=Math.round(x0+dx*s)-1,Y=Math.round(y0+dy*s)-1,w=s>.55?4:3;
    if(flat){put(X,Y,2,w-1,c);put(X,Y+w-1,2,1,d);}else{put(X,Y,w-1,2,c);put(X+w-1,Y,1,2,d);}
  }
  put(Math.round(x1)-1,Math.round(y1)-1,2,2,g);
}
/** The petals lie over a lifted arm as far as the elbow and hang from it. */
function drape(x0,y0,x1,y1){
  const n=5;
  for(let i=0;i<=n;i++){const s=i/n*.5,X=Math.round(x0+(x1-x0)*s)-1,Y=Math.round(y0+(y1-y0)*s)-2,h=5-(i>>1);put(X,Y,2,h-1,i<3?PET+IV1:PET+IV2);put(X,Y+h-1,2,1,PET+IV3);}
}
/** The keeper into the little frame G. */
function paint(E){
  const R=E.R,J=R.J,P=R.pose,f=S.f,ll=R.dims.ll,run=E.states.state==='run';
  G.fill(0);
  R.at(J.neckU+Math.sin(J.bow)*3.6,J.neckV+Math.cos(J.bow)*3.6,N);R.at(J.hipU+.4,J.hipV+4.4,WA);
  const nx=Math.round(N[0]),ny=Math.round(N[1]),wx=WA[0],wy=WA[1];
  // the ribbon, two strands
  for(let q=0;q<2;q++){
    const L=S.rl*(q?.72:1),d=Math.hypot(S.rx,S.ry)||1,ux=S.rx/d,uy=S.ry/d;
    for(let i=0;i<=L;i+=1){const wv=Math.sin(S.t*9-i*.55+q*1.9)*Math.min(1.6,i*.16),x=nx-f*3+ux*i-uy*(wv+(q?2:0)),y=ny+uy*i+Math.abs(ux)*(wv+(q?3:0));put(Math.round(x/2)*2,Math.round(y),2,q?1:2,RIB);}
  }
  // the legs: standing they show ahead of the skirt, which hangs back
  const ahead=P.legs==='free'?1:run?1.5:2.6;
  for(let i=1;i>=0;i--){
    const hu=J.hipU+.6,hv=J.hipV,fu=J.footU[i]+ahead,fv=J.footV[i],du=fu-hu,dv=fv-hv,D=Math.hypot(du,dv)||1,h=Math.sqrt(Math.max(0,ll*ll-D*D/4));
    R.at(hu,hv,A);R.at((hu+fu)/2-dv/D*h,(hv+fv)/2+du/D*h,B);
    const kx=B[0],ky=B[1],c=i?FAR:DARK;limb(A[0],A[1],kx,ky,c);R.at(fu,fv,B);limb(kx,ky,B[0],B[1],c);
    const X=Math.round(B[0]),Y=Math.min(-2,Math.round(B[1])-1);put(f>0?X-1:X-2,Y,3,1,c);put(f>0?X-1:X-3,Y+1,4,1,c);
  }
  const k=Math.min(1,Math.abs(S.hx)/14),hemY=Math.min(-2,-2-S.lift);
  skirt(wx-f*.5,wy-1,wx+S.hx,P.air>2?Math.min(wy+13-S.lift,-1):hemY,7,10-5*k,1.6*k);
  // the arm with the lantern, the petals over it, the hood, the free arm
  R.at(J.handU[1],J.handV[1],A);arm(nx+f*2,ny+6,A[0],A[1],SK1,SK3,BRZ);
  const M=S.mantle;mapped(M[0],M[1],0,nx,ny+2,f,.56);
  for(let y=ny+2+OY;y<ny+11+OY;y++)for(let x=nx+OX-9;x<nx+OX+10;x++){const i=y*W+x;if(G[i]>=IV1&&G[i]<=IV3)G[i]+=PET;}   // the petals are ink of their own: by night they stand back from the hood
  put(f>0?nx:nx-3,ny+1,4,1,BRZ);put(f>0?nx-2:nx+1,ny+1,2,1,IV3);
  const T=S.head;mapped(T[0],T[1],T[2],nx,ny,f,.58);
  if(P.blink)for(let i=0;i<G.length;i++)if(G[i]===EYE)G[i]=DARK;
  if(P.hands[0]===P.hands[0]){R.at(J.handU[0],J.handV[0],A);arm(nx,ny+5,A[0],A[1],SK1,SK3,BRZ);drape(nx-f,ny+5,A[0],A[1]);}
  TIP[0]=nx-f;TIP[1]=ny-11;
}
/** Draw the keeper at the rig's drawn root. @param {any} glow the style of the eye @param {boolean} night by lantern light only */
export function drawKeeper(r,E,glow,night=false){
  paint(E);const ink=night?DEEP:COLOR;
  const b=r.batch,X=Math.round(E.x)-OX,Y=Math.round(E.y)-OY;let x0=W,y0=H,x1=0,y1=0;
  b.style(E.R.styles.fig);
  for(let y=0;y<H;y++)for(let x=0;x<W;){
    const c=G[y*W+x];let n=1;while(x+n<W&&G[y*W+x+n]===c)n++;
    if(c&&c!==EYE)b.rect(X+x,Y+y,n,1,ink[c]);
    if(c){if(x<x0)x0=x;if(x+n>x1)x1=x+n;if(y<y0)y0=y;y1=y+1;}
    x+=n;
  }
  b.style(glow);for(let i=0;i<G.length;i++)if(G[i]===EYE)b.rect(X+i%W,Y+(i/W|0),1,1,COLOR[EYE]);
  BOX[0]=X+x0;BOX[1]=Y+y0;BOX[2]=x1-x0;BOX[3]=y1-y0;
  const air=E.R.pose.air>0?Math.round(E.R.pose.air):0;
  contactShadow(r.fx,Math.round(E.x),Math.round(E.y)+air,15,Z.HERO+.004,air);
}
/** The box drawn last, world px [x, y, w, h]. */
export const keeperBox=()=>BOX;
