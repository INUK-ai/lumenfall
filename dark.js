// The light that is laid down (v6.8, docs/decisions/0069). The keeper sets the lantern down and calls it back: it comes straight, through stone.
// Leaves grow to the light and roots grow to the dark: a bed of roots is firm where no light falls on it (a ledge, a wall) and draws back where
// the lantern shines. Light goes as far as `reach` and is stopped by stone, so behind a pillar it is dark. Two creatures live by the same rule:
// a stilt-walker goes about in the dark and is a stone while light is on it; a nest bird takes a lantern that lies near its perch to its cold
// nest. Pure rules: no drawing, no sound. (works.js runs them; the lantern itself is carried from room to room by main.js.)
/** units and s. `lay`: how high over the feet the light hangs on the back; `rest`: over the ground it stands on; `back`: how fast it comes;
 *  `tether`: farther than this it does not stay; `grow`, `shrink`: s in which one cell of roots grows or draws back; `wait`: the dark it waits for. */
export const DARK={reach:144,cell:8,lay:12,rest:6,back:460,fall:520,tether:340,again:.16,grow:.20,shrink:.10,wait:.10,solid:.5};
export const WALKER={w:28,top:8,walk:44,wake:.35,hit:12};
export const BIRD={see:112,notice:.55,fly:190,rest:6};
/** The nest is warm: from now on what bears grows and what bars goes, whatever the light does. */
export const settleDark=D=>{D.done=true;for(const w of D.walkers)w.stone=true;};
export const createLamp=()=>({held:true,back:false,x:0,y:0,vy:0,age:9,by:null,on:false,tether:DARK.tether});
/** Does the straight line from (x, y) to (u, v) go free of the rects? */
export function sees(x,y,u,v,rects){
  const dx=u-x,dy=v-y;
  for(const [rx,ry,rw,rh] of rects){
    let a=0,b=1;
    if(dx===0){if(x<=rx||x>=rx+rw)continue;}else{let p=(rx-x)/dx,q=(rx+rw-x)/dx;if(p>q)[p,q]=[q,p];if(p>a)a=p;if(q<b)b=q;}
    if(dy===0){if(y<=ry||y>=ry+rh)continue;}else{let p=(ry-y)/dy,q=(ry+rh-y)/dy;if(p>q)[p,q]=[q,p];if(p>a)a=p;if(q<b)b=q;}
    if(a<b-1e-9)return false;
  }
  return true;
}
const inside=(x,y,rects)=>rects.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h);
/** beds: [x, y, w, h] in cells of 8. veils: [x, y, w, h], cloth that stops light and nobody. walkers: {x, y, x0, x1, dir, h}. birds: {x, y, nest: [x, y]}. */
/** `done`: the nest is warm. What bears stays grown and what bars is gone, light or none; the stilt-walkers sleep where one can climb on them. */
export function createDark(d,lamp,done=false){
  const c=DARK.cell;
  return {lamp,done,beds:d.beds.map(([x,y,w,h])=>{const nx=w/c,ny=h/c;return {x,y,w,h,nx,ny,level:w>=h,ledge:h===c,g:new Float32Array(nx*ny).fill(done&&h===c?1:0),dark:new Float32Array(nx*ny).fill(9),lit:new Uint8Array(nx*ny),solids:[],sig:''};}),
    walkers:(d.walkers||[]).map(w=>({...w,x0:w.x0??w.x,x1:w.x1??w.x,dir:w.dir||-1,...(done?{x:w.x0??w.x,stone:true}:{stone:false}),dark:9,turn:0,solid:null,phase:0})),
    birds:(d.birds||[]).map(b=>({...b,px:b.x,py:b.y,state:'perch',t:0,face:-1})),events:[],fresh:true};
}
/** Is (x, y) in the lantern's light? */
export const litAt=(lamp,x,y,rects)=>lamp.on&&(x-lamp.x)**2+(y-lamp.y)**2<=DARK.reach**2&&sees(lamp.x,lamp.y,x,y,rects);
/** The keeper's press: set down or called back. @returns '', 'lay' or 'call' */
export function pressLamp(L,x,feet){
  if(L.age<DARK.again)return '';
  if(L.held){Object.assign(L,{held:false,back:false,x,y:feet-DARK.lay,vy:0,age:0,by:null});return 'lay';}
  if(L.back)return '';
  L.back=true;L.by=null;L.age=0;return 'call';
}
export function takeLamp(L){L.held=true;L.back=false;L.by=null;L.vy=0;}
/** One tick of the lantern. k: {x (middle), feet}. rects: stone that stops light and falls ([x, y, w, h]); tops: [x, y, w, dx] it can stand on.
 *  @returns '' , 'lands', 'home' or 'far' */
