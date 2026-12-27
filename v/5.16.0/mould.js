// The moulder (v5.12, docs/decisions/0056): things put together out of round and flat shapes, and what light falls on each worked out px by px
// of the picture, in whole steps of a ramp. The light comes from over the left shoulder, as it does on the walls. No outline, no lone px.
// What comes out is runs of equal px, as sprites.js draws them: foe-art.js has the creatures, props-art.js the things that stand about.
const L=(v=>{const n=Math.hypot(...v);return v.map(q=>q/n);})([-.5,-.78,.42]);
export const hash=(x,y,s=1)=>{let h=Math.imul(x*374761393+y*668265263+s*1274126177|0,1103515245);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return (h>>>0)/4294967296;};
// ---- shapes: at (x, y), null outside, else [nx, ny, nz, u, v]
export const ell=(cx,cy,rx,ry,a=0)=>{const c=Math.cos(a),s=Math.sin(a);return {b:[cx-Math.max(rx,ry)-1,cy-Math.max(rx,ry)-1,cx+Math.max(rx,ry)+1,cy+Math.max(rx,ry)+1],at(x,y){const X=x-cx,Y=y-cy,u=(X*c+Y*s)/rx,v=(-X*s+Y*c)/ry,q=u*u+v*v;if(q>=1)return null;return [u*c-v*s,u*s+v*c,Math.sqrt(1-q),u,v];}};};
export const cap=(x0,y0,x1,y1,r0,r1=r0)=>{const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1,R=Math.max(r0,r1)+1;return {b:[Math.min(x0,x1)-R,Math.min(y0,y1)-R,Math.max(x0,x1)+R,Math.max(y0,y1)+R],at(x,y){const t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/l2)),r=r0+(r1-r0)*t,X=(x-x0-dx*t)/r,Y=(y-y0-dy*t)/r,q=X*X+Y*Y;return q>=1?null:[X,Y,Math.sqrt(1-q),t,X];}};};
/** A bent limb: the points one after another. */
export const limb=(pts,r0,r1=r0)=>pts.slice(1).map((p,i)=>cap(...pts[i],...p,r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*(i+1)/(pts.length-1)));
export const poly=(p,n=[-.2,-.5,.8])=>{const X=p.filter((_,i)=>!(i&1)),Y=p.filter((_,i)=>i&1),m=X.length,b=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];return {b,at(x,y){let c=false;for(let i=0,j=m-1;i<m;j=i++)if(Y[i]>y!==Y[j]>y&&x<(X[j]-X[i])*(y-Y[i])/(Y[j]-Y[i])+X[i])c=!c;return c?[...n,(x-b[0])/(b[2]-b[0]),(y-b[1])/(b[3]-b[1])]:null;}};};
export const cutBy=(s,...k)=>({b:s.b,at(x,y){const r=s.at(x,y);return r&&!k.some(q=>q.at(x,y))?r:null;}});
export const within=(s,k)=>({b:s.b,at(x,y){const r=s.at(x,y);return r&&k.at(x,y)?r:null;}});
/** One creature in one drawing. Parts from the back to the front: [shape, ramp, darkest, lightest, more]. The two tones are places on the ramp, 0..1.
 *  more: glow (its px are lights), tex(nx, ny, u, v, x, y) → steps lighter or darker, flat (no light falls on it). */
