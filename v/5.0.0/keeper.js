// The keeper of the garden's light as it is drawn (v4.2): a slender pilgrim in a low hood, petals over the shoulders, a
// long skirt and a ribbon that trail, a lantern in the hand. The rig (art.js `explorer`: gait, crouch, cuts, reach) says
// where everything is; this file says what it looks like. It is drawn the way the garden's walls are (measured beside
// them): no outline, clusters of two px and more, edges in steps like cut stone, three tones to a cloth, lit from the
// upper left whichever way the keeper faces. The hood and the mantle are pixel maps, one for each kind of pose; the
// skirt, the ribbon, the arms and the legs are laid in blocks between the rig's joints.
import { contactShadow, Z } from './engine/pixelcore.js';
import { createFigure } from './figure.js';

/** The keeper's cloth, dark to light: the skirt's three tones, then the hood's three. Also in the garden's palette (art.js). */
export const KEEPER_RAMP=[0x203c45,0x2f5558,0x426f68,0x55655e,0x808b79,0xadb099];
const IV1=1,IV2=2,IV3=3,SK1=4,SK2=5,SK3=6,DARK=7,FAR=8,RIB=9,BRZ=10,BRD=11,EYE=12,PET=12;
const COLOR=[0,KEEPER_RAMP[5],KEEPER_RAMP[4],KEEPER_RAMP[3],KEEPER_RAMP[2],KEEPER_RAMP[1],KEEPER_RAMP[0],0x0c181e,0x172526,0x91593f,0x937843,0x5a4b30,0xf2c27a,KEEPER_RAMP[5],KEEPER_RAMP[4],KEEPER_RAMP[3]];
// at night the lantern is all the light there is and hangs a hand away: the same cloth, two steps deeper, or it washes out
const DEEP=COLOR.map((c,i)=>i===DARK?0x04080b:i===FAR?0x0a1114:i===EYE?c:(i<=IV3?[[16,.38],[8,.48],[0,.72]]:i>PET?[[16,.29],[8,.38],[0,.58]]:[[16,.48],[8,.56],[0,.68]]).reduce((a,[q,m])=>a|Math.round((c>>q&255)*m)<<q,0));
const W=72,H=66,OX=36,OY=54,{G,BOX,put,limb,arm,emit}=createFigure(W,H,OX,OY);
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
const S={hx:0,hv:0,lift:0,lv:0,wide:10,wave:0,vy:0,air:false,rx:0,ry:-1,rl:5,t:0,head:HEADS.level,hh:0,mantle:MANTLES.hang,mh:0,f:1,cut:false};
const A=new Float64Array(2),B=new Float64Array(2),N=new Float64Array(2),WA=new Float64Array(2),TIP=new Int32Array(2);
/** The hood's highest point behind (where the bud of the last story opens), root-relative px. */
export const hoodTip=TIP;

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
  // (v4.5) at a run it hung out behind like a board and hid the stride: it trails half as far now, and each step knocks it
  const step=st==='run'&&!o.dash?Math.cos((E.states.phase||0)*Math.PI*4+.6)*k:0;
  const want=sway-(o.dash?19:air?6:7.5+3*step)*Math.sign(vx)*(o.dash?1:k)-f*(3*(1-k)+Math.max(0,E.R.pose.bow)*(o.dash?0:o.cut?9:4)-(o.hurt?9:0));
  // off the ground it ends above the feet: drawn in on the way up, opening where the leap hangs, filled by the fall
  const up=o.dash?0:o.glide?4.5:air?(vy>60?Math.min(7,3.5+vy/70):vy<-60?3:4):2.5*k+1.2*step,wide=o.dash?7:o.glide?10:air?(vy>60?12:vy<-120?8:11):10-1.5*k+1.5*step;
  if(o.dash&&!S.dash){S.wide=13;S.hv-=26*Math.sign(vx);}S.dash=!!o.dash;      // (v4.9) thrown open by the first step of the dash, then drawn out long behind
  S.wide+=(wide-S.wide)*Math.min(1,dt*10);S.wave+=((st==='run'||o.dash?k:air?.5:0)-S.wave)*Math.min(1,dt*8);
  S.hv+=(want-S.hx)*120*dt;S.hv*=Math.pow(1e-7,dt);S.hx+=S.hv*dt*4;
  // (v4.5) wings beaten in the air: the hem is thrown up and open
  if(air&&vy<S.vy-150&&S.air){S.lv+=22;S.wide+=3;}S.vy=vy;S.air=air;
  const far=o.cut?11:o.dash?21:16;if(Math.abs(S.hx)>far){S.hx=far*Math.sign(S.hx);S.hv=0;}              // the cloth is only so long: turned about in mid cut it swung out to twice the keeper's height
  S.lv+=(up-S.lift)*150*dt;S.lv*=Math.pow(.002,dt);S.lift+=S.lv*dt*4;
  // the ribbon: down behind at rest, straight back with speed, up in a fall
  const rx=-f*.55*(1-k)-Math.sign(vx)*k*1.1,ry=k*-.05+(1-k)*1-(vy>60?Math.min(1.9,vy/110):0)+(vy<-60?.7:0),e=Math.min(1,dt*9);
  S.rx+=((o.hurt?f*.9:rx)-S.rx)*e;S.ry+=((o.hurt?-.35:ry)-S.ry)*e;S.rl+=((o.dash?20:air?11:5+8*k+3*step)-S.rl)*e;
  // which drawing: held at least four ticks, so nothing flickers between two
  const bow=E.R.pose.bow,front=Math.abs(E.R.pose.turn)<.4;
  const head=o.dash?HEADS.down:front?HEADS.front:bow>.27?HEADS.down:bow<-.1||(st==='rise'&&bow<.12)?HEADS.up:HEADS.level;
  if(head!==S.head&&(S.hh<=0||o.dash||head===HEADS.front)){S.head=head;S.hh=front?2:4;}else S.hh--;
  const mantle=o.hurt?MANTLES.puff:o.dash||(k>.6&&!air)?MANTLES.stream:st==='fall'?MANTLES.puff:st==='rise'?MANTLES.close:MANTLES.hang;
  if(mantle!==S.mantle&&(S.mh<=0||o.hurt)){S.mantle=mantle;S.mh=4;}else S.mh--;
}
/** Put down somewhere new: everything hangs still. */
export function resetKeeper(facing){S.hx=-3*facing;S.hv=S.lift=S.lv=S.wave=S.vy=0;S.air=false;S.wide=10;S.rx=-.55*facing;S.ry=1;S.rl=5;S.head=HEADS.level;S.mantle=MANTLES.hang;S.hh=S.mh=0;S.f=facing;}

