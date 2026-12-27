// The things that stand about in the rooms, moulded as the creatures are (v5.12, docs/decisions/0056): urns, drums of columns, heads of
// statues, books, ferns and flowers. Until then each was one small map of letters, stamped over and over. Here every kind is made in four
// takes, by a seed: no two beside each other are the same. Sizes are px of the picture; `w` and `h` of a thing are units of the room.
import { ell, cap, limb, poly, cutBy, within, lathe, mould, hash } from './mould.js';
import { STONE, MOSS, GOLD, WATER, HAZE, BRONZE, VERDIGRIS, RUST, TIMBER, FROST, BRIAR, IVORY, WOOD } from './ramps.js';
/** Clay that has lain in the damp: darker than anything one could take up. */
const CLAY=[0x2a1f1e,0x3b2621,0x4d2e25,0x5f3628,0x73402d,0x8a4d34,0x9c5c3e];
const rnd=s=>{let k=0;return (a=0,b=1)=>a+(b-a)*hash(++k*7+3,s*31+11,s+5);};
const DARK=[HAZE,0,.06,{flat:1}],pick=(r,l)=>l[Math.floor(r()*l.length)];
/** Earth and moss gathered about its foot: what has lain for long does not lie on the floor but in it. */
const bed=(r,w,y=.6)=>[[...Array(4).keys()].map(i=>ell(-w+w*2*(i+.5)/4+r(-2,2),y,r(3,5),r(1.4,2.8))),MOSS,.16,.52];
const grime=s=>(nx,ny,nz,u,v,x,y)=>hash(Math.floor((x+90)/3),Math.floor((y+90)/2),s)<.16?-1:0;
const mossOn=(shape,s,lim=-.3)=>[shape,MOSS,.26,.64,{tex:(nx,ny,nz,u,v,x,y)=>ny<lim-hash(Math.floor((x+99)/3),2,s)*.4?(hash(Math.floor(x/2),Math.floor(y/2),s)<.3?1:0):null}];
const crack=(x0,y0,s,n=5)=>{const p=[[x0,y0]];for(let i=1;i<=n;i++)p.push([p[i-1][0]+(hash(i,3,s)-.45)*5,p[i-1][1]+2+hash(i,5,s)*2]);return p;};
const cracked=(pts,d=-3)=>(nx,ny,nz,u,v,x,y)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,e]=pts[i];if(y>=b&&y<e){const X=a+(c-a)*(y-b)/(e-b);if(Math.abs(x-X)<.9)return d;}}return 0;};
const both=(...f)=>(...a)=>f.reduce((n,g)=>n+(g(...a)||0),0);