export function mould(parts){
  const list=parts.filter(p=>p&&p.length).flatMap(p=>Array.isArray(p[0])?p[0].map(s=>[s,...p.slice(1)]):[p]);
  let x0=1e9,y0=1e9,x1=-1e9;for(const [s] of list){x0=Math.min(x0,s.b[0]);y0=Math.min(y0,s.b[1]);x1=Math.max(x1,s.b[2]);}
  const half=Math.ceil(Math.max(-x0,x1)),w=half*2,h=Math.ceil(-y0),col=new Float64Array(w*h).fill(-1),glow=new Uint8Array(w*h),own=new Int16Array(w*h).fill(-1);
  list.forEach(([s,ramp,lo,hi,o={}],k)=>{
    const N=ramp.length-1;
    for(let j=Math.max(0,Math.floor(s.b[1]+h));j<Math.min(h,Math.ceil(s.b[3]+h));j++)for(let i=Math.max(0,Math.floor(s.b[0]+half));i<Math.min(w,Math.ceil(s.b[2]+half));i++){
      const x=i-half+.5,y=j-h+.5,n=s.at(x,y);if(!n)continue;
      const d=n[0]*L[0]+n[1]*L[1]+n[2]*L[2],q=o.flat?1:Math.max(0,Math.min(1,.5+.62*d)),st=o.steps||4;
      let c=lo+(hi-lo)*Math.round(q*st)/st;const t=o.tex?o.tex(...n,x,y):0;if(t===null)continue;
      col[j*w+i]=ramp[Math.max(0,Math.min(N,Math.round(c*N+t)))];glow[j*w+i]=o.glow?1:0;own[j*w+i]=o.id??k;
    }
  });
  // a px left alone among others takes the tone beside it
  for(let pass=0;pass<2;pass++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=j*w+i,e=col[p];if(e<0||glow[p])continue;const N=[i?p-1:-1,i<w-1?p+1:-1,j?p-w:-1,j<h-1?p+w:-1].filter(q=>q>=0);if(N.some(q=>col[q]===e))continue;const t=N.find(q=>col[q]>=0&&!glow[q]);if(t!==undefined)col[p]=col[t];else if(!N.some(q=>col[q]>=0))col[p]=-1;}
  const runs=[];for(let j=0;j<h;j++)for(let i=0;i<w;){const p=j*w+i;if(col[p]<0){i++;continue;}let n=1;while(i+n<w&&col[p+n]===col[p]&&glow[p+n]===glow[p])n++;runs.push(i,j,n,col[p],glow[p]);i+=n;}
  return {w,h,runs:Float64Array.from(runs)};
}
/** Turned on a wheel: r(q) is how wide it is, px, from its top (0) to its foot (1). */
export const lathe=(cx,top,foot,r,tilt=0)=>{let R=0;for(let q=0;q<=1;q+=.02)R=Math.max(R,r(q));const m=Math.abs(tilt)*(foot-top);return {b:[cx-R-1-m,top,cx+R+1+m,foot],at(x,y){const q=(y-top)/(foot-top);if(q<0||q>1)return null;const c=cx-tilt*(foot-y),w=r(q),u=(x-c)/w;if(Math.abs(u)>=1||w<=0)return null;const s=(r(Math.min(1,q+.03))-r(Math.max(0,q-.03)))/(.06*(foot-top)),n=Math.hypot(1,s);return [u/n,-s/n,Math.sqrt(1-u*u)/n,u,q];}};};
export const courses=(cw,ch,s=0)=>(nx,ny,nz,u,v,x,y)=>{const r=Math.floor((y+400)/ch),k=Math.floor((x+400+(r&1)*cw/2)/cw);return ((y+400)%ch<1.01||(x+400+(r&1)*cw/2)%cw<1.01)?-3:(hash(k,r,s)<.3?1:0);};
export const moss=(s,lim=-.35)=>(nx,ny,nz,u,v,x,y)=>ny<lim+hash(Math.floor((x+99)/3),1,s)*.35?(hash(Math.floor(x/2),Math.floor(y/2),s)<.3?1:0):null;
/** The grain of the garden: every tone lies in patches of two px by two and more, at any place. What is finer takes the tone beside it;
 *  what sticks out by a single px is cut (three reviews saw a finer picture than the stone under it). */
export function coarse({w,h,runs:R}){
  // a rim of nothing round it, so that no neighbour has to be asked whether it is there
  const W=w+4,N=W*(h+4);let G=new Float64Array(N).fill(-1),T=new Float64Array(N);
  for(let k=0;k<R.length;k+=5){const p=(R[k+1]+2)*W+R[k]+2;G.fill(R[k+3]*2+R[k+4],p,p+R[k+2]);}
  const firm=(p,v)=>{                                                  // one of the four patches of two by two it lies in is all of its tone
    const l=G[p-1]===v,r=G[p+1]===v;if(!l&&!r)return false;
    if(G[p-W]===v&&(l&&G[p-W-1]===v||r&&G[p-W+1]===v))return true;
    return G[p+W]===v&&(l&&G[p+W-1]===v||r&&G[p+W+1]===v);};
  const there=p=>{const l=G[p-1]>=0,r=G[p+1]>=0;return G[p-W]>=0&&(l&&G[p-W-1]>=0||r&&G[p-W+1]>=0)||G[p+W]>=0&&(l&&G[p+W-1]>=0||r&&G[p+W+1]>=0);};
  const each=f=>{T.fill(-1);for(let y=2;y<h+2;y++)for(let p=y*W+2,e=p+w;p<e;p++)if(G[p]>=0)T[p]=f(p);[G,T]=[T,G];};
  for(let n=0;n<2;n++)each(p=>there(p)?G[p]:-1);
  const near=[-W-1,-W,-W+1,-1,1,W-1,W,W+1],side=[1,2,1,2,2,1,2,1],V=new Float64Array(8),C=new Int32Array(8);
  for(let n=0;n<4;n++)each(p=>{
    const c=G[p];if(firm(p,c))return c;let m=0;
    for(let i=0;i<8;i++){const q=p+near[i],v=G[q];if(v<0)continue;const k=side[i]*(firm(q,v)?2:1);let j=0;while(j<m&&V[j]!==v)j++;if(j===m){V[m]=v;C[m++]=0;}C[j]+=k;}
    let best=-1,most=0;for(let j=0;j<m;j++)if(C[j]>most||C[j]===most&&V[j]<best){most=C[j];best=V[j];}
    return m?best:c;
  });
  const runs=[];for(let y=0;y<h;y++)for(let x=0;x<w;){const p=(y+2)*W+2+x,c=G[p];if(c<0){x++;continue;}let n=1;while(x+n<w&&G[p+n]===c)n++;runs.push(x,y,n,Math.floor(c/2),c%2);x+=n;}
  return {w,h,runs};
}