function skirt(x0,y0,x2,y2,w0,w1,wm){
  const x1=x0+(x2-x0)*.3,y1=y0+(y2-y0)*.55,n=Math.max(4,Math.round((Math.hypot(x1-x0,y1-y0)+Math.hypot(x2-x1,y2-y1))/2));
  for(let i=0;i<=n;i++){
    const s=i/n,a=(1-s)*(1-s),b=2*s*(1-s),c=s*s,wv=S.wave?Math.sin(S.t*15-s*4)*s*1.3*S.wave:0,x=a*x0+b*x1+c*x2+(y2-y0>9?wv:0),y=a*y0+b*y1+c*y2+(y2-y0>9?0:wv),dx=(1-s)*(x1-x0)+s*(x2-x1),dy=(1-s)*(y1-y0)+s*(y2-y1);
    const w=Math.round(w0+(w1-w0)*s+Math.sin(s*3.1)*wm),flat=Math.abs(dx)>Math.abs(dy)*1.6,m=Math.round(w*.45),d=Math.round(w*(S.f<0?.92:.8));   // (facing left the shaded edge is the trailing one: less of it, or the hem is lost in the wall)
    if(flat){const X=Math.round(x)-1,Y=Math.round(y-w*.5);put(X,Y,3,m,SK1);put(X,Y+m,3,d-m,SK2);put(X,Y+d,3,w-d,SK3);}
    else{const X=Math.round(x-w*.5),Y=Math.round(y)-1;put(X,Y,m,3,SK1);put(X+m,Y,d-m,3,SK2);put(X+d,Y,w-d,3,SK3);}
  }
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
  const k=Math.min(1,Math.abs(S.hx)/16),hemY=Math.min(-2,-2-S.lift);
  skirt(wx-f*.5,wy-1,wx+S.hx,P.air>2?Math.min(wy+13-S.lift,-1):hemY,7,S.wide-3*k,1.4*k);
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
  emit(r.batch,E.R.styles.fig,Math.round(E.x),Math.round(E.y),ink,EYE,glow);
  const air=E.R.pose.air>0?Math.round(E.R.pose.air):0;
  contactShadow(r.fx,Math.round(E.x),Math.round(E.y)+air,15,Z.HERO+.004,air);
}
/** The box drawn last, world px [x, y, w, h]. */
export const keeperBox=()=>BOX;
