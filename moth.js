// Ian while the cloak still has him (v4.4, docs/decisions/0034; the cloak moulded and lit since v5.16, docs/decisions/0060): what is seen of
// his body is the size of what his touch covers (28 x 34, duel.js BODY), and the wings reach past it a tone darker. Three layers, each less
// of a moth (the lore bot): first the hood is empty but for the eye; then hair and the blue of a vest show through the tears; then it is
// Ian, drawn as he is when he stands there himself (figure.js), a rag of the cloak on his back.
import { createFigure } from './figure.js';
import { HEADS, IAN_INK } from './ian.js';
import { S, RX, RY } from './grow.js';
import { mothMade, LEAD, FOOT, PALE } from './moth-art.js';

const {G,W,H,OX,OY,fill,put,limb,emit,clear}=createFigure(96,72,48,34,S),px=v=>Math.round(v*S);
const HA1=1,HA2=2,V1=3,V2=4,V3=5,SK=6,SL1=7,SL2=8,TR=9,TD=10,BO=11,EYE=12;
const night=(c,k=1)=>[[16,.5],[8,.56],[0,.72]].reduce((a,[q,m])=>a|Math.min(255,Math.round((c>>q&255)*m*k))<<q,0);   // (as Ian is by lantern light: ian.js DEEP)
const INK=[0,...['HR1','HR2','VE1','VE2','VE3','SN1','SH1','SH3','TR1','TR3','BT1'].map(k=>night(IAN_INK[k],1.12)),0x05090c];
const lerp=(a,b,q)=>a+(b-a)*q;
/** The third layer: himself, his legs drawn up behind him, his arms in what is left of the cloak. */
function person(f,q,t){
  const nx=-f*4,ny=5,kick=Math.round(Math.sin(t*4)*1.2);
  for(const i of [1,0]){                                             // the far leg first
    const c=i?TD:TR,hx=nx-f*(i*2-1),hy=ny+9,kx=hx+f*(i?1:2),ky=hy+5,k=i?kick:-kick;   // (together and down: spread, he floundered, the art bot)
    limb(hx,hy,kx,ky,c,4);limb(kx,ky,kx-f*(3+i),ky+5+k,c,3);put(kx-f*(4+i)-2,ky+5+k,4,3,BO);
  }
  for(let j=-2;j<10;j++){put(nx-4,ny+j,3,1,V1);put(nx-1,ny+j,3,1,V2);put(nx+2,ny+j,2,1,V3);}
  const hy=lerp(ny+5,ny+7,q);
  for(const s of [-1,1]){const hx=nx+s*lerp(9,3,q);limb(nx+s*3,ny+3,hx,hy,s<0?SL1:SL2,3);put(Math.round(hx)-1,Math.round(hy)-1,2,2,SK);}
}
/** His head is the one Ian has when he stands there himself, px for px (v5.2: the body has grown to his, the head was his already). */
function head(f){
  const [rows,col,row]=HEADS.level;
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    const c=rows[j][i];if(c==='.')continue;const X=f>0?-4+i-col:4-(i-col);
    fill(X,5+j-row,1,1,c==='s'?SK:c==='S'?SL2:c==='e'?EYE:c==='h'&&(f>0?i:rows[j].length-1-i)<4?HA1:HA2);
  }
}
/** What is drawn so far turned about his neck by `a` (0 upright, up to 1.4 all but level, his feet behind him), in cells of two px: he
 *  comes in low, and there are 6 px between his eye and the floor at the least (Gemini: he would have been in it to the waist). */
const WAS=new Uint8Array(W*H);
function lay(f,a){
  if(a<.06)return;
  WAS.set(G);G.fill(0);const c=Math.cos(a),s=Math.sin(a)*f,ox=OX,oy=OY+3;
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
    const dx=x+1-ox,dy=y+1-oy,u=Math.floor(dx*c-dy*-s+ox),v=Math.floor(-dx*s+dy*c+oy);
    if(u<0||v<0||u>=W||v>=H)continue;const k=WAS[v*W+u];if(k)for(const q of [0,1,W,W+1])G[y*W+x+q]=k;
  }
}
/** All of him in blocks of two px again (v5.2): laid out in units, his cells come out two px wide here and three there, and beside
 *  walls of two he looked coarser than they are. More blocks, not larger ones: each takes what most of it is. */
function blocks(){
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
    const i=y*W+x,a=G[i],b=G[i+1],c=G[i+W],d=G[i+W+1],k=a===b||a===c||a===d?a:b===c||b===d?b:c===d?c:a;G[i]=G[i+1]=G[i+W]=G[i+W+1]=k;
  }
}
/** What is of the cloak, moulded, its eye at (x, y). Nothing of it is drawn under `floor`, px from the eye. */
function cloak(b,m,x,y,floor,lead,style,edgeStyle){
  const R=m.runs,X=RX(x)-m.w/2,Y=RY(y)+FOOT-m.h;
  for(let pass=0;pass<2;pass++){
    b.style(pass&&lead?edgeStyle:style);
    for(let k=0;k<R.length;k+=5)if(R[k+4]===pass&&R[k+1]+FOOT-m.h<floor)b.rect(X+R[k],Y+R[k+1],R[k+2],1,R[k+3]===LEAD?lead||PALE:R[k+3]);
  }
}
/**
 * Him at (x, y), the point duel.js moves: his eye. o: { layer 0..2, flap -1..1, fold 0..1, face 1 or -1, tilt 0..1.4 how
 * far he leans into his way, room: px from his eye to the floor, t, lead: the colour of the edge that leads when he is about to strike, or 0 }
 */
export function drawMothFigure(r,x,y,o,style,eyeStyle,edgeStyle){
  const L=o.layer,f=o.face,q=o.fold,b=r.batch.raw||r.batch,low=px(Math.max(8,(o.room??99)+2)),rag=()=>cloak(b,mothMade(L,o.flap,q,o.tilt||0,f),x,y,low,o.lead,style,edgeStyle);
  if(L<2)rag();
  else{                                                              // it is Ian: what is left of the cloak is behind him, or round him when it is shut
    if(q<.5)rag();
    clear();person(f,q,o.t);lay(f,o.tilt||0);if(OY+low<H)G.fill(0,(OY+low)*W);blocks();if(q<.5)head(f);emit(b,style,x,y,INK);
    if(q>=.5){rag();clear();head(f);emit(b,style,x,y,INK);}
  }
  const n=L===2?1:2,e=L===2?f<0?0:-n:f<0?-n:0;
  b.style(eyeStyle);b.rect(RX(x)+e,RY(y)-1,n,n+1,0xffe6ad);
}
