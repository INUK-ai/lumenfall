// The journey as one long picture (v6.1, docs/decisions/0062): it lies in the dark earth under the home fire, every land of it cut in as a vault,
// and one root goes through them all. What the keeper lit burns in it. Pure: `journey(rect, o)` paints either the picture as it sleeps
// or as the light has gone through it; the page keeps both and lets the one run over the other.
import { hash } from './mould.js';
const T=Math.PI*2,mod=(a,m)=>((a%m)+m)%m;
/** Six tones of each land, from its deep to what the light makes of it. */
const TONE={
  court:[0x0f1c1d,0x17292a,0x223a38,0x33544d,0x567d6b,0x9dbd97],book:[0x15130f,0x231d17,0x372c20,0x553f2a,0x86643f,0xd0a469],
  water:[0x0c1b21,0x122a33,0x1c404b,0x2c5e69,0x4b8b8f,0x9fd0c4],bell:[0x15110f,0x241b16,0x3b2c1f,0x5f472d,0x967143,0xe0b066],
  root:[0x12130f,0x1e2016,0x323420,0x50502e,0x7e7a45,0xc6b76d],glass:[0x0f2020,0x18312f,0x264a44,0x3a6b5d,0x64997f,0xb9dcb4],
  night:[0x090f19,0x0d1826,0x152639,0x223a50,0x3a5a70,0x7f9fab],salt:[0x171a1c,0x262a2c,0x3d403d,0x5f6056,0x918b76,0xd6c9a2],
  snow:[0x111d27,0x1b2f3c,0x2b4858,0x436a7b,0x769eab,0xcbe2e2],mint:[0x0d1f1b,0x15312a,0x214b3e,0x336d57,0x5b9c7b,0xaed8a6],
  silver:[0x0f1120,0x1a1d33,0x292e4a,0x44507a,0x7480ac,0xc2cbe6],
  shade:[0x141019,0x221c2a,0x382e40,0x5a4a5e,0x8c7888,0xd8c4bc],
  tower:[0x141014,0x231a1c,0x3b2a28,0x5e4238,0x946852,0xe6b98c],
  road:[0x0e0d0d,0x181411,0x291f19,0x443126,0x6f4f38,0xb3845a]};
