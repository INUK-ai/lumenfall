// a keeper as main.js moves one (run, jump, wings, wind's step, water), in a room with its works: for the tests and the bots
import { GARDEN, makeGrid, sanitizeSave, slabsOf } from '../world.js';
import { parseGrid, createTilemap, createMoverWorld, createPlatformer, createVirtualInput } from '../engine/pixelcore.js';
import { createWorks, mountWorks, runWorks, carried, moored, riding, SWIM } from '../works.js';
export function rig(id,{abilities=['dash'],works=[],broken=[],at=null,dt=1/60}={}){
  const save=sanitizeSave({abilities,works,broken}),room=GARDEN[id],world=createMoverWorld(createTilemap(parseGrid(makeGrid(room)),{walls:false}));
  const W=createWorks(id,room,save);mountWorks(W,world);for(const c of slabsOf(id,save))world.addSolid(c[0],c[1],c[2],c[3]);const p0=at||room.spawn;
  const hero=createPlatformer(world,p0[0],p0[1],{feel:{BODY_W:10,BODY_H:18,RUN_MAX:150,RUN_ACCEL:1500,RUN_DECEL:1800,RUN_TURN:2100,JUMP_SPEED:300,GRAVITY:950,COYOTE_TIME:.11,INPUT_BUFFER:.12,MAX_FALL:330,STEP_UP:1,...SWIM},onEvent(t){if(t==='jump')o.jumped=true;}});
  const input=createVirtualInput(['left','right','up','down','jump','dash']);
  const o={W,world,hero,input,save,room,t:0,dash:0,cool:0,used:false,air:0,wing:false,flap:false,jumped:false,log:[],
    get x(){return hero.body.x+5;},get feet(){return hero.body.y+18;},get riding(){return riding(W,hero);},get swimming(){return !!hero.swimming;},
    tick(k={}){
      for(const a of ['left','right','up','down','jump','dash']){if(k[a])input.hold(a);else input.release(a);}
      input.update();o.t+=dt;o.cool=Math.max(0,o.cool-dt);world.update(dt);
      if(hero.grounded||hero.swimming){o.wing=false;o.used=!hero.grounded;o.air=0;o.jumped=false;}else o.air++;
      let start=false;
      if(input.pressed('dash')&&abilities.includes('dash')&&o.cool<=0&&!o.used&&!hero.swimming){o.dash=.2;o.cool=.55;o.used=true;start=true;hero.vy=0;const ax=input.axisX();if(ax)hero.facing=Math.sign(ax);}
      const dashing=o.dash>0;for(const e of runWorks(W,world,hero,dt,{dash:dashing,start,flap:o.flap,wings:abilities.includes('double')&&!o.wing})){o.log.push([+o.t.toFixed(2),e.type,e.i??e.id??e.kind??'']);if(e.type==='vane'){o.used=false;o.cool=Math.min(o.cool,.2);}}
      o.flap=false;
      if(dashing){
        o.dash=Math.max(0,o.dash-dt);hero.vx=hero.facing*460;hero.vy=0;
        if(moored(W))o.dash=0;
        if(!carried(W))hero.body.moveX(hero.vx*dt,()=>{o.dash=0;hero.vx=0;});
        hero.body.updateContacts();if(o.dash===0)hero.vx=carried(W)?0:hero.facing*150;
      }else{
        if(input.pressed('jump')&&!hero.grounded&&!hero.swimming&&(o.jumped||o.air>7)&&!o.wing&&abilities.includes('double')){o.wing=true;o.flap=true;hero.vy=-315;input.consume('jump');}
        hero.update(dt,input);
      }
      if(hero.body.x<2)hero.body.place(2,hero.body.y);if(hero.body.x>room.width-12)hero.body.place(room.width-12,hero.body.y);
      if(hero.body.y>330){hero.body.place(p0[0],p0[1]);hero.vx=hero.vy=0;}   // (a hole is another room: come in again)
      return o;
    }};
  return o;
}