export function stepLamp(L,dt,k,rects,tops,bottom=320){
  L.age+=dt;const hx=k.x,hy=k.feet-DARK.lay;let said='';
  if(L.held){L.x=hx;L.y=hy;L.on=true;return '';}
  if(!L.back&&(Math.hypot(L.x-hx,L.y-hy)>L.tether||L.y>bottom)){L.back=true;L.by=null;said='far';}
  if(L.back){
    const d=Math.hypot(hx-L.x,hy-L.y),s=DARK.back*dt;if(d<=s){takeLamp(L);L.x=hx;L.y=hy;L.on=true;return 'home';}
    L.x+=(hx-L.x)/d*s;L.y+=(hy-L.y)/d*s;L.on=!inside(L.x,L.y,rects);return said;
  }
  L.on=true;if(L.by)return said;
  const at=L.y+DARK.rest;let best=1e9,dx=0;
  for(const [x,y,w,mx] of tops)if(L.x>x&&L.x<x+w&&y>=at-1.5&&y<best){best=y;dx=mx||0;}
  if(best-at<=.01+Math.max(0,L.vy*dt)){if(L.vy>40)said='lands';L.vy=0;L.y=best-DARK.rest;L.x+=dx;}
  else{L.vy=Math.min(DARK.fall,L.vy+900*dt);L.y+=L.vy*dt;}
  return said;
}
const hits=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
/** One tick of what lives by it. body: {x, y} (10 x 18): nothing closes on the keeper. */
export function stepDark(D,dt,body,rects){
  const E=D.events,L=D.lamp,c=DARK.cell;E.length=0;if(D.done){for(const b of D.beds)for(let n=0,to=b.ledge?1:0;n<b.g.length;n++)if(b.g[n]!==to)b.g[n]=to?Math.min(1,b.g[n]+dt/DARK.grow):Math.max(0,b.g[n]-dt/.45);D.fresh=false;return E;}
  for(const b of D.beds)for(let j=0,n=0;j<b.ny;j++)for(let i=0;i<b.nx;i++,n++){
    const x=b.x+i*c,y=b.y+j*c,lit=litAt(L,x+c/2,y+c/2,rects),was=b.g[n];
    b.lit[n]=lit?1:0;
    if(D.fresh){b.g[n]=lit?0:1;continue;}
    if(lit){b.dark[n]=0;b.g[n]=Math.max(0,was-dt/DARK.shrink);}
    else{b.dark[n]+=dt;if(b.dark[n]>=DARK.wait&&!(was<DARK.solid&&hits(body.x,body.y,10,18,x,y,c,c)))b.g[n]=Math.min(1,was+dt/DARK.grow);}
    if(was<DARK.solid&&b.g[n]>=DARK.solid)b.said=1;else if(was>=DARK.solid&&b.g[n]<DARK.solid)b.said=-1;
  }
  // (one room of roots has one voice, and it takes a breath: the sound bot)
  D.quiet=Math.max(0,(D.quiet||0)-dt);for(const b of D.beds){if(b.said&&!D.fresh&&!D.quiet){D.quiet=.6;E.push({type:b.said>0?'roots-grow':'roots-shrink',x:b.x+b.w/2,y:b.y+b.h/2});}b.said=0;}
  for(const w of D.walkers){
    const lit=litAt(L,w.x,w.y-w.h+10,rects)||litAt(L,w.x,w.y-w.h/2,rects);
    if(lit){if(!w.stone){w.stone=true;if(!D.fresh)E.push({type:'walker-stone',x:w.x,y:w.y-w.h});}w.dark=0;continue;}
    w.dark+=dt;if(w.from&&!w.up){if(body.x+5>=w.from)continue;w.up=true;}   // (it only sets out once somebody has gone by: the map bot)
    if(w.stone&&w.dark<WALKER.wake)continue;
    if(w.stone){w.stone=false;E.push({type:'walker-wakes',x:w.x,y:w.y-w.h});}
    if(w.turn>0){w.turn-=dt;continue;}
    w.x+=w.dir*WALKER.walk*dt;w.phase+=dt;
    if(w.x<=w.x0&&w.dir<0){w.x=w.x0;w.dir=1;w.turn=.6;}else if(w.x>=w.x1&&w.dir>0){w.x=w.x1;w.dir=-1;w.turn=.6;}
  }
  for(const b of D.birds){
    b.t+=dt;const go=(x,y)=>{const d=Math.hypot(x-b.px,y-b.py),s=BIRD.fly*dt;b.face=Math.sign(x-b.px)||b.face;if(d<=s){b.px=x;b.py=y;return true;}b.px+=(x-b.px)/d*s;b.py+=(y-b.py)/d*s;return false;};
    const mine=L.by===b;
    if(b.state==='perch'){if(!L.held&&!L.back&&!L.by&&L.vy===0&&L.age>.2&&Math.hypot(L.x-b.x,L.y-b.y)<=BIRD.see&&sees(b.x,b.y,L.x,L.y,rects)){b.state='notice';b.t=0;E.push({type:'bird-sees',x:b.px,y:b.py});}}
    else if(b.state==='notice'){if(L.held||L.back||L.by)b.state='home';else if(b.t>=BIRD.notice){b.state='fetch';b.t=0;}}
    else if(b.state==='fetch'){if(L.held||L.back||L.by)b.state='home';else if(go(L.x,L.y-6)){L.by=b;b.state='carry';E.push({type:'bird-takes',x:b.px,y:b.py});}}
    else if(b.state==='carry'){if(!mine){b.state='home';E.push({type:'bird-loses',x:b.px,y:b.py});}else{const there=go(b.nest[0],b.nest[1]);L.x=b.px;L.y=b.py+BIRD.rest;L.vy=0;if(there){b.state='nest';E.push({type:'bird-nests',x:b.px,y:b.py});}}}
    else if(b.state==='nest'){if(!mine){b.state='home';b.t=0;E.push({type:'bird-loses',x:b.px,y:b.py});}}
    else if(b.state==='home'){if(go(b.x,b.y)){b.state='perch';b.t=0;}}
  }
  D.fresh=false;return E;
}
/** The stretches of a bed that bear and bar: runs of grown cells, level or upright as the bed lies. */
export function firm(b){
  const c=DARK.cell,out=[];
  if(b.level)for(let j=0;j<b.ny;j++)for(let i=0,s=-1;i<=b.nx;i++){const on=i<b.nx&&b.g[j*b.nx+i]>=DARK.solid;if(on&&s<0)s=i;else if(!on&&s>=0){out.push([b.x+s*c,b.y+j*c,(i-s)*c,c]);s=-1;}}
  else for(let i=0;i<b.nx;i++)for(let j=0,s=-1;j<=b.ny;j++){const on=j<b.ny&&b.g[j*b.nx+i]>=DARK.solid;if(on&&s<0)s=j;else if(!on&&s>=0){out.push([b.x+i*c,b.y+s*c,c,(j-s)*c]);s=-1;}}
  return out;
}
export function mountDark(D,world,body){
  for(const b of D.beds){const f=firm(b),sig=f.join();if(sig===b.sig)continue;b.sig=sig;
    for(const s of b.solids)world.removeSolid(s);b.solids=f.map(r=>world.addSolid(r[0],r[1],r[2],r[3],{oneWay:b.ledge}));}
  for(const w of D.walkers){
    const x=Math.round(w.x-WALKER.w/2),y=w.y-w.h;
    if(w.stone&&!w.solid)w.solid=world.addSolid(x,y,WALKER.w,WALKER.top,{oneWay:true});else if(!w.stone&&w.solid){world.removeSolid(w.solid);w.solid=null;}
  }
}
export function unmountDark(D,world){for(const b of D.beds){for(const s of b.solids)world.removeSolid(s);b.solids=[];b.sig='';}for(const w of D.walkers)if(w.solid){world.removeSolid(w.solid);w.solid=null;}}
/** Is this foot on roots or on a walker? (They are no place to be set back to.) */
export const onDark=(D,mid,feet)=>!!D&&(D.beds.some(b=>b.solids.some(s=>s.y===feet&&mid>=s.x-5&&mid<=s.x+s.w+5))||D.walkers.some(w=>w.solid&&w.solid.y===feet&&Math.abs(mid-w.x)<=WALKER.w/2+5));
