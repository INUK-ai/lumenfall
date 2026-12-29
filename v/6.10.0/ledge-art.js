// What a ledge is made of (v5.13, docs/decisions/0057), moulded and lit like all that stands before the wall. Until then each was one strip ten
// px deep, ruled at both edges: the region had only its colour. Now the region is in its form: a cornice of the court, a gutter of the
// waterways, a beam of the bell house, a living root, a shelf of the archive, an iron arch of the greenhouse. Where one stands is told as
// it always was, by one straight line of light along the top (art.js); nothing of what is here goes over it.
import { ell, cap, limb, poly, cutBy, within, mould, hash } from './mould.js';
import { STONE, MOSS, GOLD, WATER, HAZE, BRONZE, VERDIGRIS, TIMBER, FROST, IVORY, IRON as IRONS } from './ramps.js';
const D=34;                                                            // the top of it lies so many px over the foot of the drawing
const rnd=s=>{let k=0;return (a=0,b=1)=>a+(b-a)*hash(++k*7+3,s*31+11,s+5);};
/** A long thing from x0 to x1 whose under side goes up and down: d(x) is how deep it is there. round: 0 cut square, 1 turned. */
const bar=(x0,x1,d,round=0,top=-D)=>{let m=0;for(let x=x0;x<=x1;x+=2)m=Math.max(m,d(x));return {b:[x0-1,top,x1+1,top+m+1],at(x,y){if(x<x0||x>x1||y<top)return null;const h=d(x),v=(y-top)/h;if(v>1||h<1)return null;const e=Math.min(x-x0,x1-x),n=e<3?(x-x0<x1-x?-.6:.6):0,ny=round?(v*2-1)*.98:v<.2?-.8:v>.82?.75:-.12;return [n,ny,Math.sqrt(Math.max(.02,1-ny*ny)),(x-x0)/(x1-x0),v];}};};
/** Lengths that fill w, none like the one before. */
const lengths=(r,x0,x1,lo,hi)=>{const out=[];for(let x=x0;x<x1;){let n=Math.round(r(lo,hi)/2)*2;if(x1-x-n<lo*.6)n=x1-x;out.push([x,x+n]);x+=n;}return out;};
const tuft=(x,r,n=3,l=7,y=-D+9)=>[limb([[x,y],[x+r(-2,2),y+l*.5],[x+r(-3,3),y+l]],1.1,.9),MOSS,.15,.5];
/** A string of ivy under it. */
const string=(x,y,l,r)=>[[limb([[x,y],[x+r(-2,2),y+l*.5],[x+r(-2,2),y+l]],1),MOSS,.08,.3],...[...Array(Math.max(1,Math.floor(l/3.4))).keys()].map(i=>[ell(x+(i&1?2:-2),y+2+i*3.4,2.4-i*.1,1.6,i&1?.5:-.5),MOSS,.16,.56,{steps:3}])];

