// A small piece of the garden in which the keeper does the one thing a gift is for (v6.10, docs/decisions/0072): on the page that opens when it
// is found, and under the bough where it hangs. The keeper, the flower, the vane and the lantern are the game's own drawings, px for px; nothing
// is stretched. Pure: `piece` paints one moment of it through put(x, y, w, h, colour, alpha), `pressed` says whether the key is down in it.
import { POSES, KEEPER_INK } from './keeper-art.js';
import { flower, vane, vaneFoot, FLOWER_FOOT, VANE } from './works-mould.js';
import { lampArt } from './shade-art.js';
import { limb, poly, mould, hash, coarse } from './mould.js';
import { STONE, MOSS, WOOD, TIMBER } from './ramps.js';

export const PIECE={w:220,h:124};
const G=108,LAMP=new Set([4,6,9,16,22,25,26]),STEP=1/12,mix=(a,b,k)=>a+(b-a)*Math.max(0,Math.min(1,k)),out=k=>1-(1-Math.max(0,Math.min(1,k)))**2,ink=KEEPER_INK;
/** One drawing of the keeper by its feet; without the lantern where it was laid down. */
function keeper(put,name,i,x,y,o={}){
  const L=POSES[name],f=L[i%L.length],[ax,ay]=f.at;x=Math.round(x);y=Math.round(y);
  f.rows.forEach((s,j)=>{for(let k=0;k<s.length;){const c=s.charCodeAt(k);let n=1;while(s.charCodeAt(k+n)===c)n++;if(c!==46){const v=c>96?c-70:c-64;if(!(o.bare&&LAMP.has(v)))put(o.flip?x-ax-k-n:x+ax+k,y+ay+j,n,1,o.ghost||ink[v-1],o.a??1);}k+=n;}});
  return [x+(o.flip?-1:1)*f.lamp[0],y+f.lamp[1]];
}
const thing=(put,m,x,y,a=1)=>{const R=m.runs,x0=Math.round(x)-(m.w>>1),y0=Math.round(y)-m.h;for(let k=0;k<R.length;k+=5)put(x0+R[k],y0+R[k+1],R[k+2],1,R[k+3],a);};
/** Light: ten thin steps, so that it reads as light and not as rings (the design bot). */
function pool(put,x,y,R,k=1,c=0xe8c788){for(let n=10;n>0;n--){const r=Math.round(R*n/10),a=.018+.0042*(10-n);for(let j=-r;j<r&&Math.round(y)+j<G+5;j++){const w=Math.round(Math.sqrt(r*r-(j+.5)**2));put(Math.round(x)-w,Math.round(y)+j,w*2,1,c,a*k);}}}
/** The ground: moss over dark earth, which runs out to both sides. from..to: what of it is there. */
function ground(put,from,to,y=G,s=1){
  for(let x=from;x<to;x++){
    const e=Math.min(1,Math.ceil(Math.min(x-from+1,to-x)/9)/4),n=hash(x>>1,s,3),up=hash(Math.floor(x/3),s,5)<.24?1:0,d=5+Math.round(3*Math.sin(x*.11+s))+(hash(x>>1,s,9)*3|0);
    put(x,y-up,1,2+up,MOSS[n<.3?8:7],e);put(x,y+2,1,2,MOSS[n<.5?5:4],e);put(x,y+4,1,d,n<.5?0x1d3f3b:0x17313a,e*.9);
  }
}
/** What grows where no light falls: h px of it, five strands. */
function roots(put,x,h){
  for(let i=0;i<6;i++){
    const H=Math.round(h*(.72+.28*hash(i,2,7))),X=x+i*6;if(H<3)continue;
    for(let j=0;j<H;j++){const q=j/H,w=q>.86?1:q>.55?2:3,dx=Math.round(Math.sin(j*.09+i*1.7)*2.4);put(X+dx,G-j,1,1,WOOD[6]);if(w>1)put(X+dx+1,G-j,w-1,1,WOOD[w>2?3:4]);if(j%11===i%11&&j>5&&q<.9){const k=j%2?1:-1;put(X+dx+(k>0?w:-3),G-j-1,3,1,WOOD[5]);put(X+dx+(k>0?w+2:-3),G-j-2,1,1,WOOD[7]);}}
  }
}
const slab=k=>coarse(mould([[poly([-24,-9,24,-9,24,0,-24,0]),STONE,.2,.72,{tex:(nx,ny,nz,u,v)=>v<.24?2:v>.84?-2:0}],[[...limb([[-9,-9],[-5,-6],[-8,-3],[-4,0]],.9),...limb([[6,-9],[9,-5],[5,-2],[8,0]],.9)],STONE,0,0,{flat:1}]]));
let SLAB=null;
const run=t=>Math.floor(t*17)%8,beat=t=>Math.floor(t*5)%8;
/** height over the ground of a leap that began t ago, up `h` px, and is over after `T` */
const leap=(t,h,T)=>t<=0||t>=T?0:h*4*(t/T)*(1-t/T);
const SCENES={
  dash:{T:2.8,keys:t=>t>.75&&t<1.02,still:.92,draw(put,t){
    const q=out((t-.75)/.3),x=mix(38,166,q),on=t>.75&&t<1.05,after=t-.9;
    ground(put,8,212);const s=after>0?Math.max(0,1-after/1.7):0;pool(put,104,G-24,34,s*.8,0xa5d7bd);
    thing(put,vaneFoot(24),104,G);thing(put,vane(after>0?Math.floor((1-(1-Math.min(1,after/1.7))**2)*19)%VANE.n:0,after>0),104,G-24+VANE.mid);
    if(on)for(let k=1;k<4;k++)keeper(put,'dash1',0,x-k*13,G,{ghost:0xa5d7bd,a:.24-k*.06});
    if(t>.75&&t<1.3)for(let k=0;k<5;k++)put(Math.round(x-34-k*17),G-9-k*6%25,14-k,1,0xd6f2e2,.6*(1-(t-.75)/.55));
    keeper(put,on?t<.8?'dash0':'dash1':t<1.05?'idle':t<1.24?'skid':t<1.32?'up':'idle',beat(t),x,G);
  }},
  double:{T:3,keys:t=>t>.98&&t<1.2,still:1.14,draw(put,t){
    const a=t-.5,b=t-.98,y=b<0?leap(a,38,.98):b<1.02?mix(38,0,0)*(1-b/1.02)+leap(b,40,1.02):0,k=b<.1?0:Math.min(1,(b-.1)/.35);
    const X0=a<0?84:Math.min(174,Math.round(84+a*60));
    ground(put,8,212);for(const l of [0,1])for(let j=0;j<30;j++){const X=113+Math.round(Math.sin(j*.07)*4)+l;put(X,G-j,1,1,MOSS[l?3:5]);if(j%14===7&&!l)for(let n=0;n<4;n++)put(X+(j%28<14?-2-n:3+n),G-j-(n>>1),1,2,MOSS[6]);}
    pool(put,113,G-34,36,k,0xa5d7bd);thing(put,flower(k<.3?0:k<1?2:3,false),113,G-30+FLOWER_FOOT);   // (just under the feet, as the garden asks: works.js, BUD)
    if(k>0&&b<1.3)for(let n=0;n<6;n++){const u=(b-.1)/1.2;put(97+n*6,Math.round(G-38-u*(14+n%3*8)),2,2,0xd6f2e2,.9*(1-u));}
    if(b>0&&b<.34)for(const s of [-1,1])for(let n=0;n<4;n++)put(Math.round(X0+s*(10+n*5+b*26)),Math.round(G-y-22+n*3+b*34),2,2,0xffe6ad,.9*(1-b/.34));
    const P=a<0?'idle':a<.06?'gather':b<0?a<.3?'rise':a<.4?'rise2':'apex':b<.09?'wing0':b<.2?'wing1':b<.42?'rise2':b<.56?'apex':b<1.02?'fall':b<1.1?'land':'idle';
    keeper(put,P,beat(t),X0,G-y);
  }},
  stomp:{T:2.2,keys:t=>t>.86&&t<1.1,still:1,draw(put,t){
    const a=t-.4,b=t-.92,fall=b<0?0:Math.min(1,b/.15),y=b<0?leap(a,52,1.04):52*(1-fall*fall),hit=b-.15,down=hit>.12?(hit-.12)**2*420:0;SLAB??=slab();
    ground(put,8,86);ground(put,134,212,G,2);
    if(hit<0)thing(put,SLAB,110,G+8);else{
      for(let k=0;k<7;k++){const vx=(k-3)*22,vy=-70-k*37%50,X=110+(k-3)*6+vx*hit,Y=G+2+vy*hit+190*hit*hit;if(Y<124)for(const [dx,dy,w] of [[0,0,6-k%3],[1,-1,4-k%3],[1,1,4-k%2]])put(Math.round(X)+dx,Math.round(Y)+dy,w,1,STONE[dy<0?12:dy?5:8],1);}
      for(let j=0;j<18;j++)put(88+(j>>2),124-j,44-(j>>2)*2,1,0xe8c788,.3*(1-j/18)*Math.min(1,hit*4));
      if(hit<.16)for(let n=0;n<8;n++)put(Math.round(110+(n-3.5)*(8+hit*70)),G-4-n%3*3,3,2,0xffe6ad,.9*(1-hit/.16));
    }
    if(b>0&&hit<0)for(let n=0;n<3;n++)put(106+n*4,Math.round(G-y-62-n*5%11),1,14,0xd6f2e2,.5);
    if(G-y+down<176)keeper({call:0}&&((x,Y,w,h,c,q)=>{if(Y<124)put(x,Y,w,h,c,q);}),a<0?'idle':a<.06?'gather':b<0?a<.28?'rise':a<.38?'rise2':'apex':hit<0?'stomp':hit<.12?'slam':'fall',beat(t),110,G-y+down);
  }},
  glide:{T:3.6,keys:t=>t>.92&&t<2.62,still:1.6,draw(put,t){
    const a=t-.55,top=62,low=74,sm=(p,q,k)=>mix(p,q,.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,k))));let x,y,P;
    ground(put,0,58,top);ground(put,170,220,low,3);for(const [x0,x1,y0] of [[14,44,top],[184,208,low]])for(let j=8;j<124-y0;j++){const e=j%23<2;put(x0+Math.round(Math.sin(j*.13)*2),y0+j,x1-x0-(j>>3),1,e?0x0f2126:0x17313a,.9*(1-j/(124-y0)*.7));}
    for(let k=0;k<7;k++){const u=(t*.8+k/7)%1,X=112+[0,14,6,20,-6,10,26][k];put(X,Math.round(120-u*86),1,9,0xa5d7bd,.5*Math.sin(u*Math.PI));if(k%3===0)put(X+1,Math.round(114-u*86),2,2,0x6ea692,.7*Math.sin(u*Math.PI));}
    if(a<0){x=mix(14,42,t/.55);y=top;P='run';}else if(a<.37){x=42+a*62;y=top-leap(a,16,.74);P=a<.26?'rise':'apex';}
    else if(a<2.07){const g=a-.37,q=g/1.7;x=65+q*121;y=q<.24?sm(46,55,q/.24):q<.58?sm(55,48,(q-.24)/.34):sm(48,low,(q-.58)/.42);P='glide';}else{x=186;y=low;P=a<2.17?'land':'idle';}
    keeper(put,P,P==='run'?run(t):P==='glide'?Math.floor(t*8)%4:beat(t),x,Math.min(y,x>170?low:200));
  }},
  lantern:{T:4,keys:t=>t>.6&&t<.86||t>2.7&&t<2.96,still:2,draw(put,t){
    const laid=t>.8&&t<2.7,back=Math.min(1,Math.max(0,(t-2.7)/.28)),away=t>.8&&back<1,walk=t>1&&t<1.75,x=t<1?84:mix(84,40,(t-1)/.75),gone=laid?Math.min(1,(t-.8)/.5):t>=2.7?1-Math.min(1,(t-2.7)/.9):0;
    ground(put,8,212);pool(put,laid?98:t>=2.7&&back<1?mix(98,x,back):x+9,G-16,laid?64:38);
    roots(put,142,60*(1-gone*.93));if(laid||away)thing(put,lampArt(),laid?98:mix(98,x+8,back),laid?G:G-Math.sin(back*Math.PI)*14-back*8);
    keeper(put,t>.55&&t<1?'kneel':walk?'run':t>2.7&&t<2.98?'look':'idle',walk?run(t):beat(t),x,G,{bare:away,flip:walk});
  }},
  ember:{T:4.2,keys:t=>t>.8&&t<1.06,still:1.8,draw(put,t){
    const back=Math.min(1,Math.max(0,(t-.8)/.28)),laid=t<.8,life=t<.8?1:Math.max(0,1-(t-1)/2.2),grow=t<3?0:Math.min(1,(t-3)/.8),x=40;
    ground(put,8,212);if(laid||life>0)pool(put,98,G-12,laid?64:34+20*Math.min(1,life*2));if(!laid)pool(put,mix(98,x+9,back),G-16,38);
    roots(put,142,60*(.07+.93*grow));
    if(back<1)thing(put,lampArt(),laid?98:mix(98,x+8,back),laid?G:G-Math.sin(back*Math.PI)*14-back*8);
    if(!laid&&life>0){const h=3+Math.round(6*life)+Math.floor(t*9)%2;for(let j=0;j<h;j++){const w=Math.max(1,Math.round((1-j/h)*(2+3*life)));put(98-(w>>1)+(j>h*.6?Math.floor(t*7)%2:0),G-1-j,w,1,j<h*.35?0xfff4d2:j<h*.7?0xffe6ad:0xeb9d5d);}for(let n=0;n<3;n++){const u=(t*.7+n/3)%1;put(95+n*3,Math.round(G-10-u*18),1,1,0xffe6ad,.8*life*(1-u));}}
    keeper(put,t>.75&&t<1.1?'look':'idle',beat(t),x,G,{bare:back<1});
  }},
};
export const hasPiece=id=>!!SCENES[id];
export const lengthOf=id=>SCENES[id].T;
export const stillOf=id=>SCENES[id].still;
export const pressed=(id,t)=>SCENES[id].keys(t%SCENES[id].T);
/** The moment t (s) of the scene, held for a twelfth of a second but for what moves fast. It comes out of the dark and goes back into it. */
export function piece(put,id,t){
  const s=SCENES[id];t%=s.T;const a=Math.min(1,Math.ceil(Math.min(t/.2,(s.T-t)/.24)*4)/4);
  s.draw((x,y,w,h,c,q=1)=>{if(x<0){w+=x;x=0;}if(x+w>PIECE.w)w=PIECE.w-x;if(w>0&&y>=0&&y<PIECE.h)put(x,y,w,h,c,q*a);},t);
}
