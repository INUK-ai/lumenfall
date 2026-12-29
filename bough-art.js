// The bough what was given hangs on, and the small ornaments of the pages (v6.10, docs/decisions/0072). The bough lies in the dark; light goes
// only to what is chosen, and only there does it bear leaves: that is the garden's own rule. Pure: put(x, y, w, h, colour, alpha).
import { limb, ell, mould, hash, coarse } from './mould.js';
import { TIMBER, MOSS } from './ramps.js';

const FALL=[17,29,21,34,18,27,23,31];
/** Where each of n things hangs on a sheet w px wide: from the left to the right, in as many boughs as it takes. */
export function hangs(n,w){
  const per=Math.max(1,Math.min(n,Math.floor((w-24)/38))),rows=Math.ceil(n/per)||1,out=[];
  for(let i=0;i<n;i++){const r=Math.floor(i/per),k=i-r*per,m=Math.min(per,n-r*per),gap=Math.min(54,(w-24)/m),x=Math.round(w/2+(k-(m-1)/2)*gap);out.push({x,row:r,y:r*ROW+boughY(x,w,r),drop:FALL[(i+r)%FALL.length]});}
  return {at:out,rows,h:rows*ROW};
}
export const ROW=84;
const boughY=(x,w,r)=>{const u=(r%2?w-x:x)/w;return Math.round(9+Math.sin(u*Math.PI*.92+.2)*7-u*4+Math.sin(u*9)*1.6);};
const made=new Map();
function boughOf(w,r){
  const key=w+':'+r;let m=made.get(key);if(m)return m;
  const pts=[];for(let i=0;i<=16;i++){const x=w*i/16;pts.push([x-w/2,boughY(x,w,r)-40]);}
  const from=r%2?pts.slice().reverse():pts,twig=(i,dx,dy,l)=>{const [x,y]=from[i],s=r%2?-1:1;return limb([[x,y],[x+s*dx*.5,y+dy*.7],[x+s*dx,y+dy]],1.6,.7);};
  m=coarse(mould([[limb(from,5.2,1.3),TIMBER,.16,.86,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x+400)/7),Math.floor(y/2),4)<.2?-2:0}],[[...twig(4,16,-9),...twig(9,-12,8),...twig(12,20,-7),...twig(14,12,6)],TIMBER,.16,.7],[[ell(from[3][0],from[3][1]-1,5.4,4.4),ell(from[10][0],from[10][1],3.6,3.2)],TIMBER,.2,.86,{steps:5}]]));
  made.set(key,m);return m;
}
const shadeOf=(c,k)=>k>=1?c:[16,8,0].reduce((a,q)=>a|Math.round((c>>q&255)*k+[7,17,26][2-q/8]*(1-k))<<q,0);
const near=d=>d<20?1:d<34?.78:d<48?.56:.34;
/**
 * The whole of it. things: [{x, y, drop, runs, w, h}], on: which one is chosen, q (0..1): how far the light has come to it, t: s.
 */
