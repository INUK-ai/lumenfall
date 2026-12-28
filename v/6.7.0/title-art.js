// The name of the game, cut in px (v5.15, docs/decisions/0059): stems of three px and hairlines of one, as a chisel leaves them, lit
// from above. Under its second half the light comes off the letters and falls. Pure: `title(rect)` paints, the page keeps the picture.
const CUT={
  L:[10,[0,0,5,1],[1,1,3,14],[0,15,10,1],[4,14,6,1],[8,13,2,1],[9,11,1,2]],
  U:[13,[0,0,5,1],[1,1,3,11],[2,12,3,1],[2,13,4,1],[3,14,7,1],[5,15,4,1],[9,0,4,1],[10,1,1,12],[9,13,1,1]],
  M:[17,[0,0,4,1],[1,1,1,14],[0,15,3,1],[2,1,2,2],[3,3,2,3],[4,6,2,3],[5,9,2,3],[6,12,2,3],[11,1,1,2],[10,3,1,3],[9,6,1,3],[8,9,1,3],[7,12,1,3],[12,0,5,1],[12,1,3,14],[11,15,5,1]],
  E:[10,[0,0,10,1],[1,1,3,14],[0,15,10,1],[9,1,1,3],[4,7,4,1],[7,5,1,2],[7,8,1,3],[9,11,1,4],[8,13,1,2]],
  N:[14,[0,0,4,1],[1,1,1,14],[0,15,3,1],[2,1,2,1],[2,2,3,2],[3,4,3,2],[4,6,3,2],[5,8,3,2],[6,10,3,2],[7,12,3,2],[8,14,3,2],[9,0,5,1],[11,1,1,15]],
  F:[10,[0,0,10,1],[1,1,3,14],[0,15,5,1],[9,1,1,3],[4,7,4,1],[7,5,1,2],[7,8,1,3]],
  A:[15,[6,0,2,1],[5,1,1,4],[4,5,1,4],[3,9,1,3],[2,12,1,3],[0,15,5,1],[6,1,3,3],[7,4,3,4],[8,8,3,4],[9,12,3,3],[8,15,6,1],[4,10,5,1]]};
const TONE=[0xfff4d2,0xfff4d2,0xffe9bd,0xffe9bd,0xffe6ad,0xffdf9f,0xf7d38d,0xf2c680,0xecbd77,0xe4b26c,0xdba764,0xd29c5b,0xc89153,0xbd864c,0xb27b46,0xe0b06a];
const NAME='LUMENFALL',GAP=4;
const W=[...NAME].reduce((n,c)=>n+CUT[c][0]+GAP,2-GAP),H=30;
export const TITLE={w:W*2,h:H*2};
/** (v6.6, docs/decisions/0067) Twice as large as it was cut, in px of the picture and not in doubled ones: each px of the letters becomes
 *  four, and a corner that a slant leaves is taken off or filled from its two neighbours. */
export function title(rect){
  const G=new Int32Array(W*H).fill(-1),A=new Float32Array(W*H);
  carve((x,y,w,h,c,a)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H){G[j*W+i]=c;A[j*W+i]=a;}});
  const at=(x,y)=>x<0||y<0||x>=W||y>=H?-1:G[y*W+x],solid=c=>c<0||c===0x07111a?-1:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const c=at(x,y),u=at(x,y-1),d=at(x,y+1),l=at(x-1,y),r=at(x+1,y),same=(p,q)=>solid(p)===solid(q)&&solid(p)!==solid(c);
    const four=[same(l,u)&&solid(l)!==solid(d)&&solid(u)!==solid(r)?u:c,same(u,r)&&solid(u)!==solid(l)&&solid(r)!==solid(d)?u:c,same(d,l)&&solid(d)!==solid(r)&&solid(l)!==solid(u)?d:c,same(r,d)&&solid(r)!==solid(u)&&solid(d)!==solid(l)?d:c];
    four.forEach((q,k)=>{if(q>=0)rect(x*2+k%2,y*2+(k>>1),1,1,q,q===0x07111a?.8:c===q?A[y*W+x]:1);});
  }
}
function carve(rect){
  let x=1;const at=[];
  for(const c of NAME){at.push(x);x+=CUT[c][0]+GAP;}
  [...NAME].forEach((c,k)=>{for(const [a,b,w,h] of CUT[c].slice(1))rect(at[k]+a+1,b+2,w,h,0x07111a,.8);});
  [...NAME].forEach((c,k)=>{for(const [a,b,w,h] of CUT[c].slice(1))for(let j=0;j<h;j++)rect(at[k]+a,b+j+1,w,1,TONE[b+j],1);});
  // what falls: a mote under each letter of the second half, lower and dimmer from one to the next
  for(const [k,dx,y,a] of [[5,2,20,.95],[5,6,23,.4],[6,10,21,.85],[6,3,25,.45],[7,2,22,.8],[7,7,26,.35],[8,3,20,.7],[8,6,24,.6],[8,9,28,.3]])rect(at[k]+dx,y,1,2,0xffe6ad,a);
}
