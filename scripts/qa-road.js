// The road home (v3.9), run by a bot from wherever it stands on it to the atrium, with real inputs only. Shared by
// qa-play-way.js (the road alone, over the phases of the wind) and qa-play-far.js (the whole far road).
// o: { W, S, step(k), run: {ticks, rooms, lamps}, kind, nolamp, trace }. @returns the room it ends in.
export function runRoad(o){
  const {W,S,step,run,nolamp}=o,E=W.EMBER,KIND=o.kind,CLUMSY=KIND==='clumsy',late=KIND==='passive'?.3:CLUMSY?.5:0,still=E.gustCycle-E.gustBlow;
  const I=__px.input,rel=()=>I.releaseAll(),missed=new Set(),fell=new Set(),outs0=S().far.outs;
  let room=S().room,lastX=0,stuck=0,dither=0,enter=run.ticks;
  const on=(x,y)=>W.FAR[room].platforms.some(p=>p.y===y&&x>=p.x&&x<p.x+p.w),reach=(x,y)=>W.FAR[room].platforms.some(p=>p.y>=y-44&&x>=p.x&&x<p.x+p.w);
  for(const t0=run.ticks;run.ticks-t0<60*200&&S().far.outs-outs0<(KIND==='passive'||CLUMSY?9:4);){
    const s=S(),f=s.far,hx=s.x+5;
    if(s.room!==room){run.rooms[room]=+((run.ticks-enter)/60).toFixed(1);enter=run.ticks;room=s.room;rel();if(room==='atrium')break;step(2);continue;}
    if(o.trace===room&&(run.trace=run.trace||[]).length<900&&run.ticks-(run.at||0)>11)run.at=run.ticks,run.trace.push([Math.round(hx),+f.clock.toFixed(1),Math.round(f.ember),s.grounded?1:0,Math.round(hx-f.chase.x)].join('/'));
    const R=W.FAR[room],ph=((f.clock-late)%5+5)%5,left=still-ph,here=R.breaks.find(([a,b])=>hx>=a&&hx<b),next=R.breaks.find(([a])=>a>hx);
    // a curtain in reach is cut
    const st=R.stems?R.stems.findIndex(([x],i)=>f.bush[i]>0&&x>hx&&x-hx<30):-1;
    if(st>=0&&s.grounded){rel();const key=room+st;I.hold('right');step(1);rel();if(late&&!missed.has(key)){missed.add(key);step(30);}I.tap('attack',2);step(18);continue;}
    if(KIND!=='blind'&&here&&s.grounded){
      const need=next?(next[0]-hx+6)/(KIND==='know'?165:146)+(KIND==='know'?.25:0):0;
      const lamp=R.lamps[0][0],lampHere=lamp>here[0]&&lamp<here[1]&&!f.lamps.includes(room+':0');
      const blow=ph>=still||left<need;
      if(lampHere&&!nolamp&&f.ember>25&&(blow||KIND==='passive'||CLUMSY||f.chase&&hx-f.chase.x<170)&&hx<lamp+30){
        if(Math.abs(hx-(lamp-10))>5){I.release(hx<lamp-10?'left':'right');I.hold(hx<lamp-10?'right':'left');step(1);continue;}
        rel();I.hold('right');step(2);rel();if(late&&!missed.has(room+'l')){missed.add(room+'l');step(24);}
        I.tap('jump',20);step(15);I.tap('attack',2);step(26);if(S().far.lamps.includes(room+':0'))run.lamps++;continue;
      }
      if(blow&&next){                                              // to the far end of the shelter, and there until the air is still
        const stop=here[1]-10;if(hx<stop-3){I.release('left');I.hold('right');}else if(hx>stop+3){I.release('right');I.hold('left');}else rel();
        dither=36;step(1);continue;
      }
    }
    if(CLUMSY&&dither>0&&s.grounded){rel();step(2);dither-=2;continue;}
    if(KIND!=='know'&&KIND!=='blind'&&!here&&ph>=2&&s.grounded){                  // caught in the open by the warning: to the nearer shelter
      const back=[...R.breaks].reverse().find(([,b])=>b<=hx);
      if(back&&next&&hx-back[1]<next[0]-hx&&hx-back[1]<80){I.release('right');I.hold('left');step(1);continue;}
    }
    I.release('left');I.hold('right');
    const F=s.y+18;if(s.grounded&&!on(hx+9,F)){let g=0;while(g<200&&!reach(hx+9+g,F))g+=4;if(CLUMSY&&!fell.has(room)){fell.add(room);for(let k=0;k<20;k++){I.hold('right');step(2);}rel();step(20);continue;}I.tap('jump',g>50?28:24);if(g>60){step(15);I.tap('dash',2);step(20);}else step(8);continue;}
    if(KIND==='know'&&s.grounded&&!here&&left>0&&on(hx+110,F)&&on(hx+60,F))I.tap('dash',2);
    if(Math.abs(hx-lastX)<.2)stuck++;else stuck=0;lastX=hx;if(stuck>240)break;
    step();
  }
  rel();return room;
}
