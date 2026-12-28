// Ian while the cloak still has him, moulded and lit as the creatures are (v5.16, docs/decisions/0060). The gloom moths of the night are scraps
// of the same cloak: he is the whole of it. Px of the picture, x and y from his eye, y down. Three layers, each less of a moth (the lore bot).
import { ell, cap, limb, poly, lathe, mould, coarse, hash } from './mould.js';
// what the cloth is before any light: he fights beside a burning beacon, and anything paler comes out white there
const night=(R,k=[.3,.42,.64])=>R.map(c=>[16,8,0].reduce((v,s,i)=>v|Math.round((c>>s&255)*k[i])<<s,0)),OWN=[.5,.5,.56];
const CLOTH=night([0x0c1826,0x122536,0x182d42,0x21394f,0x2b4a62,0x37597a,0x3f6680,0x4f7d93]),ASH=night([0x1f3040,0x33485a,0x4c6470,0x6b8284,0x8d9f98]),DUST=night([0x3b3420,0x6d5b34,0x98803f],OWN),VOID=[0x04090f,0x07111a,0x0b1a26],
  SPOT=night([0x24484f,0x3b7078,0x5a8f94,0x8fc0bb]),HAIR=night([0x1f1512,0x33211a,0x4a2f22,0x63422f],OWN),SKIN=night([0x5d4a3f,0x7f6552,0x9c7d65],OWN),VEST=night([0x18243a,0x202f42,0x2f435b,0x425b78]);