export const LANDS=['court','book','water','bell','root','glass','night','salt','snow','mint','road'];
export const BAND=46;                                                 // px it is high
const G=36;                                                           // its floor, px from its top
const arch=(x,y,w,h,foot=G)=>{const X=Math.abs(x),top=foot-h;return y<=foot&&y>=top&&(y>=top+w?X<=w:(X/w)**2+((y-top-w)/w)**2<=1);};
const ring=(x,y,r,w)=>Math.abs(Math.hypot(x,y)-r)<=w;
/** What stands at (x, y) of a land, x from its middle: how near it is (0 the far wall .. 3), and where its light hangs. */
const LAND={
  court:{light:[0,17,17],at:(x,y)=>{const Y=y-17,r=Math.hypot(x,Y);if(ring(x,Y,13.2,1.4))return 3;if(r<12){if(r<2.4)return 3;const a=mod(Math.atan2(Y,x)/T*8,1);return Math.min(a,1-a)*r*.78<.8?2:5;}return arch(Math.abs(x)-20,y,3.4,22)?0:1;},side:(x,y)=>{const u=mod(x+9,18)-9;return arch(u,y,5.4,23)?(y>G-9-Math.sin(x*.2)*2?1:0):arch(u,y,7,26)?3:y<8?1:2;}},
  book:{light:[6,20,15],at:(x,y)=>{if(mod(x+12,24)<2&&y>5)return 3;const v=mod(G-y,8);if(v<2)return 2;const k=Math.floor((x+99)/2),r=Math.floor((G-y)/8),h=hash(k,r,3);return h>.24&&v<4+h*4.4?(h>.8?4:h>.5?2:1):0;}},
  water:{light:[0,26,16],at:(x,y)=>{if(y>=G-3)return hash(Math.floor((x+y*3)/5),y>>1,2)>.55?4:3;if(Math.abs(y-9)<1.1||y>4&&y<7&&mod(x,9)<7)return 3;return y<9?1:arch(mod(x+11,22)-11,y,8,22)?(arch(mod(x+11,22)-11,y,6,19)?0:2):2;}},
  bell:{light:[0,18,16],side:(x,y)=>{const u=mod(x+4,38)-19;if(Math.abs(y-7)<1.6)return 3;if(Math.abs(Math.abs(u)-19)<1.4&&y>5)return 3;if(y>8&&y<17&&Math.abs(Math.abs(u)-19+(y-8))<1.2)return 2;if(Math.abs(u)<.9&&y>8&&y<15)return 2;return y>=15&&y<=21&&Math.abs(u)<=(y<17?1.6:y<20?2.8:4)?3:0;},at:(x,y)=>{const Y=y-13;if(Y>=0&&Y<=15){const w=Y<2?2.4:Y<11?4.6+Y*.24:7+(Y-11)*.9;if(Math.abs(x)<=w)return Y>11&&Y<13?2:x<-w*.25?5:4;}if(y>=28&&y<=30&&Math.abs(x)<1.6)return 4;if(Math.abs(y-7)<1.6||y>7&&y<13&&Math.abs(x)<1.1)return 3;if(Math.abs(Math.abs(x)-19)<1.4&&y>5)return 3;return y>8&&y<17&&Math.abs(Math.abs(x)-19+(y-8))<1.2?2:0;}},
  root:{light:[1,25,14],side:(x,y)=>{const u=mod(x,46)-23;for(const [o,p,w] of [[0,-15,1.7],[2,-3,1.1],[4,9,2],[1,19,1.1]])if(Math.abs(u-p-Math.sin(y*.2+o)*3)<w)return 2;return y<9+Math.sin(x*.3)*2.5?1:0;},at:(x,y)=>{const e=((x-1)/6.6)**2+((y-26)/8.6)**2;if(e<1)return e<.32?5:e<.66?4:3;for(const [o,p,w] of [[0,-15,1.7],[2,-8,1.1],[4,12,1.6],[1,19,1.1]])if(Math.abs(x-p-Math.sin(y*.2+o)*3)<w)return 2;return y<9+Math.sin(x*.3)*2.5?1:0;}},
  glass:{light:[-4,12,19],side:(x,y)=>Math.min(3,LAND.glass.at(mod(x+21,42)-21,y)%4),at:(x,y)=>{const X=Math.abs(x),e=5+(X/21)**2*17;if(Math.abs(y-e)<1.2)return 3;if(y<e)return 0;if(X<.9||Math.abs(X-10.5)<.9||Math.abs(y-22)<.8)return 2;if(Math.abs(X-21)<1.2)return 3;return hash(Math.floor((x+40)/10.5),y>22?1:0,5)>.62?1:4;}},
  night:{light:[10,11,14],at:(x,y)=>{const m=Math.hypot(x-10,y-11);if(m<5.4&&Math.hypot(x-7.4,y-9.6)>4.8)return 5;if(y<24&&y>3&&mod(Math.round(x)*7+y*13,97)===3)return 4;const h=G-7-Math.sin(x*.21)*3-(Math.abs(mod(x+9,18)-9)<3?9:0);return y>h?1:0;}},
  salt:{light:[0,9,18],tower:1,at:(x,y)=>{const a=G-5-Math.sin(x*.12+1)*2.4;if(y>a)return y<a+1.2?4:3;const b=G-12-Math.sin(x*.09+2.6)*3;return y>b?y<b+1.2?2:1:0;}},
  snow:{light:[0,9,18],tower:1,side:(x,y)=>LAND.snow.at(mod(x+23,46)-23+(Math.abs(mod(x+23,46)-23)<4?9:0),y),at:(x,y)=>{const a=G-4-Math.sin(x*.14)*2;if(y>a)return 4;for(const [c,t] of [[-18,17],[-11,12],[12,15],[19,20]]){const q=(a-y)/t;if(q<1&&Math.abs(x-c)<(1-q)*4.6*(.72+.28*mod(q*3,1)<.86?1:.8))return mod(q*3,1)>.66?4:2;}return y>G-13-Math.sin(x*.1+2)*3?1:0;}},
  mint:{light:[0,9,18],tower:1,at:(x,y)=>{const a=G-6-Math.sin(x*.13+2)*3;if(y>a){const v=mod(y-a,5);return v<1.4?4:v<2.8?3:2;}return y>G-15-Math.sin(x*.1)*4?1:0;}},
  silver:{light:[0,20,17],at:(x,y)=>{if(Math.abs(y-29)<.9)return 5;if(arch(x,y,10,29,G-1))return arch(x,y,7.6,26,G-3)?(Math.abs(x-y*.5+8)<1.3||Math.abs(x-y*.5+12)<.7?4:1):3;const X=Math.abs(x)-18;if(arch(X,y,4.4,18,G-4))return arch(X,y,2.6,15,G-6)?1:3;return Math.abs(y-7)<1?2:y<6?1:0;},side:(x,y)=>{const u=mod(x+9,22)-11,h=mod(Math.floor((x+9)/22),2)?25:19;if(Math.abs(y-29)<.9)return 5;return arch(u,y,6.6,h,G-2)?(arch(u,y,4.4,h-3,G-4)?(Math.abs(u-y*.5+9)<1?3:1):2):Math.abs(y-7)<1?2:y<6?1:0;}},
  shade:{light:[9,30,15],at:(x,y)=>{if(Math.abs(x-9)<1.2&&y>28&&y<34||Math.abs(x-9)<2.4&&y===34)return 5;if(Math.abs(Math.abs(x+3)-17)<1.1&&y>3)return 3;if(Math.abs(y-7)<1.1&&Math.abs(x+3)<21)return 3;const u=x+16,h=22+mod(Math.floor(u/3)*5,4)*1.6;if(u>0&&u<17&&y>8&&y<h)return mod(u,5)<1.6?1:mod(u,5)<3.4?3:2;for(const [o,p,w] of [[0,17,1.5],[2,22,1.2]])if(Math.abs(x-p-Math.sin(y*.2+o)*2.6)<w)return 2;return y<6?1:0;},side:(x,y)=>{const u=mod(x+3,30),h=16+mod(Math.floor((x+3)/30),3)*5;if(u<1.6&&y>3||Math.abs(y-7)<1)return 2;return u>5&&u<21&&y>8&&y<h+mod(Math.floor(u/3)*5,4)?mod(u,5)<1.6?0:2:0;}},
  tower:{light:[0,14,18],at:(x,y)=>{const r=Math.hypot(x,y-14);if(r<2.6)return 5;if(ring(x,y-14,6.4,1.1)||ring(x,y-14,10,1.1))return 3;if(Math.abs(y-26)<1.2&&Math.abs(x)<9||Math.abs(x)<1.3&&y<4)return 4;if(r<11)return 1;const v=Math.floor(y/4),u=mod(x+(v&1)*4,9);return mod(y,4)<1||u<1?0:hash(Math.floor((x+90+(v&1)*4)/9),v,6)>.6?2:1;},side:(x,y)=>{const v=Math.floor(y/4),u=mod(x+(v&1)*4,9);if(Math.abs(mod(x,34)-17)<3.4&&y>8&&y<24)return Math.abs(mod(x,34)-17)<2.2&&y>10?4:3;return mod(y,4)<1||u<1?0:hash(Math.floor((x+90+(v&1)*4)/9),v,6)>.6?2:1;}},
  road:{light:[-60,20,10],at:(x,y)=>{for(const [o,p,w] of [[0,-17,2.2],[2,-5,1.5],[4,7,2.4],[1,18,1.6]])if(Math.abs(x-p-Math.sin(y*.17+o)*3.4)<w)return x-p-Math.sin(y*.17+o)*3.4<-w*.3?3:2;return y<8+Math.sin(x*.3)*2.5?1:0;}},
};
const tower=(x,y)=>{const X=Math.abs(x);if(y>G-2)return null;if(y>=16)return X<=2.6+(y-16)*.09?(X<1.2&&mod(y,8)<3?1:x<-.6?4:3):null;if(y>=14)return X<=5?4:null;if(y>=7)return X<=2.6?(X<=1.6?6:3):null;return y>=3&&X<=(y-2)*.9?3:null;};
/** One land, w px wide, its left edge at X0. o: {lit, lamps, all, court: whether its lighthouse burns}. */
function land(put,id,X0,w,o){
  const L=LAND[id],R=TONE[id],on=o.lit&&(!L.tower||o.court),half=w>>1,seed=id.length+id.charCodeAt(0);
  for(let j=0;j<BAND;j++)for(let i=0;i<w;i++){
    const x=i-half+.5,X=X0+i;
    // the vault it is cut into: its edge is broken earth, and between two lands stands a rib of it
    const rib=Math.min(i,w-1-i),roof=2+hash(i>>2,seed,1)*2+Math.max(0,5-rib)*1.1,foot=G+2+hash(i>>2,seed,2)*2.4;
    if(rib<1+hash(j>>2,seed+(i<half?0:1),4)*1.6||j<roof||j>foot)continue;
    let t=Math.abs(x)>23&&L.side?L.side(x,j):L.at(x,j),fire=false;if(L.tower){const q=tower(x,j);if(q===6){fire=true;t=on?5:1;}else if(q!==null)t=q;}
    if(j>=G&&id!=='water')t=j===G?3:1;
    const d=Math.hypot(x-L.light[0],(j-L.light[1])*1.1)/L.light[2],glow=on?(d<.5?1:d<1?0:-1):o.soft?0:-1;
    const c=Math.max(0,Math.min(5,t===0?(glow>0?1:0):t+glow-(on||t<2?0:1)));
    put(X,j,fire?(on?0xffe6ad:R[1]):R[c]);
  }
  if(id==='night')HUNG.slice(0,o.all).forEach(([u,y],i)=>{const X=X0+Math.round(u*(w-6))+2,on=o.lit&&i<o.lamps;for(let j=y-4;j<y-1;j++)put(X,j,on?0x3a3a3a:0x1a2430);put(X,y-1,0x6b5334);put(X+1,y-1,0x6b5334);for(let j=0;j<3;j++)for(let k=0;k<2;k++)put(X+k,y+j,on?(j<2?0xffe6ad:0xeb9d5d):0x24384a);});
  // on the way home there is no light but the one that is carried: a spark, what it shows of the roots, and what fell from it
  if(id==='road'){
    const ex=half+4,ey=26;
    if(o.lit)for(let j=6;j<G+1;j++)for(let i=1;i<w-1;i++){const d=Math.hypot(i-ex,(j-ey)*1.1),t=L.at(i-half+.5,j);if(d<14)put(X0+i,j,t>1||j>=G?R[d<8?5:4]:d<6?R[2]:R[1]);}
    for(const [x,y,c] of [[0,0,2],[2,0,2],[0,-2,2],[-5,2,1],[-9,-1,0],[-14,3,0]])for(let j=0;j<2;j++)for(let i=0;i<2;i++)put(X0+ex+x+i,ey+y+j,o.lit?[0x8a4a34,0xeb9d5d,0xffe6ad][c]:R[2]);
  }
}
/** A land that was never walked: the earth is whole there. It says that there is something, and not what. */
function shut(put,X0,w,k){for(let j=8;j<G-2;j++)for(let i=5;i<w-5;i++){const h=hash((i+(j>>2&1)*3)/6|0,j>>2,k);if(h>.55&&(i+(j>>2&1)*3)%6<4&&j%4<3)put(X0+i,j,h>.8?0x1c2627:0x151d20);}}
/** Where the lanterns of the night hang: strings of uneven length, no two rows alike. */
const HUNG=[[.06,13],[.2,22],[.33,11],[.46,19],[.58,28],[.13,29],[.4,27],[.72,24],[.85,15],[.95,21],[.27,17],[.66,17],[.52,10],[.9,29],[.02,21]];
const paint=(rect,W,H,f)=>{
  const px=new Int32Array(W*H).fill(-1);f((x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H)px[y*W+x]=c;});
  for(let y=0;y<H;y++)for(let x=0;x<W;){const c=px[y*W+x];let n=1;while(x+n<W&&px[y*W+x+n]===c)n++;if(c>=0)rect(x,y,n,1,c,1);x+=n;}
};
/** Past the fire: the nine lighthouses of the others, far off in the dark. They answer, or they do not (story.choice). */
function beyond(put,X0,w,o){
  const lit=o.lit&&o.answered,sea=G-5;
  for(let j=5;j<G+2;j++)for(let i=1;i<w-1;i++){const rib=Math.min(i,w-1-i);if(rib<1+hash(j>>2,i<w/2?31:32,4)*1.6||j<7+hash(i>>2,33,1)*2+Math.max(0,5-rib)*1.1)continue;
    const hill=sea-3-Math.sin(i*.11+1)*2-Math.sin(i*.043)*2;put(X0+i,j,j>=sea?(hash(i>>2,j,8)>.8?0x1c2f3a:0x101c25):j>hill?0x15222b:0x0b131a);}
  for(let k=0;k<9;k++){const X=X0+Math.round(3+(w-8)*(k+.5)/9),t=hash(k,3,7)>.5?1:0,y=sea-9-(k*5%4)-t*2;
    for(let j=y+2;j<sea;j++)for(let i=0;i<2;i++)put(X+i,j,i?0x22343f:lit?0x3d5560:0x3a4f5b);
    for(let j=0;j<2;j++)for(let i=0;i<2;i++)put(X+i,y+j,lit?0xffe6ad:0x2f434f);
    if(lit){put(X-1,y,0x6f5a3e);put(X-1,y+1,0x6f5a3e);put(X+2,y,0x6f5a3e);put(X+2,y+1,0x6f5a3e);for(const j of [1,3,4])put(X+(j&1),sea+j,0x8f744a);}}
}
/** A single land: the head of the leaf one rests on. */
export const vault=(rect,id,w,o)=>paint(rect,w,G+5,put=>land(put,id,0,w,{...o,soft:true}));   // (it is looked at close by: asleep, but not lost in the dark)
/** o: {w: how wide a land is, lit: the light has gone through, lamps, all, courts [3], known: the lands that were walked, beyond: how wide the far dark past the fire is, answered, rise: the px at which the root climbs to the fire} */
export function journey(rect,o){
  const w=o.w,end=w*LANDS.length,W=(o.rise?o.rise+8:end)+o.beyond;
  paint(rect,W,BAND,put=>{
    LANDS.forEach((id,k)=>o.known.includes(id)?land(put,id,k*w,w,{...o,court:o.courts[k-7]}):shut(put,k*w,w,k));
    // the root under them all, a thread of light in it once it has woken; it is thickest where it comes home
    const at=x=>G+5+Math.sin(x*.045)*1.6+Math.sin(x*.013+1)*1.4,one=(x,y,j)=>put(x,y,o.lit?(j?0xb27b46:0xffe6ad):(j?0x231a15:0x3a2c22)),last=o.rise?Math.min(end,o.rise):end;
    for(let x=0;x<last;x++){const y=Math.round(at(x)),th=2+(Math.sin(x*.07)>.3||x>end*.8?1:0);for(let j=0;j<th;j++)one(x,y+j,j);
      if(hash(x>>1,9,1)>.93&&x%2===0)for(let j=0;j<3;j++)put(x+(j>>1),y+th+j,o.lit?0x7a5a3a:0x231a15);}
    if(o.rise)for(let y=Math.round(at(last))+2;y>=0;y--){const q=1-y/at(last),X=Math.round(last+(o.rise-last)*Math.min(1,q*2.2)+Math.sin(y*.3)*1.2);for(let j=0;j<3;j++)one(X+j,y,j);}
    beyond(put,W-o.beyond,o.beyond,o);
  });
  return [W,BAND];
}
/** (v6.2) The ribbon of a page of the book, 20 x 20 for a border of 6: cloth that hangs from the edge of the glass, its hem cut in teeth.
 *  `on` is the page that lies open. */
export function ribbon(rect,on){
  const [o,a,b,c,s]=on?[0x0f1314,0x5b6e5e,0x2c312a,0x1f2421,0xe8c788]:[0x0b1416,0x35524a,0x263d38,0x1b2d2a,0x5f8272],N=20;
  rect(0,0,N,N-3,o,1);rect(1,0,N-2,N-4,b,1);rect(1,0,1,N-4,a,1);rect(N-2,0,1,N-4,c,1);rect(1,0,N-2,1,c,1);
  for(let x=3;x<N-3;x+=2)rect(x,N-7,1,1,s,1);                        // (the thread along the hem)
  rect(1,N-5,N-2,1,c,1);for(let x=1;x<N-1;x+=4){rect(x,N-4,2,2,o,1);rect(x,N-4,2,1,b,1);}
}