export function bough(put,w,rows,things,on,q=1,t=0){
  const L=things[on],at=L?[L.x,L.y+L.drop*.4]:null,k=(x,y)=>at?.34+(near(Math.hypot(x-at[0],(y-at[1])*.9))-.34)*q:.34;
  if(L)for(let n=10;n>0;n--){const a=.018+.0042*(10-n),r=Math.round(4*n*(.4+.6*q)),cy=L.y+L.drop+13;for(let j=-r;j<r;j++){const x=Math.round(Math.sqrt(r*r-(j+.5)**2));put(L.x-x,cy+j,x*2,1,0xe8c788,a*q);}}
  for(let r=0;r<rows;r++){const m=boughOf(w,r),R=m.runs,x0=(w>>1)-(m.w>>1),y0=r*ROW+40-m.h;for(let i=0;i<R.length;i+=5)for(let n=0;n<R[i+2];n+=2){const x=x0+R[i]+n,y=y0+R[i+1];put(x,y,Math.min(2,R[i+2]-n),1,shadeOf(R[i+3],k(x,y)));}}
  things.forEach((s,i)=>{
    const lit=i===on?.42+.58*q:.42,sway=i===on?Math.round(Math.sin(t*1.7)):0;
    for(let j=2;j<s.drop;j++)put(s.x+(j>s.drop*.6?sway:0),s.y+j,1,1,shadeOf(j%4<2?0xb7955e:0x7f6446,lit));
    for(let r=0;r<s.runs.length;r+=5)put(s.x-(s.w>>1)+s.runs[r]+sway,s.y+s.drop+s.runs[r+1],s.runs[r+2],1,shadeOf(s.runs[r+3],lit));
    if(i!==on)return;
    // the leaves come where the light is, one after another
    for(let n=0;n<9;n++){const g=Math.min(1,Math.max(0,q*1.9-n*.1));if(g<=0)continue;const side=n%2?1:-1,x=s.x+side*(4+n*3+hash(n,i,2)*3|0),up=n%3!==1,y=s.y+(up?-3:5)+(hash(n,i,5)*3|0),z=Math.max(2,Math.round((4+hash(n,i,8)*3)*g));
      for(let c=0;c<z;c++){const h=c===0||c===z-1?1:2;put(x+side*c,y+(up?-(c>>1):c>>1),1,h,MOSS[c<z/2?7:9]);if(h>1)put(x+side*c,y+(up?-(c>>1):c>>1)+2,1,1,MOSS[5]);}
      if(n%4===2&&g===1)put(x+side*z,y+(up?-(z>>1):z>>1),2,2,0xd6f2e2,.6+.4*Math.sin(t*2+n));}
  });
}
/** The sprig over and under the three words of the rest: two shoots from one bud of light. */
export const SPRIG={w:121,h:15};
export function sprig(put,under=false){
  const y=v=>under?SPRIG.h-1-v:v,dot=(x,v,c)=>{put(60+x,y(v),1,1,c);if(x)put(60-x,y(v),1,1,c);};
  for(let i=5;i<46;i++){const v=Math.round(9+Math.sin(i*.17)*2.4-i*.03);dot(i,v,i<16?0x8f744a:i<34?0x6f8d78:0x4b6a5c);if(i<26)dot(i,v+1,0x35473f);}
  for(let a=0;a<15;a++){const q=a/14*Math.PI*1.75,r=4.6-a*.2,x=46+Math.sin(q)*r,v=5+3.4-Math.cos(q)*-r-4.6+.4;dot(Math.round(x),Math.round(v),0x4b6a5c);}
  for(const [i,d,z] of [[12,-1,5],[19,1,5],[27,-1,6],[35,1,4]]){const v0=Math.round(9+Math.sin(i*.17)*2.4-i*.03);for(let c=0;c<z;c++){dot(i+c,v0+d*(1+(c>>1)),0x8eaa8a);if(c>0&&c<z-1)dot(i+c,v0+d*(2+(c>>1)),0x5b7f68);}}
  const bud=[[0,3],[1,5],[2,7],[2,7],[1,5],[0,3]];
  if(under){for(let j=0;j<5;j++){const n=2-Math.abs(j-2);for(let i=0;i<=n;i++)dot(i,7+j,n-i?0xffe6ad:0xe8c788);}}
  else bud.concat([[0,1]]).forEach(([n],j)=>{for(let i=0;i<=n;i++)dot(i,4+j,j===5?0xe8c788:i<n||n===0?0xfff4d2:0xe8c788);});
}
/** A thumb's place: a thin ring of whole px, and the same in gold. */
export const RING_PX=24;
export function ring(put,c,a,fill,tint=0x07111a){const R=RING_PX/2;for(let y=0;y<RING_PX;y++)for(let x=0;x<RING_PX;x++){const d=Math.hypot(x+.5-R,y+.5-R);if(d<R&&d>=R-1.05)put(x,y,1,1,c,a);else if(d<R-1.05)put(x,y,1,1,tint,fill);}}
