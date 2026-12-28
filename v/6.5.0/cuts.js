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

// ---- where the blade meets something (v6.5, docs/decisions/0066). Until then every blow had the same round star over the middle of
// what was struck. Now it is seen where the edge comes in and which way it goes on: a hair of light through the place along the way of
// the stroke, that is drawn out at its far end as it goes, and sparks flung on in the same direction. How long it is tells what it did:
// turned off a shell, bitten, the last one.
/** The way of each stroke where it meets what is ahead (radians, y down, looking right). */
export const AIM={down:.72,rise:-.86,thrust:0,air:.42,stomp:Math.PI/2};
const MARKS={shell:{L:9,back:5,n:4,cone:1.1,turn:Math.PI-.5},hit:{L:14,back:8,n:6,cone:.34,turn:0},last:{L:26,back:14,n:10,cone:.42,turn:0},wall:{L:5,back:3,n:4,cone:.9,turn:Math.PI-.3}};
function contact(o){
  const C=fit(o.palette,7),G=new Rng(o.seed),ps=new Particles({rng:G,ground:()=>o.floor,sparks:o.sparks}),M=MARKS[o.weight],a=o.aim,c=Math.cos(a),s=Math.sin(a),HOLD=.05,GO=o.weight==='last'?.13:.09;let t=0;
  for(let i=0;i<M.n;i++){const q=a+M.turn*(c<0?-1:1)+G.range(-M.cone,M.cone),v=G.range(110,o.weight==='last'?330:250);ps.spawn(P.SPARK,c*2,s*2,Math.cos(q)*v,Math.sin(q)*v-20,G.range(.12,o.weight==='last'?.34:.24));}
  return {
    update(dt){t+=dt;ps.update(dt);},
    draw(p){
      const k=smooth(HOLD,HOLD+GO,t),x0=-M.back+(M.back+M.L)*k,w=(o.weight==='last'?2.4:1.7)*(1-k);
      if(k<1){
        for(let d=x0;d<=M.L;d+=.5){
          const u=d<0?-d/M.back:d/M.L,h=w*Math.pow(1-Math.min(1,u),1.3),ink=k<.05&&u<.35?WHITE:u<.6?C[6]:C[5];
          p.dot(Math.round(c*d),Math.round(s*d),ink,1);if(u<.7)p.dot(Math.round(c*d-s),Math.round(s*d+c),ink,1);   // (two px, as every mark in this garden)
          if(h>.5)for(let e=.5;e<=h;e+=.5)for(const g of [-e,e])p.dot(Math.round(c*d-s*g),Math.round(s*d+c*g),k<.05&&e<1?WHITE:C[5],1);
        }
        p.glowLine(c*x0,s*x0,c*M.L,s*M.L,o.weight==='last'?9:6,C[4],.3*(1-k));
      }
      ps.draw(p);},
  };
}
export const mark={meta:{...meta('Contact',.4),size:[120,120],origin:[60,60],options:{palette:PALETTE,sparks:SPARKS,seed:2,aim:0,weight:'hit',floor:400}},create:contact};

/** (v6.5) A creature that has had its last blow comes apart into what it was made of: scraps of moss and shell thrown on the way of the
 *  blow, that fall and lie a moment, and a few small lights that were in it and go up. (Until then a white cloud with stars in it, out of
 *  another kind of story.) `skin`: its own colours, dark to light. */
export const scatter={meta:{...meta('Scatter',1.15),size:[170,130],origin:[85,112],options:{palette:PALETTE,sparks:SPARKS,skin:PALETTE,seed:2,high:0}},create(o){
  const G=new Rng(o.seed),bits=[],motes=[],M=fit(o.palette,6),skin=fit(o.skin,o.skin.length),up=o.high;let t=0;
  for(let i=0;i<26;i++){                                               // (as wide and as high as it was: it is the body that comes apart, not a cloud over it)
    const big=i<9,x=G.range(-19,19),a=G.range(-1.3,.3),v=G.range(20,big?85:130),w=big?G.pick([4,5,6]):G.pick([2,3,4]),n=Math.min(skin.length-1,Math.floor(G.range(0,skin.length)));
    bits.push({x,y:-up-G.range(2,19),vx:Math.max(12,Math.cos(a)*v+x*1.6),vy:Math.sin(a)*v-46,w,h:big?G.pick([3,4]):2,c:skin[n],top:skin[Math.min(skin.length-1,n+1)],lie:G.range(.35,.72)});
  }
  for(let i=0;i<6;i++)motes.push({x:G.range(-9,9),y:-up-G.range(8,20),v:G.range(16,34),w:G.range(0,TAU),at:G.range(0,.16),life:G.range(.5,.75)});
  return {
    update(dt){t+=dt;for(const b of bits){if(b.on)continue;b.vy+=520*dt;b.vx*=1-2.2*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(!up&&b.y>=-1){b.y=-1;b.on=true;}}},
    draw(p){
      for(const b of bits){const k=(t-b.lie)/.18;if(k>=1)continue;const w=k>0?Math.max(2,b.w-3):b.w,h=k>0?1:b.on?Math.min(3,b.h):b.h,X=Math.round(b.x-w/2),Y=Math.round(b.y);
        for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!(w>3&&(j===h-1||h>3&&j===0)&&(i===0||i===w-1)))p.dot(X+i,Y-j,h>2&&j>=h-2?b.top:b.c,1);}
      for(const m of motes){const q=(t-m.at)/m.life;if(q<0||q>=1)continue;const X=Math.round(m.x+Math.sin(m.w+t*4)*3),Y=Math.round(m.y-m.v*(t-m.at)*(1.4-.4*q)),n=2;for(let j=0;j<n;j++)for(let i=0;i<n;i++)p.dot(X+i,Y-j,M[q<.25?5:q<.6?4:3],1);if(q<.6)p.glowLine(X,Y,X+1,Y,5,M[4],.3*(1-q));}
    },
  };
}};
