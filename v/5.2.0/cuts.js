// The keeper's cuts as light left in the air (v4.1): one mark for each motion, drawn along the way the blade really goes and
// at the moment it goes there. The hand, the blade and the light take their place from the same `sweep` and the same ARCS
// (v4.2: the light used to hang 15 px off a short blade), and the light goes along with the keeper (effects.js). The rule of a cut is one
// (main.js: 39 units ahead, 9 behind, 26 up and down of the middle of the body) and no mark is brighter anywhere past it: the
// shape differs, what it can hit does not.
// The crescent and its dotted trace are pixelfx's (./pixelfx, MIT), whose recipe is adapted from Sprite Fusion's open-source
// slash (https://www.spritefusion.com/pixel-art-vfx/slash), MIT License, Copyright (c) 2026 Hugo Duprez; written out here for
// a level circle, so that nothing is made anew for each pixel.
import { S } from './grow.js';
import { Particles, P, Rng, fit, sparkle, clamp, smooth, TAU, WHITE } from './pixelfx/core/index.js';

export const CUT_FROM=.033,CUT_TO=.133;
/** How far a cut has come T seconds after it began, 0..1: off at once, slowing into its end. */
export const sweep=T=>{const q=clamp((T-CUT_FROM)/(CUT_TO-CUT_FROM));return 1-(1-q)*(1-q);};
/** The level circles the point of the blade goes along: middle, radius, squash, first angle, direction, how far round. px of the picture from the feet, y down (v5.2: the reach is that of the rule, in the units of the room). */
export const ARCS={
  down:{cx:5,cy:-19,R:31*S,sy:.66,a0:-1.98,dir:1,span:2.76},
  rise:{cx:6,cy:-18,R:31*S,sy:.66,a0:.74,dir:-1,span:2.1},
  air:{cx:4,cy:-16,R:28*S,sy:.88,a0:-2,dir:1,span:3.95,W:6},
};
const PALETTE=['#0d202c','#1d494e','#47847c','#8fc7b0','#c9ecd6','#f4ffe8'],SPARKS=['#4a3a22','#8a6a3a','#b7955e','#e8c788','#ffe6ad','#fffbe8'];
const meta=(name,duration=.55)=>({name,desc:name,size:[132,112],origin:[58,74],duration,loop:false,fps:30,options:{palette:PALETTE,sparks:SPARKS,seed:2}});
/** How far the arm has come at T seconds, 0..1: the light goes with the blade, step for step (an effect has been stepped once in the tick it is made: Gemini). */
const armAt=T=>sweep(T-1/60);
/** A cut along an arc round (cx, cy): from angle a0 over `span` in direction dir, squashed to sy. */
function arc(o,{cx,cy,R,sy,a0,dir,span,W=7}){
  const C=fit(o.palette,7),n=C.length,G=new Rng(o.seed),ps=new Particles({rng:G,ground:()=>0,sparks:o.sparks}),HOLD=.02,TRAIL=.11,r0=R-W*.3;
  const X=(r,u)=>cx+Math.cos(a0+dir*u)*r,Y=(r,u)=>cy+Math.sin(a0+dir*u)*r*sy,ex=X(r0,span),ey=Y(r0,span),ea=Math.atan2(ey-Y(r0,span-.05),ex-X(r0,span-.05));
  let t=0,done=false,U=0,T=0,w0=0,age=0;
  const shade=(x,y,out)=>{                                            // one px of the crescent: bright at its rim and front, cooling inward, back and with age
    const lx=x-cx,ly=(y-cy)/sy,r=Math.sqrt(lx*lx+ly*ly);if(r>R+.5||r<R-W-1)return;
    let u=(dir*(Math.atan2(ly,lx)-a0))%TAU;if(u<0)u+=TAU;if(u<T||u>U)return;
    const v=(u-T)/(U-T),w=w0*Math.pow(Math.sin(Math.PI*Math.pow(v,2.2)),.6);if(w<.35)return;
    const q=(R-r)/w;if(q<0||q>1)return;
    const ci=q<.22&&age<.5?0:Math.round(q*(n-1)*.75+age*2.4-v*.8+.4);
    out.c=C[n-1-clamp(ci,0,n-1)];out.a=Math.min(1,v/.4);
  };
  return {
    update(dt){t+=dt;
      if(!done&&t>=CUT_TO){done=true;
        for(let i=0;i<5;i++){const u=span*G.range(.3,1),x=X(R,u),y=Y(R,u),l=Math.hypot(x-cx,y-cy)||1,v=G.range(30,90);ps.spawn(P.MOTE,x,y,(x-cx)/l*v,Math.min(25,(y-cy)/l*v)-10,G.range(.2,.45),G.pick([C[4],C[5]]),.6);}
        for(let i=0;i<3;i++){const a=ea+G.range(-.45,.45),v=G.range(110,240);ps.spawn(P.SPARK,ex,ey,Math.cos(a)*v,Math.sin(a)*v,G.range(.1,.26));}}
      ps.update(dt);},
    draw(p){
      const after=t-CUT_TO,tail=smooth(HOLD,HOLD+TRAIL,after);U=span*armAt(t);T=span*tail;w0=W*(1-tail*.55);age=clamp((t-CUT_FROM)/(CUT_TO-CUT_FROM+HOLD+TRAIL));
      if(U-T>.02&&w0>.3)p.shade(cx-R-2,cy-R*sy-2,cx+R+2,cy+R*sy+2,shade);
      ps.draw(p);},
  };
}
/** From over the hood down in front. */
export const down={meta:meta('Down cut'),create:o=>arc(o,ARCS.down)};
/** Up from the ground in front, past the face to straight overhead, clear of the hood. */
export const rise={meta:meta('Rising cut'),create:o=>arc(o,ARCS.rise)};
/** In the air: from over the hood all the way under the feet. */
export const air={meta:meta('Air cut'),create:o=>arc(o,ARCS.air)};
/** Straight ahead: a bundle of light from the hand to a point. */
export const thrust={meta:meta('Thrust'),create(o){
  const C=fit(o.palette,7),G=new Rng(o.seed),ps=new Particles({rng:G,ground:()=>0,sparks:o.sparks}),HX=20,HY=-24,TX=50,HOLD=.02,PULL=.09;
  const lines=[-2,-1,0,1,2].map(off=>({off,x0:HX+Math.abs(off)*3,lag:Math.abs(off)*4}));let t=0,done=false;
  return {
    update(dt){t+=dt;if(!done&&t>=CUT_TO){done=true;
      for(let i=0;i<8;i++){const a=G.range(-.5,.4),v=G.range(130,300);ps.spawn(P.SPARK,TX,HY,Math.cos(a)*v,Math.sin(a)*v-20,G.range(.1,.26));}
      for(let i=0;i<6;i++)ps.spawn(P.MOTE,TX+G.range(-8,0),HY+G.range(-3,3),G.range(20,90),G.range(-40,30),G.range(.2,.4),C[4],.6);}
      ps.update(dt);},
    draw(p){
      const head=armAt(t),after=t-CUT_TO,pull=smooth(HOLD,HOLD+PULL,after);
      if(head>.02&&pull<1){for(const s of lines){const x1=HX+(TX-HX)*head-s.lag,xa=s.x0+(TX-s.lag-s.x0)*pull;
          for(let x=Math.round(xa);x<=x1;x++){const v=(x-xa)/Math.max(1,x1-xa),k=clamp((x-s.x0)/(TX-s.x0)),y=Math.round(HY+s.off*(1-k*.85)),mid=s.off===0||s.off===1;
            p.dot(x,y,v>.85?WHITE:mid?(v>.3?C[6]:C[5]):v>.55?C[4]:v>.25?C[3]:C[2],v<.15?v/.15:1);}}
        p.glowLine(HX+(TX-HX)*pull,HY,HX+(TX-HX)*head,HY,6,C[4],.24*(1-pull));}
      const g=after+.015;if(g>=0&&g<.18)sparkle(p,TX,HY,4*(1-g/.18),C[5],C[3],.6);
      ps.draw(p);},
  };
}};