const KIND={
  // a cornice: blocks with a moulded lip, a row of teeth under it, scrolls at its two ends, and a corner gone
  court(r,s,a,b){
    const out=[],w=b-a,gone=[r(a+w*.22,a+w*.5),w>120?r(a+w*.6,a+w*.8):1e4],deep=x=>{const g=Math.min(...gone.map(q=>Math.abs(x-q)));return g<10?Math.min(13,8+Math.floor(g/3)*1.7):13;};
    if(w>60)for(let x=a+20;x<b-20;x+=10)if(gone.every(q=>Math.abs(x+2-q)>12)&&hash(x|0,3,s)>.12)out.push([poly([x,-D+11,x+5.4,-D+11,x+5,-D+17,x+.4,-D+17],[-.35,-.1,.9]),STONE,.22,.52]);
    for(const [x0,x1] of lengths(r,a,b,18,34))out.push([bar(x0,x1-(x1<b?1:0),x=>deep(x)),STONE,.2,.68,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>v>.42&&v<.56?-2:x>x1-2.2&&x1<b?-2:hash(Math.floor(x/3),Math.floor(y/2),s)<.13?-1:0}]);
    for(const [x,k] of [[a+6.5,-1],[b-6.5,1]])out.push([ell(x,-D+14,7,7),STONE,.16,.64,{tex:(nx,ny,nz,u,v)=>{const q=Math.hypot(u,v),t=Math.atan2(v,u*k);return Math.abs(((q*7-t*.55)/2.1%1+1)%1-.5)<.2?-3:0;}}],[poly([x-6,-D+18,x+6,-D+18,x+1,-D+26,x-1,-D+26],[-.2,.2,.9]),STONE,.12,.4]);
    if(w>50)out.push(...string(a+r(18,w*.4),-D+13,r(10,18),r));if(w>90)out.push(...string(b-r(18,w*.35),-D+13,r(7,14),r));
    return out;
  },
  // a gutter of old bronze in a bed of stone: bands round it, and it drips
  water(r,s,a,b){
    const out=[[bar(a,b,()=>6),STONE,.2,.62,{tex:(nx,ny,nz,u,v,x)=>hash(Math.floor(x/14),2,s)<.4&&v<.7?-1:0}],[bar(a+3,b-3,()=>10,1,-D+5),VERDIGRIS,.02,.72,{steps:5,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor(x/4),Math.floor(y/3),s)<.14?-1:0}]];
    for(const [x0] of [[a+1],...lengths(r,a+18,b-8,24,40).slice(0,-1).map(([,x])=>[x]),[b-8]])out.push([bar(x0,x0+7,()=>13.4,1,-D+3.4),BRONZE,.1,.6],[ell(x0+3.5,-D+8,1.3,1.3),BRONZE,.6,.8]);
    for(let i=0,n=1+(b-a>90);i<n;i++){const x=r(a+14,b-14),l=r(4,11);out.push([cap(x,-D+15,x,-D+15+l,1.1,1),WATER,.45,.65],[ell(x,-D+16+l,1.5,1.7),WATER,.8,1]);}
    if(b-a>70)out.push([ell(r(a+20,b-20),-D+15,4,1.8),MOSS,.2,.55]);return out;
  },
  // a beam: grain, a split, straps of bronze with their studs, the end grain at both ends
  bell(r,s,a,b){
    const split=r(a+20,b-20),out=[[bar(a+3,b-3,x=>12+Math.sin(x*.05+s)*1.1),TIMBER,.12,.78,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>{const k=Math.sin(x*.07+Math.floor(y/2)*1.9+s)+Math.sin(x*.023+Math.floor(y/2)*.8);return Math.abs(y+D-6-Math.sin((x-split)*.13)*1.4)<.9&&Math.abs(x-split)<13?-4:k>1.1?1:k<-1.2?-2:0;}}]];
    for(const x of [a+2.4,b-2.4])out.push([ell(x,-D+6.6,3.4,6.6),TIMBER,.35,.7,{tex:(nx,ny,nz,u,v)=>{const q=Math.hypot(u,v);return Math.abs(((q*2.6)%1)-.5)<.17?-2:0;}}]);
    for(const x of [a+10,b-18])out.push([poly([x,-D,x+8,-D,x+8,-D+14.4,x+4,-D+18,x,-D+14.4],[-.3,-.3,.9]),BRONZE,.1,.42,{tex:(nx,ny,nz,u)=>u<.2?1:u>.8?-2:0}],[[ell(x+4,-D+4.6,1.4,1.4),ell(x+4,-D+11,1.4,1.4)],BRONZE,.5,.7]);
    if(b-a>90){const x=(a+b)/2+r(-14,14);out.push([limb([[x,-D+12],[x,-D+19]],1),BRONZE,.2,.4],[ell(x,-D+21,2.6,2.6),BRONZE,.15,.6]);}
    return out;
  },
  // a root that grew level: strands that wind over each other, thick and thin, its two ends gone back down
  root(r,s,a,b){
    const w=b-a,out=[],y=(x,k)=>-D+7.4+k*2.2+Math.sin(x*.045+s+k*2.1)*1.4,th=x=>{const e=Math.min(x-a,b-x);return Math.min(1,.45+e/26);};
    const strand=(k,R,lo,hi,ph)=>{const P=[];for(let x=a;x<=b+.1;x+=Math.max(6,w/18))P.push([x,y(x,k)+Math.sin(x*.09+ph)*2]);P[P.length-1][0]=b;return [P.slice(1).map((p,i)=>cap(...P[i],...p,R*th(P[i][0]),R*th(p[0]))),TIMBER,lo,hi,{steps:5,tex:(nx,ny,nz,u,v,x,Y)=>{const g=Math.sin(x*.06+Math.floor((Y+99)/2)*1.7+k)+Math.sin(x*.021+Math.floor((Y+99)/2)*.9);return g>1.25?1:g<-1.25?-2:0;}}];};
    for(let i=0,n=2+Math.floor(w/44);i<n;i++){const x=a+10+(i+r(.1,.9))*(w-20)/n,l=r(7,18);out.push([limb([[x,-D+8],[x+r(-3,3),-D+8+l*.5],[x+r(-5,5),-D+9+l]],1.9,1),TIMBER,.1,.45]);}
    out.push(strand(1.6,5,.08,.5,0),strand(.6,5.4,.14,.72,2.4),strand(-.7,3.8,.3,.95,4.4));
    for(const [x,k] of [[a+1,-1],[b-1,1]])out.push([limb([[x-k*3,-D+5],[x+k*1.6,-D+9],[x+k*.6,-D+16],[x-k*2.4,-D+20]],3.2,1.2),TIMBER,.12,.6]);
    out.push([within(bar(a+4,b-4,()=>4),{b:[a,-D,b,0],at:(x,Y)=>hash(Math.floor((x+400)/9),3,s)<.42&&Y<-D+2.2+Math.sin(x*.9)*1.1?1:null}),MOSS,.4,.8]);
    return out;
  },
  // a shelf: a board with an edge turned on a lathe, an apron cut in scallops, carved brackets, and what was put away under it
  book(r,s,a,b){
    const n=Math.max(2,Math.round((b-a-24)/16)),q=(b-a-24)/n,ap=x=>{const u=((x-a-12)/q%1+1)%1;return 5+3.6*Math.sin(u*Math.PI);};
    const out=[[bar(a+12,b-12,ap,0,-D+6),TIMBER,.08,.42,{tex:(nx,ny,nz,u,v,x)=>{const k=((x-a-12)/q%1+1)%1;return Math.abs(k-.5)<.09&&v>.3&&v<.72?-2:0;}}],[bar(a,b,()=>7),TIMBER,.2,.84,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>v>.45&&v<.62?-3:Math.sin(x*.06+s)+Math.sin(x*.021)>1.2?-1:0}]];
    for(const [x,k] of [[a+3,1],[b-3,-1]])out.push([limb([[x,-D+7],[x,-D+13],[x+k*1.5,-D+19],[x+k*1,-D+23]],3.6,1.5),TIMBER,.14,.62],[ell(x+k*4,-D+10,3.4,3.4),TIMBER,.16,.62,{tex:(nx,ny,nz,u,v)=>Math.abs(Math.hypot(u,v)-.55)<.16?-2:0}]);
    out.push([poly([(a+b)/2-7,-D+7,(a+b)/2+7,-D+7,(a+b)/2+5,-D+11.6,(a+b)/2-5,-D+11.6],[-.2,-.3,.9]),BRONZE,.3,.6,{tex:(nx,ny,nz,u,v)=>v>.35&&v<.6&&u>.25&&u<.75?-3:0}]);
    return out;
  },
  // iron of the greenhouse: a rail, a flat arch under it, and between them panes, some of them gone
  glass(r,s,a,b){
    const w=b-a,n=Math.max(2,Math.round(w/19)),q=w/n,arch=x=>{const u=(x-a)/w*2-1;return 7.4+9.4*u*u*u*u+2*u*u;},out=[];
    out.push([within(bar(a+2,b-2,arch,0,-D+3),{b:[a,-D,b,0],at:(x,y)=>hash(Math.floor((x-a)/q),4,s)<.7?1:null}),FROST,.04,.3,{flat:1,tex:(nx,ny,nz,u,v,x,y)=>{const k=((x-a)/q%1+1)%1*q;return Math.abs(k-(y+D)*.7-2)<1.5?3:0;}}]);
    const rib=[];for(let x=a+2;x<b-2;x+=4)rib.push(cap(x,-D+3+arch(x),Math.min(b-2,x+4),-D+3+arch(Math.min(b-2,x+4)),1.5));out.push([rib,VERDIGRIS,.08,.5]);
    for(let i=1;i<n;i++)out.push([cap(a+i*q,-D+3,a+i*q,-D+3+arch(a+i*q),1.2),VERDIGRIS,.06,.42]);
    out.push([bar(a,b,()=>5.4),VERDIGRIS,.1,.66,{tex:(nx,ny,nz,u,v,x)=>((x-a)/q%1+1)%1<.12?1:0}]);
    for(const [x,k] of [[a+3,1],[b-3,-1]])out.push([poly([x-3,-D+3,x+3,-D+3,x+2,-D+20,x-2,-D+20],[-.4*k,-.2,.9]),VERDIGRIS,.1,.56],[ell(x,-D+22,2.6,2.6),BRONZE,.15,.6]);
    if(w>60)out.push(...string(a+r(14,w*.5),-D+12,r(8,15),r));return out;
  },
  // (v6.7) the silver way: a thin black slab that a rod of brass carries, a small blind glass let into its middle
  silver(r,s,a,b){
    const out=[[bar(a,b,()=>8),STONE,.12,.6,{tex:(nx,ny,nz,u,v,x)=>hash(Math.floor(x/11),3,s)<.3?-1:0}],[bar(a+2,b-2,()=>5,1,-D+7),BRONZE,.1,.62,{steps:4}]],m=(a+b)/2;
    for(const [x,k] of [[a+3.5,1],[b-3.5,-1]])out.push([ell(x,-D+10,3.4,3.4),BRONZE,.2,.8]);
    out.push([ell(m,-D+13,7,6),BRONZE,.12,.7],[ell(m,-D+13,4.8,4),HAZE,.05,.3,{flat:1}],[poly([m-1,-D+10,m+2,-D+10,m-1,-D+16,m-3,-D+15]),FROST,.2,.4,{flat:1}]);return out;
  },
  // (v6.8) the shade: a plank bound to its root with strips of linen
  shade(r,s,a,b){
    const out=[[limb([[a+2,-D+9],[(a+b)/2,-D+13],[b-2,-D+8]],4.4,3),TIMBER,.08,.5],[bar(a,b,()=>8),TIMBER,.18,.8,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>v>.45&&v<.6?-3:hash(Math.floor(x/9),2,s)<.25?-1:0}]];
    for(const q of [.2,.8]){const x=a+(b-a)*q;out.push([poly([x-4,-D+2,x+4,-D+2,x+3,-D+15,x+1,-D+19,x-3,-D+14],[-.2,-.2,.95]),STONE,.4,.74,{tex:(nx,ny,nz,u,v,X)=>Math.floor(X)%4===0?-1:0}]);}return out;
  },
  // (v6.9) the lighthouse: a plate of iron on two brackets, riveted, its underside open work
  tower(r,s,a,b){
    const out=[],n=Math.max(2,Math.round((b-a)/13));for(let i=0;i<=n;i++){const x=a+4+(b-a-8)*i/n;out.push([cap(x-3,-D+8,x+3,-D+14,1.5),IRONS,.1,.5]);}
    out.push([bar(a+3,b-3,()=>3,1,-D+13),IRONS,.1,.55],[bar(a,b,()=>8),IRONS,.3,.86,{steps:4,tex:(nx,ny,nz,u,v,x)=>((x-a)%19)<1.2?-2:hash(Math.floor(x/7),2,s)<.2?-1:0}]);
    for(let x=a+5;x<b-4;x+=19)out.push([ell(x+4,-D+5,1.6,1.6),BRONZE,.4,.95]);
    for(const [x,k] of [[a+4,1],[b-4,-1]])out.push([poly([x-2*k,-D+8,x+9*k,-D+8,x-2*k,-D+21],[-.3*k,-.2,.9]),IRONS,.12,.62]);return out;
  },
  // salt: beds of it laid down and eaten away from under
  salt(r,s,a,b){
    const deep=x=>{const e=Math.min(x-a,b-x);return Math.min(14,6+e*.32)+Math.sin(x*.11+s)*2+Math.sin(x*.31+s*2)*1.2;};
    const out=[[bar(a,b,deep),STONE,.24,.74,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>{const k=Math.floor((y+D+Math.sin(x*.05+s)*1.4)/3);return k%2?-1:hash(Math.floor(x/5),k,s)<.2?1:0;}}]];
    for(let i=0,n=2+Math.floor((b-a)/50);i<n;i++){const x=r(a+12,b-12),l=r(4,11);out.push([cap(x,-D+11,x+r(-1,1),-D+12+l,2.6,1),IVORY,.1,.5]);}return out;
  },
  // snow: a slab with its cap, and ice under it, short and blunt: it does not hurt, so it is not pointed
  snow(r,s,a,b){
    const out=[];for(let x=a+6;x<b-6;x+=r(5,11)){const l=r(3,8);out.push([limb([[x,-D+9],[x,-D+10+l]],2.3,1.5),FROST,.2,.58]);}
    for(const [x0,x1] of lengths(r,a,b,18,34))out.push([bar(x0,x1-(x1<b?1:0),()=>11),STONE,.2,.6,{tex:(nx,ny,nz,u,v,x,y)=>x>x1-2.2&&x1<b?-2:hash(Math.floor(x/3),Math.floor(y/2),s)<.13?-1:0}]);
    out.push([bar(a-1,b+1,x=>4.4+Math.sin(x*.16+s)*1.3+Math.sin(x*.05)*1,1),IVORY,.25,.62,{steps:3}]);return out;
  },
};
KIND.road=KIND.root;KIND.mint=(r,s,a,b)=>[...KIND.court(r,s,a,b),...string(a+r(8,20),-D+12,r(10,18),r),...string(b-r(8,24),-D+12,r(8,16),r)];
export const LEDGE_DEEP=D,LEDGE_KINDS=Object.keys(KIND);
/** The ledge of a region, w px wide. It is stamped with its middle over the ledge's middle and its foot LEDGE_DEEP px under the ledge's top. */
const LEDGES=new Map();
export function ledgeArt(region,w,seed){
  const key=region+w+':'+seed%97;let m=LEDGES.get(key);if(!m)LEDGES.set(key,m=moulded(region,w,seed));return m;
}
function moulded(region,w,seed){
  const s=seed%97,m=mould(KIND[region](rnd(s),s,-w/2,w/2)),up=m.h-D;if(up<=0)return m;
  const R=[];for(let k=0;k<m.runs.length;k+=5)if(m.runs[k+1]>=up)R.push(m.runs[k],m.runs[k+1]-up,m.runs[k+2],m.runs[k+3],m.runs[k+4]);   // (nothing stands over the line one treads on)
  return {w:m.w,h:D,runs:Float64Array.from(R)};
}
/** Where nothing is overhead a lamp hangs from a post: h px high, its arm to the left as far as the lamp is from it (19 px). */
const POSTS=new Map();
export function lampPost(h){
  let m=POSTS.get(h);if(m)return m;
  POSTS.set(h,m=mould([[cap(0,0,0,-h+2,3.2,2.4),TIMBER,.04,.62,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x+9)/2),Math.floor(y/5),3)<.2?-1:0}],[cap(3,-h+7,-20,-h+5,2,1.5),TIMBER,.08,.7],[cap(0,-h+22,-13,-h+7,1.5,1.2),TIMBER,.04,.5],[[ell(0,-h+2,3.2,2),ell(-19,-h+6,2.2,2.2)],BRONZE,.15,.7],[ell(0,-1,6,2.6),STONE,.12,.5]]));
  return m;
}