export const LEAD=0x010203,FOOT=64,PALE=CLOTH[7];                                   // LEAD stands for the edge that leads: its colour is given when it is drawn
const lerp=(a,b,q)=>a+(b-a)*q,mix=(A,B,q)=>A.map((v,i)=>lerp(v,B[i],q));
/** A shape turned by `a` about his eye and to the side he faces; the light stays where it is. */
function laid(s,a,f){
  const c=Math.cos(a),q=Math.sin(a),b=s.b,P=[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].map(([x,y])=>[f*(x*c-y*q),x*q+y*c-FOOT]);
  return {b:[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.min(0,Math.max(...P.map(p=>p[1])))],
    at(X,Y){const x=X*f,y=Y+FOOT,u=x*c+y*q,v=-x*q+y*c,n=s.at(u,v);return n&&[f*(n[0]*c-n[1]*q),n[0]*q+n[1]*c,n[2],u,v];}};
}
// a wing from the shoulder, spread and shut: the fore wing, and the hind one under it. Points out from his middle, `a` how high it is held
const FORE=a=>[2,0,12,-7-8*a,26,-13-15*a,41,-15-19*a,46,-7-18*a,39,-2-13*a,42,7-12*a,31,8-7*a,32,16-6*a,20,14-2*a,8,16],HIND=a=>[3,8,18,9-2*a,31,15-5*a,33,23-5*a,25,24-3*a,24,33-3*a,17,29-a,14,38-a,9,32,5,40,2,28];
const FSHUT=[1,-3,7,-2,11,2,13,9,13.4,16,12.6,22,13,28,10.6,31,9.4,28,6.4,34,1,30],SWEPT=[1,-3,6,-2,10,3,11,10,11.6,18,11.4,27,10,37,6.6,47,6.4,38,4,42,1,32],HSWEPT=[0,4,5,6,8,12,9,20,9,27,8,34,6,42,4.6,37,2.6,44,1.4,36,0,38],HSHUT=[0,4,5,6,9,12,10,20,10,26,9,32,6.6,37,5.6,33,2.6,39,1.6,34,0,37];
/** One wing: k 1 the side he faces, -1 the one behind. L layer, q how far shut, a how high, g how far they are laid back as he goes. */
function wing(k,L,q,a,g=0){
  const z=[.86,.74,.62][L],e=Math.max(g,q*q*(3-2*q)),pts=(P,Q)=>mix(P(a).map((v,i)=>i&1?v*z:v*z),Q.map(v=>v*[1,.98,.86][L]),e).map((v,i)=>i&1?v:v*k);
  const F=pts(FORE,mix(FSHUT,SWEPT,g)),H=pts(HIND,mix(HSHUT,HSWEPT,g)),n=[-.34*k,-.4,.84],near=k<0?0:-.08;
  const veins=(m,s)=>(nx,ny,nz,u,v)=>{const w=Math.atan2(v-2,Math.abs(u)+3)*m+s,g=w-Math.floor(w),far=Math.abs(u)>17&&e<.8?-1:0;if(L&&hash(Math.floor((Math.abs(u)+v*.4)/5),Math.floor(v/6),L+(k>0?3:9))<.07*L&&Math.abs(u)>12&&q<.5)return null;const w2=2.2*m/(6.28*Math.hypot(v-2,Math.abs(u)+3))*6.28;return (g<Math.min(.4,w2)?-1.4:g>.7?.7:0)+far;};
  const out=[[poly(H,n),CLOTH,0,.32+near,{steps:3,tex:veins(2.1,.3)}],[poly(F,n),CLOTH,.08+near*.5,.54+near,{steps:4,tex:veins(2.7,.1)}]];
  if(e<.5&&L<2){const [sx,sy]=[(F[4]*.45+F[6]*.2+F[14]*.35),(F[5]*.45+F[7]*.2+F[15]*.35)],r=1-q;out.push([ell(sx,sy,6*r*z,5.4*r*z,.3*k),SPOT,0,.72,{steps:3}],[ell(sx,sy,3.6*r*z,3.2*r*z),VOID,0,.6,{flat:1}],[ell(sx-1,sy-1,1.6*r,1.4*r),SPOT,.7,.7,{flat:1}]);}
  if(L<2)for(const i of [5,9]){const x=F[i*2-0],y=F[i*2+1];if(x!==undefined)out.push([ell(x*.95,y-1.6,2.3,1.5),DUST,.3,1,{flat:hash(i,L)>.5?0:1}]);}
  return {out,edge:[limb([[F[0],F[1]],[F[2],F[3]],[F[4],F[5]],[F[6],F[7]]],1.9,1.2),CLOTH,.4,.8,{steps:3}],lead:[limb((e>.5?[1,2,3,4,5,6]:[1,2,3]).map(i=>[F[i*2],F[i*2+1]]),1.5,1.3),[LEAD],0,0,{flat:1,glow:1}]};
}
const folds=m=>(nx,ny,nz,u,v)=>{const w=u*m+Math.sin(v*.12)*.5+20,g=w-Math.floor(w);return g<.24?-1.4:g>.76?.8:0;};
const mix2=(A,B,q)=>A.map((p,i)=>mix(p,B[i],q));
/** The hood and what is in it. The feelers lie back as he goes. */
function hood(L,q,lean){
  const back=Math.min(1,lean/.6),plume=(s)=>{const P=s?mix2([[4,-11],[9-q*3,-17-q],[16-q*8,-20-q*3]],[[3,-12],[0,-18],[-7,-23]],back):mix2([[-3,-12],[-7+q*2,-19-q],[-14+q*6,-23-q]],[[-5,-11],[-11,-15],[-18,-16]],back),o=[[limb(P,1.3,1),ASH,.35,.9]];for(let i=0;i<4;i++){const u=.35+i*.2,x=lerp(P[1][0],P[2][0],u*1.4-.4),y=lerp(P[1][1],P[2][1],u*1.4-.4);o.push([cap(x,y,x+(s?-.6:.6),y+4.4-i*.7,1),ASH,.2,.6]);}return o;};
  const cowl=[[ell(-1,-1,10,10.6),poly([-9.4,-4,-6,-13,-1,-19,1.6,-19,3,-14,8.6,-7],[-.4,-.6,.7])],CLOTH,.2,.98,{steps:5,tex:(nx,ny,nz,u,v)=>Math.abs(u+3+v*.35)<.8&&v<-3?-1.3:0}];
  if(L===0)return [...plume(0),cowl,[ell(2.4,.8,6.6,7.6),CLOTH,.62,1,{steps:2}],[ell(2.8,1.4,5.6,6.8),VOID,0,.7,{flat:0,steps:2}],...plume(1)];
  return [...plume(0),cowl,[ell(2.4,1,6.8,7.8),CLOTH,.55,.95,{steps:2}],[ell(2.6,1.6,5.8,7),VOID,0,.5,{flat:1}],[ell(3,3,3.7,4.9),SKIN,0,.8,{steps:3}],
    [[limb([[-1.4,-3],[2,-4],[6.6,-1.2]],2.5,1.3),limb([[-1.4,-2],[-1.8,2],[-.8,5]],1.9,1.1)],HAIR,.2,1]];
}
/** What is under it: a long narrow robe, its foot in tails, and a collar of pale down. Layer 1: torn open over his vest. */
function robe(L,q,s){
  const foot=L?35:39,out=[[[-6,-2,2.4,6.4].map((x,i)=>limb([[x*.8,20],[x+(i-1.5)*.6-s,foot-9],[x*.8-s*2-1,foot-(i%2?5:0)]],3.3,1.1)),CLOTH,.08,.56,{steps:3}],[lathe(0,5,29,u=>[8.6,10,9.4,8.4][Math.min(3,Math.floor(u*4))]-u*.8),CLOTH,.16,.86,{steps:4,tex:folds(.12)}]];
  if(L)out.push([poly([-1,8,6,8,8,14,6,24,2,27,-2,18],[-.1,-.2,.95]),VEST,.3,1,{tex:(nx,ny,nz,u,v)=>Math.abs(u-3)<1?-1:0}],[cap(-1,20,6.6,19,1.3),DUST,.3,1,{flat:1}]);
  out.push([[-7.4,-3.6,.4,4.6,8].map((x,i)=>ell(x,8+(i%2)*1.6,3.7,3.5+(i%2)*.7,(i-2)*.2)),ASH,.12,1,{steps:3}]);
  return out;
}
/** All of layer L (2: only the rag at his back; the rest of him is Ian): how high the wings are held, how far shut, how far he leans, facing f. */
export function mothParts(L,a,q,lean,f){
  const g=Math.max(0,Math.min(1,(lean-.3)/.4))*(q>.5?L===2?.4:1:0),A=wing(1,L,q,a,g),B=wing(-1,L,q,a,g),self=L<2?robe(L,q,a*1.2):[],lead=[A.lead],shut=q>=.5;
  const parts=[...(shut?[...self,...A.out,A.edge,...B.out,B.edge,...lead]:[...A.out,A.edge,...B.out,B.edge,...lead,...self]),...(L<2?hood(L,q,lean):[])];
  if(shut&&L<2)parts.splice(parts.length-hood(L,q,lean).length,0,[[-7,-2.4,2.6,7].map((x,i)=>ell(x,8+(i%2)*1.4,3.6,3.4)),ASH,.12,1,{steps:3}]);
  return parts.map(([s,...o])=>[Array.isArray(s)?s.flat().map(e=>laid(e,lean,f)):laid(s,lean,f),...o]);
}
const MADE=new Map();
/** One drawing of him, made the first time it is asked for: how he holds himself is counted in steps, so there are only so many. */
export function mothMade(L,a,q,lean,f){
  a=Math.round(a*3);q=Math.round(q*12);lean=Math.round(lean*5);const k=(((L*2+(f>0?1:0))*9+a+4)*13+q)*9+lean;
  let m=MADE.get(k);if(!m)MADE.set(k,m=coarse(mould(mothParts(L,a/3,q/12,lean/5,f))));return m;
}