const urnR=(w,neck)=>q=>q<.07?neck+2.2:q<.2?neck:q<.86?neck+(w-neck)*Math.sin(Math.min(1,(q-.2)/.62)*Math.PI*.78+.12)**.9:3.4+(q-.86)*16;
const DRAW={
  URN(r,s){
    const H=r(27,33),w=r(8.5,10.5),k=r(3,4),ramp=pick(r,[CLAY,BRONZE,CLAY]),b=lathe(0,-H,0,urnR(w,k)),lines=[.33+r(0,.05),.58];
    return [bed(r,9),[[...limb([[-k,-H*.86],[-w*.95,-H*.82],[-w*.8,-H*.6]],1.5,1.1),...limb([[k,-H*.86],[w*.95,-H*.82],[w*.8,-H*.6]],1.5,1.1)],ramp,.05,ramp===CLAY?.7:.3],
      [b,ramp,ramp===CLAY?.1:.06,ramp===CLAY?.9:.5,{steps:5,tex:both((nx,ny,nz,u,q)=>lines.some(l=>Math.abs(q-l)<.026)?-2:q>lines[0]&&q<lines[1]&&Math.abs(((u*2.4+2+(Math.floor((q-lines[0])*18)&1)*.5)%1)-.5)<.17?1:0,cracked(crack(r(0,4),-H*.72,s)),grime(s))}],
      [ell(0,-H+.8,k+1,1.1),...DARK],mossOn(b,s,-.62)];
  },
  URN_BROKEN(r,s){
    const w=r(9,11),ramp=pick(r,[CLAY,CLAY,BRONZE]),a=r(-.12,.12),b=ell(-1,-w*.82,w*1.35,w*.92,a),bite=[ell(w*1.05,-w*1.15,w*.72,w*.8,.3),poly([w*.4,-w*2,w*.75,-w*1.1,w*.55,-w*.7,w*.9,-w*.3,w*2,-w*.4,w*2,-w*2])];
    return [bed(r,12),[within(ell(w*.55,-w*.82,w*.55,w*.72,a),b),HAZE,0,.12,{flat:1}],[cutBy(b,...bite),ramp,ramp===CLAY?.1:.06,ramp===CLAY?.9:.5,{steps:5,tex:both((nx,ny,nz,u)=>Math.abs(u+.35)<.05||Math.abs(u+.1)<.04?-2:0,grime(s))}],
      [poly([w*1.3,-1,w*1.55,-6.5,w*2.05,-4,w*1.95,0]),ramp,.1,.55],[poly([-w*1.9,0,-w*1.75,-3.6,-w*1.35,-1]),ramp,.1,.5],mossOn(cutBy(b,...bite),s,-.55)];
  },
  DRUM(r,s){
    const R=r(9.5,11.5),L=r(17,24),y=-R+1,flute=(nx,ny,nz,u,v,x,Y)=>Math.abs((((Y-y)/R*1.45+9)*2.4)%1-.5)<.17?-2:0;
    const body={b:[-L/2,y-R,L/2+5,y+R],at(x,Y){const v=(Y-y)/R;if(Math.abs(v)>=1)return null;const e=Math.sqrt(1-v*v)*4.4;return x>-L/2-e*.3+(hash(Math.floor(Y/3),4,s)*2.4)&&x<L/2+e?[-.12,v,Math.sqrt(1-v*v),(x+L/2)/L,v]:null;}},end=ell(L/2,y,4.6,R);
    return [bed(r,13),[body,STONE,.16,.68,{steps:5,tex:both(flute,cracked(crack(r(-5,2),y-R,s,7)),grime(s))}],[end,STONE,.3,.5,{flat:1,tex:(nx,ny,nz,u,v)=>{const q=Math.hypot(u,v);return q>.86?-2:Math.abs(q-.55)<.07?-1:0;}}],[ell(L/2+.3,y,1.4,2),...DARK],mossOn(body,s,-.5)];
  },
  CAPITAL(r,s){
    const w=r(12,14),a=r(-.1,.1),vol=k=>ell(k*(w-1.5),-9,5.4,5.6),curl=(x,y,k)=>{const X=x-k*(w-1.5),Y=y+9,q=Math.hypot(X,Y),an=Math.atan2(Y,X*k);return Math.abs(((q-an*.55)/1.9%1+1)%1-.5)<.2&&q<5?-2:0;};
    return [[poly([-w+3,0,-w+5,-6,w-5,-6,w-3,0],[-.1,-.1,.9]),STONE,.12,.4,{tex:both((nx,ny,nz,u,v,x)=>Math.abs(((x+60)/4)%1-.5)<.16?-2:0,grime(s))}],
      [poly([-w,-13,w,-13,w-2,-6,-w+2,-6],[-.2,-.4,.9]),STONE,.16,.5,{tex:both((nx,ny,nz,u,v)=>v>.45&&v<.62?-2:0,grime(s))}],
      ...[-1,1].map(k=>[vol(k),STONE,.14,.56,{steps:4,tex:(nx,ny,nz,u,v,x,y)=>curl(x,y,k)}]),
      [poly([-w-2.5,-16.5,w+2,-17.5,w+1.4,-13,-w-1.6,-12.6],[-.25,-.75,.6]),STONE,.2,.62,{tex:both((nx,ny,nz,u,v)=>v>.72?-2:0,cracked(crack(r(-6,6),-17,s,3)))}],mossOn(poly([-w-2.5,-16.5,w+2,-17.5,w+1.4,-13,-w-1.6,-12.6],[-.2,-.9,.3]),s,-.62),bed(r,w+1,-3)];
  },
  STATUE_HEAD(r,s){
    // the head of someone kept in stone, sunk to the lips and leaning, its eyes shut
    const a=r(.1,.3)*(r()<.5?-1:1),c=Math.cos(a),q=Math.sin(a),Y=-12-r(0,2.5),R=[11,14.5],sk=ell(0,Y,R[0],R[1],a);
    const at=(x,y)=>[(x*c+(y-Y)*q),(-x*q+(y-Y)*c)];                                             // along the face, down the face, px
    return [bed(r,13),[ell(0,Y-1,R[0]+2.4,R[1]+.6,a),STONE,.06,.42,{tex:(nx,ny,nz,u,v)=>Math.abs(((Math.atan2(v,u)*4+20)%1)-.5)<.17?-2:0}],
      [sk,STONE,.2,.72,{steps:5,tex:both((nx,ny,nz,u,v,x,y)=>{const [X,V]=at(x,y),e=Math.abs(X-.6);
        if(V<-7.4+Math.cos(X*1.25)*1.1)return -4;                                                    // the edge of its hair
        if(e>2.4&&e<7.6){if(V>-2.6-(e-5)**2*.12&&V<-.9-(e-5)**2*.12)return -4;if(V>-.9-(e-5)**2*.12&&V<1.9-(e-5)**2*.2)return 1;if(V>=1.9-(e-5)**2*.2&&V<3.3-(e-5)**2*.2)return -3;}   // brow, lid, lash
        if(V>-2.4&&V<5.4){if(X>-1&&X<.8)return 2;if(X>=.8&&X<2.6)return -3;}if(V>=5.4&&V<6.8&&e<2.6)return -3;   // the nose
        if(V>=8.6&&V<10&&e<3.6)return -4;return 0;},cracked(crack(r(-7,7),Y-13,s,6)),grime(s))}],mossOn(ell(0,Y-1,R[0]+2.4,R[1]+.6,a),s,-.66)];
  },
  SKULL(r,s){
    // of no beast that is left: a long muzzle and one horn whole
    return [bed(r,9),[limb([[-6,-9],[-11,-12],[-12-r(0,3),-15-r(0,4)],[-9-r(-2,4),-17-r(0,7)]],2.4,.7),IVORY,.02,.42,{tex:(nx,ny,nz,u)=>Math.abs((u*4)%1-.5)<.2?-1:0}],[limb([[-2,-11],[-2-r(0,4),-13-r(0,8)]],2.2,r(.8,1.6)),IVORY,.02,.36],
      [ell(-3,-6.6,7,6.2),IVORY,0,.42,{steps:5,tex:grime(s)}],[cap(2,-5.4,13,-2.8,4,2.3),IVORY,.02,.4,{steps:4}],
      [ell(-.4,-6.8,2.5,2.4),...DARK],[ell(12,-3.6,1.5,1.1),...DARK],[[...Array(4).keys()].map(i=>cap(4+i*2.4,-1.6,4+i*2.4,-.6,.7)),IVORY,.3,.6],mossOn(ell(-3,-6.6,7,6.2),s,-.66)];
  },
  BONES(r,s){return [bed(r,8),[[...limb([[-9,-1.6],[7,-3.4]],1.3),ell(-9.6,-2.4,1.8,1.6),ell(-9,-.8,1.7,1.4),ell(7.6,-4.2,1.8,1.6),ell(8,-2.6,1.7,1.4)],IVORY,.02,.34],...[0,1,2].map(i=>[limb([[-3+i*4,0],[-5+i*4+r(-1,1),-4-r(0,4)],[-2+i*4+r(-1,2),-5-r(1,6)]],1.1,.8),IVORY,0,.3])];},
  BOOKS(r,s){
    const out=[],inks=[CLAY,VERDIGRIS,BRONZE,TIMBER,WATER];let y=0;const n=3+Math.floor(r()*2.4);
    for(let i=0;i<n;i++){const w=r(10,14)-i*.6,h=Math.round(r(4,6)),x=Math.round(r(-2.5,2.5)),ramp=inks[(i+Math.floor(s*1.7))%5];
      out.push([poly([x-w,y-h,x+w,y-h,x+w,y,x-w,y],[-.2,-.5,.8]),ramp,ramp===CLAY?.2:.1,ramp===CLAY?.8:.4,{tex:(nx,ny,nz,u,v,X,Y)=>v<.22?1:v>.8?-2:u<.1||Math.abs(u-.18)<.03?-1:0}],
        [poly([x+w*.12,y-h+1.3,x+w-1.2,y-h+1.3,x+w-1.2,y-1.3,x+w*.12,y-1.3],[0,-.2,.9]),IVORY,.04,.28,{tex:(a,b,c,u,v,X,Y)=>Math.floor(Y)%2?-1:0}]);y-=h;}
    if(r()<.6)out.push([poly([-9,y-1,-1,y-3.4,0,y,-8,y+.6],[-.5,-.7,.5]),IVORY,.1,.4,{tex:(a,b,c,u,v)=>Math.abs(v-.5)<.12&&u>.2?-1:0}],[poly([0,y,1,y-3.4,9,y-1.6,8,y+.6],[.2,-.8,.5]),IVORY,.08,.36,{tex:(a,b,c,u,v)=>Math.abs(v-.5)<.12&&u<.8?-1:0}]);
    return out;
  },
  PEBBLES(r,s){return [bed(r,7),...[...Array(4).keys()].map(i=>{const w=r(1.8,4),x=-8+i*5+r(-1.5,1.5);return [ell(x,-w*.5,w,w*.72),STONE,.14,.62,{steps:3}];})];},
  SCONCE(r,s){return [[poly([-4,-15,4,-15,2.6,-4,0,0,-2.6,-4],[-.2,-.2,.9]),BRONZE,.12,.5],[ell(0,-12,2,2),VERDIGRIS,.3,.7],[limb([[0,-6],[0,-4],[0,-9]],1.2),BRONZE,.3,.6],[lathe(0,-19,-14,q=>5.4-q*3),BRONZE,.12,.66],[ell(0,-20.6,2.4,2.8),GOLD,.6,1,{glow:1,steps:2}],[ell(.2,-23,1.1,1.6),GOLD,.9,1,{glow:1}]];},
  /** (v5.13) A lamp on its chain: the glass lies 8 to 23 px over its foot, 10 px wide, where art.js puts the flame and the light. */
  LAMP(r,s){return [[cutBy(ell(0,-34,2.8,3),ell(0,-34,1.3,1.5)),BRONZE,.2,.72],[cap(0,-31,0,-28,1.5),BRONZE,.2,.6],
    [{b:[-5,-23,5,-8],at:(x,y)=>Math.abs(x)<5&&y>-23&&y<-8?[0,0,1,x/5,(y+15.5)/7.5]:null},GOLD,.5,.5,{glow:1,flat:1,tex:(nx,ny,nz,u,v)=>{const q=Math.hypot(u,v*.8);return q<.45?3:q<.8?1.6:0;}}],
    [[cap(-5.6,-23,-5.6,-7,1.1),cap(5.6,-23,5.6,-7,1.1)],BRONZE,.12,.7],[lathe(0,-30,-22,q=>q>.86?8.6:1.8+q*6.4),BRONZE,.06,.74,{steps:5,tex:(nx,ny,nz,u,q)=>q>.86?1:Math.abs(u)<.12||Math.abs(Math.abs(u)-.62)<.09?-1:0}],
    [lathe(0,-9,-4,q=>7.6-q*4),BRONZE,.08,.78],[ell(0,-3.4,2.4,2.2),BRONZE,.2,.8],[ell(0,-1,1,1.2),BRONZE,.3,.6]];},
  FERN_A(r,s){return fern(r,s,7,r(17,21),1);},
  FERN_B(r,s){return fern(r,s,5,r(12,15),1);},
  TUFT(r,s){return [bed(r,6),...blades(r,11,r(10,14),9,1.25,MOSS,.12,.66)];},
  REEDS(r,s){
    const out=[bed(r,7),...blades(r,7,r(20,25),8,1.35,MOSS,.1,.5)],n=2+Math.floor(r()*2);
    for(let i=0;i<n;i++){const x=-5+i*5+r(-1,1),h=r(24,31),k=r(-2.4,2.4);out.push([limb([[x,0],[x+k*.4,-h*.55],[x+k,-h]],.95,.8),MOSS,.3,.6],[cap(x+k,-h+1,x+k*1.15,-h-6,1.9),TIMBER,.12,.66,{steps:4}],[cap(x+k*1.15,-h-7,x+k*1.2,-h-10,.8),BRONZE,.5,.8]);}
    return [...out,...blades(r,5,r(9,12),8,1.3,MOSS,.25,.75)];
  },
  // bells of mint on a bowed stem (no light of their own: what glows can be taken, or bites)
  FLOWER_A(r,s){
    const out=[bed(r,6),...blades(r,6,r(8,11),7,1.4,MOSS,.12,.6)];
    for(let i=0;i<2;i++){const d=i?1:-1,h=r(16,21)-i*4,x=d*r(4,6);out.push([limb([[d,0],[d*.6,-h*.7],[x*.7,-h],[x,-h+2]],1,.8),MOSS,.3,.7],
      [lathe(x,-h+1.6,-h+8.4,q=>1.4+q*2.4+(q>.7?(q-.7)*5:0)),FROST,.08,.54,{steps:4,tex:(nx,ny,nz,u)=>Math.abs(u)<.16?-1:0}],[ell(x,-h+8.6,1.5,1.2),GOLD,.35,.35,{flat:1}]);}
    return out;
  },
  // a head of rust petals open to the light
  FLOWER_B(r,s){
    const h=r(15,20),x=r(-2,2),out=[bed(r,6),[limb([[0,0],[x*.3,-h*.5],[x,-h]],1.1,.9),MOSS,.25,.65],[poly([0,-h*.35,-7,-h*.55,-9,-h*.42,-5,-h*.28],[-.4,-.6,.6]),MOSS,.25,.7],[poly([0,-h*.45,6,-h*.7,8.5,-h*.6,5,-h*.4],[.2,-.7,.6]),MOSS,.2,.62]];
    for(const k of [-2,2,-1,1,0]){const a=-Math.PI/2+k*.62;out.push([ell(x+Math.cos(a)*4.2,-h+Math.sin(a)*3.6,4,2.1,a),k%2?CLAY:BRIAR,k%2?.25:.02,k%2?.8:.4,{steps:4}]);}
    out.push([ell(x,-h+.4,2.2,1.7),GOLD,.15,.5,{steps:2}]);return out;
  },
  IVY_A(r,s){return ivy(r,s,16,13);},IVY_B(r,s){return ivy(r,s,11,17);},
};
/** Blades of grass from one root, the ones behind darker. */
function blades(r,n,h,w,t,ramp,lo,hi){
  const out=[];for(let i=0;i<n;i++){const q=(i*.618)%1,x=(q-.5)*w,b=x*r(.5,1.3)+r(-2,2),H=h*r(.55,1)*(1-Math.abs(q-.5)*.5),k=i/n;out.push([limb([[x*.5,0],[x*.5+b*.25,-H*.55],[x*.5+b,-H]],t,.7),ramp,lo+(hi-lo)*k*.4,lo+(hi-lo)*(.55+.45*k)]);}
  return out;
}
/** A fern: fronds that arch out of one heart, leaflets along both sides of each. */
function fern(r,s,n,len){
  const out=[bed(r,7)],order=[...Array(n).keys()].sort((a,b)=>Math.abs(b-(n-1)/2)-Math.abs(a-(n-1)/2));
  for(const i of order){
    const q=n>1?i/(n-1)*2-1:0,L=len*r(.86,1.08)*(1-.12*Math.abs(q)),an=-Math.PI/2+q*1.02,near=1-Math.abs(q)*.45,P=[];
    for(let k=0;k<=9;k++){const u=k/9,b=u*u*(.42+.5*Math.abs(q))*Math.sign(q||.4);P.push([Math.cos(an+b*.9)*L*u,Math.sin(an+b*.9)*L*u+u*u*u*L*.3*Math.abs(q)]);}
    const leaf=[];for(let k=2;k<9;k++){const [x,y]=P[k],[X,Y]=P[k+1],d=Math.atan2(Y-y,X-x),l=(1-Math.abs(k-3.4)/8)*L*.25;for(const e of [-1,1])leaf.push(cap(x,y,x+Math.cos(d+e*1.05)*l,y+Math.sin(d+e*1.05)*l,1.15,.7));}
    out.push([leaf,MOSS,.12+.12*near,.42+.3*near,{steps:3}],[limb(P.filter((_,k)=>!(k%3)),.9,.7),MOSS,.4,.55+.3*near]);
  }
  return out;
}
/** Ivy hanging over an edge: strings of leaves, longest in the middle. (its foot is its lowest leaf) */
function ivy(r,s,w,h){
  const out=[];for(let i=0;i<5;i++){const x=(i-2)*w/4.4+r(-1,1),l=i===2?h:h*r(.55,1)*(1-Math.abs(i-2)*.14);out.push([limb([[x,-h],[x+r(-1,1),-h+l*.5],[x+r(-2,2),-h+l]],.8),MOSS,.1,.3]);
    for(let y=0;y<l;y+=3.2){const d=(Math.round(y/3.2)&1)?1:-1;out.push([ell(x+d*1.9,-h+y+1.4,2.3,1.7,d*.5),MOSS,.14+.2*(i%2),.5+.2*(i%2),{steps:3}]);}}
  return out;
}
export const PROP_NAMES=Object.keys(DRAW),TAKES=4;
/** What is so heavy that the floor has given under it, px. */
const SUNK={CAPITAL:4};
const MADE=new Map();
/** One take of a thing. @returns {w, h (units of the room), px:{w, h, runs}} */
export function prop(name,take=0){
  const key=name+(take=((take%TAKES)+TAKES)%TAKES);let m=MADE.get(key);
  if(!m){
    const px=mould(DRAW[name](rnd(take*13+name.length*7+name.charCodeAt(0)),take+name.length)),s=SUNK[name]||0;
    if(s){const R=[];for(let k=0;k<px.runs.length;k+=5)if(px.runs[k+1]<px.h-s)R.push(...px.runs.slice(k,k+5));px.h-=s;px.runs=Float64Array.from(R);}
    MADE.set(key,m={name,w:Math.round(px.w*.75),h:Math.round(px.h*.75),px});}
  return m;
}
