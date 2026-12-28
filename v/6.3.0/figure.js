// What the people of the garden are drawn with (v4.3, out of keeper.js): a little frame of ink numbers, blocks of two px and
// more laid into it over a rig's joints, and the frame laid down row by row. No outline anywhere: see docs/decisions/0032.
import { RX, RY } from './grow.js';
/** @param {number} W @param {number} H the frame's size @param {number} OX @param {number} OY where the root (the feet) is in it @param {number} k px of the picture to one of the numbers the figure is laid out in (v5.2) */
export function createFigure(W,H,OX,OY,k=1){
  W=Math.round(W*k);H=Math.round(H*k);OX=Math.round(OX*k);OY=Math.round(OY*k);
  const G=new Uint8Array(W*H),BOX=new Float64Array(4);
  const fill=(x,y,w,h,c)=>{const x1=Math.min(W,x+OX+w),y1=Math.min(H,y+OY+h);for(let j=Math.max(0,y+OY);j<y1;j++)for(let i=Math.max(0,x+OX);i<x1;i++)G[j*W+i]=c;};
  const put=(x,y,w,h,c)=>{const a=Math.round(x*k),b=Math.round(y*k);fill(a,b,Math.max(1,Math.round((x+w)*k)-a),Math.max(1,Math.round((y+h)*k)-b),c);};
  /** A limb `th` px thick from (x0, y0) to (x1, y1). */
  function limb(x0,y0,x1,y1,c,th=2){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
    for(let i=0;i<=n;i++)put(Math.round(x0+(x1-x0)*i/n)-1,Math.round(y0+(y1-y0)*i/n)-1,th,2,c);
  }
  /** An arm (v4.2.1): a sleeve in ink c with d under it, wider at the cuff, and a hand in ink g at (x1, y1). */
  function arm(x0,y0,x1,y1,c,d,g){
    const L=Math.hypot(x1-x0,y1-y0)||1,k=Math.max(0,L-2)/L,dx=(x1-x0)*k,dy=(y1-y0)*k,flat=Math.abs(dx)>=Math.abs(dy),n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2));
    for(let i=0;i<=n;i++){
      const s=i/n,X=Math.round(x0+dx*s)-1,Y=Math.round(y0+dy*s)-1,w=s>.55?4:3;
      if(flat){put(X,Y,2,w-1,c);put(X,Y+w-1,2,1,d);}else{put(X,Y,w-1,2,c);put(X+w-1,Y,1,2,d);}
    }
    put(Math.round(x1)-1,Math.round(y1)-1,2,2,g);
  }
  /** Lay the frame down with its root at (x, y). `ink`: a colour for each number; `own`: the number drawn in style `glow` instead. */
  function emit(b,style,x,y,ink,own=-1,glow=null){
    b=b.raw||b;const X=RX(x)-OX,Y=RY(y)-OY;let x0=W,y0=H,x1=0,y1=0;b.style(style);
    for(let j=0;j<H;j++)for(let i=0;i<W;){
      const c=G[j*W+i];let n=1;while(i+n<W&&G[j*W+i+n]===c)n++;
      if(c&&c!==own)b.rect(X+i,Y+j,n,1,ink[c]);
      if(c){if(i<x0)x0=i;if(i+n>x1)x1=i+n;if(j<y0)y0=j;y1=j+1;}
      i+=n;
    }
    if(glow){b.style(glow);for(let i=0;i<G.length;i++)if(G[i]===own)b.rect(X+i%W,Y+(i/W|0),1,1,ink[own]);}
    BOX[0]=X+x0;BOX[1]=Y+y0;BOX[2]=x1-x0;BOX[3]=y1-y0;
  }
  return {G,BOX,W,H,OX,OY,fill,put,limb,arm,emit,clear:()=>G.fill(0)};
}
