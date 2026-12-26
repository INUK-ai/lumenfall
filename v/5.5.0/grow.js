// (v5.2, docs/decisions/0044) From the units of the rules to the px of the picture. The rooms, the speeds and the reaches keep
// the numbers they always had (480 x 270 of them are seen at once); the picture has 640 x 360 px, so a unit is four thirds
// of a px. This file is the one place where that is done. What is drawn in units goes through here and lands on whole px;
// the people, who are drawn px by px from the concept art, only have their feet put in place here ("native").
import * as E from './engine/pixelcore.js';

export const S=4/3,PX=[640,360];
/** Units to px for a length, at least one px. */
export const len=v=>Math.max(1,Math.round(v*S));
/** The nearest place that is a whole px, in units. */
export const snap=v=>Math.round(v*S)/S;

// ---- where things are put. px = unit * k + o. A thing that moves is drawn round an anchor that is on a whole px: all its parts
// then keep their sizes and their distances wherever it stands.
let k=S,ox=0,oy=0;
export const X=x=>x*k+ox,Y=y=>y*k+oy,RX=x=>Math.round(x*k+ox),RY=y=>Math.round(y*k+oy);
/** Draw round (x, y): the px nearest to it is where the rounded unit of it falls. */
export function anchor(x,y){k=S;ox=Math.round(x*S)-Math.round(x)*S;oy=Math.round(y*S)-Math.round(y)*S;}
/** Draw px for px round (x, y): what is written as Math.round(x) + n lands n px from it. */
export function native(x,y){k=1;ox=Math.round(x*S)-Math.round(x);oy=Math.round(y*S)-Math.round(y);}
export function free(){k=S;ox=0;oy=0;}
const scoped=set=>(x,y,fn)=>{const a=k,b=ox,c=oy;set(x,y);try{return fn();}finally{k=a;ox=b;oy=c;}};
export const around=scoped(anchor),inPx=scoped(native);
/** A drawing function (r, ...args) that is always drawn round the place `at(...args)` answers. */
export const held=(fn,at,set=anchor)=>function(r,...a){const p=at(...a),k0=k,x0=ox,y0=oy;set(p[0],p[1]);try{return fn(r,...a);}finally{k=k0;ox=x0;oy=y0;}};
/** A place found while drawing px for px round (x, y), in units. */
export const toUnit=(v,at)=>(Math.round(at*S)+v-Math.round(at))/S;

/** The grain of the garden (moss, grass, cracks, the blocks of a ledge) is not grown: its marks are of two px, as they are beside
 *  the keeper, and there are more of them. `fn(w)` paints px for px from (x, y); w: how many px the `w` units are. */
export const grain=(x,y,w,fn)=>k===1?fn(w):inPx(x,y,()=>fn(Math.round((x+w)*S)-Math.round(x*S)));

// ---- the frame: the renderer as the drawing code sees it
const LIGHTS=new WeakMap();
function lightPx(l){
  let q=LIGHTS.get(l);if(!q)LIGHTS.set(l,q={});
  Object.assign(q,l);q.x=X(l.x);q.y=Y(l.y);if(l.radius!==undefined)q.radius=l.radius*S;return q;
}
/** The renderer in units. One is made for a renderer and kept. */
const LENSES=new WeakMap();
export function lens(raw){
  let r=LENSES.get(raw);
  if(!r){
    const cam={x:0,y:0},B=raw.batch,F=raw.fx;
    const batch={
      raw:B,style(s){B.style(s);return batch;},
      rect(x,y,w,h,c,rot=0){
        if(rot){B.rect(X(x),Y(y),w*k,h*k,c,rot);return batch;}
        const a=RX(x),b=RY(y);B.rect(a,b,Math.max(1,RX(x+w)-a),Math.max(1,RY(y+h)-b),c);return batch;},
      /** a mark of n px by m px, its size not touched */
      mark(x,y,n,m,c){B.rect(RX(x),RY(y),n,m,c);return batch;},
      line(x0,y0,x1,y1,w,c){B.line(RX(x0),RY(y0),RX(x1),RY(y1),Math.max(1,Math.round(w*k)),c);return batch;},
    };
    const fx={
      raw:F,style(s){F.style(s);return fx;},
      rect(x,y,w,h,c,a=1){
        // a grain keeps its size wherever it drifts; anything longer keeps its edges, so that rows and columns of it join
        if(w>0&&h>0&&w<=2&&h<=2){F.rect(RX(x),RY(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),c,a);return fx;}
        return fx.part(x,y,w,h,c,a);},
      /** a small mark that is one of several making a line or a shape: it keeps its edges, or the line would come apart into dots */
      part(x,y,w,h,c,a=1){const p=RX(x),q=RY(y),n=RX(x+w)-p,m=RY(y+h)-q;F.rect(p,q,w>0?Math.max(1,n):n,h>0?Math.max(1,m):m,c,a);return fx;},
      band(x0,y0,x1,y1,w0,w1,c,a=1){F.band(X(x0),Y(y0),X(x1),Y(y1),w0*k,w1*k,c,a);return fx;},
      ring(x,y,r,w,c,a=1,q=1){F.ring(X(x),Y(y),r*k,Math.max(1,w*k),c,a,q);return fx;},
      star(x,y,r,c,a=1,core=1){F.star(RX(x),RY(y),Math.round(r*k),c,a,core);return fx;},
      ellipse(x,y,rx,ry,c,a=1){F.ellipse(X(x),Y(y),rx*k,ry*k,c,a);return fx;},
      circle(x,y,r,c,a=1){F.circle(X(x),Y(y),r*k,c,a);return fx;},
      line(x0,y0,x1,y1,w,c,a=1){F.line(X(x0),Y(y0),X(x1),Y(y1),Math.max(1,w*k),c,a);return fx;},
      mirror(x,y,w,h,s,...o){const a=RX(x),b=RY(y);F.mirror(a,b,RX(x+w)-a,RY(y+h)-b,RY(s),...o);return fx;},
    };
    r={raw,batch,fx,camera:cam,time:0,addLight(l){raw.addLight(lightPx(l));}};LENSES.set(raw,r);
  }
  r.time=raw.time;r.camera.x=raw.camera.x/S;r.camera.y=raw.camera.y/S;return r;
}
/** How far what hangs on a plane of parallax p stands from its own place, in units and on that plane's own px. */
export const drift=(cam,p)=>{const c=Math.round(cam*S);return (c-Math.floor(c*p))/S;};

