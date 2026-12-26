// Ian while the cloak still has him (v4.4, docs/decisions/0034), drawn as the keeper, the walls and Ian himself are
// (figure.js): no outline, blocks of two px, three tones to a cloth, lit from the upper left whichever way he faces. He was
// 24 x 18 px of filigree in a rim, smaller than what his touch covers (28 x 34, duel.js BODY); now what is seen of his body
// is that size, and the wings reach past it a tone darker. Three layers, each less of a moth (the lore bot): first the hood
// is empty but for the eye; then hair and the blue of a vest show through the tears; then it is Ian, a rag of it on his back.
import { createFigure } from './figure.js';
import { HEADS, IAN_INK } from './ian.js';
import { S, RX, RY } from './grow.js';

const {G,W,H,OX,OY,fill,put,limb,emit,clear}=createFigure(96,72,48,34,S),px=v=>Math.round(v*S);
const WL=1,WM=2,WD=3,WX=4,HL=5,HM=6,HD=7,VO=8,DUST=9,SPOT=10,PUP=11,EDGE=12,HA1=13,HA2=14,V1=15,V2=16,V3=17,SK=18,SL1=19,SL2=20,TR=21,TD=22,BO=23,EYE=24;
/** wing 3 and its farthest reach, hood and body 3, the empty of the hood, what bronze dust still clings, a spot and its middle, the edge that leads, then Ian's own */
const night=(c,k=1)=>[[16,.5],[8,.56],[0,.72]].reduce((a,[q,m])=>a|Math.min(255,Math.round((c>>q&255)*m*k))<<q,0);   // (as Ian is by lantern light: ian.js DEEP)
const INK=[0,0x3f6680,0x2b4a62,0x1b3348,0x122536,0x37597a,0x264058,0x182d42,0x050c12,0x6d5b34,0x5a8f94,0x0d202c,0xa5d7bd,...['HR1','HR2','VE1','VE2','VE3','SN1','SH1','SH3','TR1','TR3','BT1'].map(k=>night(IAN_INK[k],1.12)),0x05090c];
const lerp=(a,b,q)=>a+(b-a)*q,even=v=>Math.round(v/2)*2;
/** How far each layer's wings reach from his middle, px; and how deep they hang at the shoulder. */
const SPAN=[24,20,16],DEEP=[24,20,14];