// ---- the bake: a sheet of px that is painted in units
const rawOf=p=>p&&p.sheet||p;
export function sheet(p){
  if(p.lens)return p.lens;
  const g={
    sheet:p,w:p.w/S,h:p.h/S,
    brush(o){p.brush(o);return g;},
    rect(x,y,w,h,c){const a=RX(x),b=RY(y);p.rect(a,b,Math.max(1,RX(x+w)-a),Math.max(1,RY(y+h)-b),c);return g;},
    /** one px as it is */
    put(x,y,c){p.put(RX(x),RY(y),c);return g;},
  };
  return p.lens=g;
}
/** A sheet of its own, its size in units. */
export const createSprite=(w,h,o)=>sheet(E.createSprite(Math.ceil(w*S),Math.ceil(h*S),o));
export const paintSurface=(p,...a)=>E.paintSurface(rawOf(p),...a);
export const stampSet=(p,recipe,places,o)=>E.stampSet(rawOf(p),recipe,places.map(q=>({...q,x:RX(q.x),y:RY(q.y),k:(q.k??1)*k})),o);
export const bladeFan=(p,x,y,o)=>E.bladeFan(rawOf(p),RX(x),RY(y),{...o,len:Array.isArray(o.len)?o.len.map(v=>v*k):o.len*k,width:Math.max(2,Math.round(o.width*k))});
export const frameLeaves=(p,o)=>E.frameLeaves(rawOf(p),{...o,x:RX(o.x),y:RY(o.y),reach:o.reach*k,leaf:o.leaf.map(v=>Math.round(v*k))});
export const markMass=(p,mask,o)=>E.markMass(rawOf(p),(x,y)=>mask((x-ox)/k,(y-oy)/k),{...o,x:RX(o.x),y:RY(o.y),w:Math.round(o.w*k),h:Math.round(o.h*k)});
export const bakeOcclusion=(p,o)=>E.bakeOcclusion(rawOf(p),{...o,reach:Math.round(o.reach*k)});
export const bakeReflection=(a,b,o)=>E.bakeReflection(rawOf(a),rawOf(b),{...o,line:RY(o.line),x:RX(o.x),w:RX(o.x+o.w)-RX(o.x),h:RY(o.line+o.h)-RY(o.line)});
/** Cut out in units; what `where` is asked and what is answered are px. */
export const liftArt=(p,x,y,w,h,o)=>E.liftArt(rawOf(p),RX(x),RY(y),RX(x+w)-RX(x),RY(y+h)-RY(y),o);

export const shapeRect=(x,y,w,h)=>{const a=RX(x),b=RY(y);return E.shapeRect(a,b,Math.max(1,RX(x+w)-a),Math.max(1,RY(y+h)-b));};
export const shapeEllipse=(cx,cy,rx,ry)=>E.shapeEllipse(X(cx),Y(cy),rx*k,ry*k);
const points=p=>typeof p[0]==='number'?Array.from(p,(v,i)=>i&1?Y(v):X(v)):Array.from(p,q=>[X(q[0]),Y(q[1])]);
export const shapePoly=p=>E.shapePoly(points(p));
export const shapeCurve=(p,o={})=>E.shapeCurve(points(p),{...o,...(o.width===undefined?null:{width:typeof o.width==='function'?t=>o.width(t)*k:o.width*k})});
export const shapeProfile=(c,start,length,half,o={})=>E.shapeProfile(o.axis==='x'?Y(c):X(c),o.axis==='x'?RX(start):RY(start),Math.max(1,Math.round(length*k)),t=>half(t)*k,o);
export const shapeOp=E.shapeOp;
export const shapeEdge=(s,o={})=>E.shapeEdge(s,{...o,...(o.amp?{amp:Math.max(1,Math.round(o.amp*k))}:null),...(o.cell?{cell:Math.max(2,Math.round(o.cell*k))}:null)});
export const formFlat=E.formFlat,formPlane=E.formPlane;
export const formRound=o=>E.formRound({...o,box:[X(o.box[0]),Y(o.box[1]),o.box[2]*k,o.box[3]*k]});
export const formBevel=(s,o={})=>E.formBevel(s,{...o,width:Math.max(1,Math.round((o.width??2)*k))});
export const formRelief=o=>E.formRelief({...o,...(o.round?{round:Math.round(o.round*k)}:null),...(typeof o.ledges==='number'?{ledges:Math.round(o.ledges*k)}:null)});
const cells=c=>Array.isArray(c)?c.map(v=>Math.max(3,Math.round(v*S))):Math.max(3,Math.round(c*S));
export const patternOf=(kind,o={})=>E.patternOf(kind,{...o,...(o.cell?{cell:cells(o.cell)}:null)});
export const patternSum=E.patternSum;