// The hood in cells of two px, facing right: 'h' cloth, toned by its place, 'v' the empty of it, 'r' hair, 's' skin; the eye is in cell [5, 4]
const HOOD=[
  ['..hh....','.hhhh...','hhhhhh..','hhhvvvh.','hhvvvvh.','hhvvvvh.','.hhvvhh.'],
  ['..hh....','.hhhh...','hhhrrr..','hhrrvvh.','hhrvvvh.','hhhvssh.','.hhhsh..'],
];
/** One wing, s: -1 the left (lit), 1 the right. o: { L, w (-1 down .. 1 up), q (0 open .. 1 shut), lead, back } */
function wing(s,o){
  const {L,q}=o,span=lerp(SPAN[L],8,q),n=Math.max(3,Math.round(span/2)),y0=-4,tip=lerp(-3-13*o.w,2,q),deep=lerp(DEEP[L],L===2?22:26,q);
  for(let i=0;i<n;i++){
    const u=i/(n-1),x=2*i,arch=Math.sin(u*Math.PI)*lerp(4,1,q);
    const top=even(y0+(tip-y0)*u**1.2-arch),drop=lerp(deep*(1-u*.46),deep*(1-u*u*.34),q);
    const bot=top+Math.max(4,even(drop-(q<.6&&i%3===2?4:0)-(i===n-1?2:0))),X=s<0?-x-2:x,far=x>=14&&q<.5;   // (torn at every third fold; past his body a tone darker)
    for(let y=top;y<bot;y+=2){
      const v=(y-top)/(bot-top);
      const c=s<0?(far?(v<.4?WM:WD):v<.34?WL:v<.72?WM:WD):far?(v<.45?WM:WD):v<.24?WL:v<.62?WM:WD;
      put(X,y,2,2,c);
    }
    if(o.lead===s&&i>=n*.3||q>.5&&o.lead===-s&&i<2)put(X,top,2,2,EDGE);
    if(q<.5&&L<2&&i===Math.round(n*.6)){put(X-(s<0?0:2),top+4,4,4,SPOT);put(X-(s<0?0:0),top+6,2,2,PUP);}
    if(o.dust&&(i===n-2||i===Math.round(n*.38)&&s<0))put(X,bot-2,2,2,DUST);   // (dust off the old bell, here and there: never a hem)
  }
}
/** The body under the hood: narrow, its foot torn into tails. */
const HALF=[4,4,4,4,3,3,3,2,2];
function trunk(L,f,t){
  for(let j=0;j<HALF.length;j++){
    const h=HALF[j],y=4+j*2,X=(j>6?2*Math.round(Math.sin(t*3+j)*.4):0)-f*(j>4?2:0);
    for(let i=-h;i<h;i++){if(j>6&&(i+h)%2)continue;const k=(i+h)/(h*2-1);put(X+i*2,y,2,2,k<.3?HL:k<.68?HM:HD);}
    if(L===1&&j>0&&j<6){put(f>0?0:-4,y,4,2,j<3?V1:V2);if(j===3)put(f>0?0:-4,y,2,2,V3);}   // the vest, where the cloak is torn open
  }
}
/** Where the shut cloak laps over: a dark fold from his chin down to one side, a light one beside it, or he was a smooth pill (Gemini). */
function lap(L,f){
  if(L===2)return;
  for(let j=0;j<11;j++){const x=even(f*(3-j*.5)),y=4+j*2;if(!G[(px(y)+OY)*W+px(x)+OX])break;put(x,y,2,2,WX);if(j%4!==3)put(x-2,y,2,2,WL);}
}
function hood(L,f,q){
  const M=HOOD[L];
  for(let j=0;j<M.length;j++)for(let i=0;i<8;i++){
    const c=M[j][i];if(c==='.')continue;
    const X=f>0?(i-5)*2-0:-(i-5)*2-2,k=(X+12)/22,y=(j-4)*2-1;
    put(X,y,2,2,c==='v'?VO:c==='r'?(k<.5?HA1:HA2):c==='s'?SK:j<3?(k<.6?HL:HM):k<.32?HL:k<.62?HM:HD);
  }
  if(q<.7)for(const s of [0,1]){const X=f*(s?2:-4);put(even(X),-13+s*2,2,4,HM);put(even(X)+f*2,-15+s*2,2,2,s?HM:HL);}   // the feelers, until it is a person's head
}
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
/**
 * Him at (x, y), the point duel.js moves: his eye. o: { layer 0..2, flap -1..1, fold 0..1, face 1 or -1, tilt 0..1.4 how
 * far he leans into his way, room: px from his eye to the floor, t, lead: the colour of the edge that leads when he is about to strike, or 0 }
 */
export function drawMothFigure(r,x,y,o,style,eyeStyle,edgeStyle){
  const L=o.layer,f=o.face,q=o.fold,w={L,w:o.flap,q,lead:o.lead?f:0,dust:L<2},self=()=>L===2?person(f,q,o.t):trunk(L,f,o.t);clear();
  if(q<.5){wing(1,w);wing(-1,w);self();}else{self();wing(1,w);wing(-1,w);lap(L,f);}   // open, the cloak is behind him; shut, it is round him
  lay(f,o.tilt||0);
  if(o.room<30)G.fill(0,(OY+px(Math.max(8,o.room+2)))*W);                 // (a wing that brushes the floor ends there)
  if(L<2)G.copyWithin(f>0?0:2,f>0?2:0,f>0?W*H:W*H-2);             // (two px back, so that his head sits over his shoulders)
  if(L===2){blocks();head(f);}else{hood(L,f,q);blocks();}
  const n=L===2?1:2,e=f<0?0:-n;fill(e,-1,n,n+1,0);                                                 // (the eye lies behind what is drawn here, and shows through)
  INK[EDGE]=o.lead||INK[WL];emit(r.batch,style,x,y,INK,o.lead?EDGE:-1,o.lead?edgeStyle:null);
  const b=r.batch.raw||r.batch;b.style(eyeStyle);b.rect(RX(x)+e,RY(y)-1,n,n+1,0xffe6ad);
}
