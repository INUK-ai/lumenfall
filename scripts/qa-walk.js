// How the play bots leave a room since v3.6: by its edges, with the same inputs a player has. Shared by qa-play.js,
// qa-play-day.js and qa-play-far.js. `o` is the bot: { S, step, rel, tap, walkTo, land, think, descend }.
export function makeLeave(o){
  const {S,step,rel,tap,walkTo,land,think,descend}=o,I=__px.input;
  const hold=dir=>{I.release(dir>0?'left':'right');I.hold(dir>0?'right':'left');};
  /** Along the ledge underfoot to x: no holes are looked for. */
  function along(x,tol=4,max=240){
    const y=S().y;
    for(let k=0;k<max;k++){const s=S(),d=x-s.x-5;if(Math.abs(d)<=tol&&s.grounded){rel();step(4);return true;}if(s.grounded&&s.y>y+6){rel();return false;}hold(d>0?1:-1);step();}
    rel();return false;
  }
  /** Straight up through the ledge overhead, with the air jump when it is asked for. */
  function hopUp(y,wings){
    rel();if(wings){tap('jump',17);step(20);tap('jump',22);step(26);}else{tap('jump',24);step(20);}
    land();return Math.abs(S().y+18-y)<=1;
  }
  /** Up the stairs of a way under the garden, one plain jump a step. */
  function climb(room){
    const L=room.platforms.filter(p=>p.kind==='ledge'&&p.w===96).sort((a,b)=>b.y-a.y),mid=p=>p.x+p.w/2;
    const S0=L.filter((p,i)=>!L.some((q,j)=>j!==i&&q.y===p.y&&Math.abs(mid(q)-(room.doors.find(d=>d.side==='up').x))<Math.abs(mid(p)-(room.doors.find(d=>d.side==='up').x))));
    for(let t=0;t<4;t++){
      if(!walkTo(mid(S0[0]),6))continue;
      let ok=true;for(let i=0;i<S0.length&&ok;i++){ok=hopUp(S0[i].y,false);if(ok&&i+1<S0.length)ok=along((mid(S0[i])+mid(S0[i+1]))/2);}
      if(ok)return true;
    }
    return false;
  }
  /** Through the way `d` of `room` (the room's data). @returns whether the keeper stands in the next room */
  return function leave(room,d){
    const id=S().room,out=()=>S().room!==id;
    for(let t=0;t<4&&!out();t++){
      if(d.side!=='up'&&S().y<254&&!descend())continue;
      if(d.side==='left'||d.side==='right'){
        const dir=d.side==='left'?-1:1;walkTo(dir<0?24:room.width-24,8);
        for(let k=0;k<90&&!out();k++){hold(dir);step();}
      }else if(d.side==='down'){
        const west=S().x+5<d.x;walkTo(west?d.at[0]-14:d.at[1]+14,5);
        for(let k=0;k<160&&!out();k++){if(Math.abs(S().x+5-d.x)>5)hold(d.x-S().x-5);else rel();step();}
      }else if(room.path){if(climb(room)){think(20);rel();tap('jump',24);step(30);}}
      else{                                                            // the shaft over the beacon: onto its ledge, then up
        if(S().y+18>d.top+44&&!(walkTo(d.x-6,3)&&(think(36),hopUp(d.top+40,true))))continue;
        rel();tap('jump',24);step(30);
      }
      rel();for(let k=0;k<40&&!out();k++)step();
    }
    rel();step(20);land();return out();
  };
}
/** (v5.7) A low stone on the floor right before the keeper: anyone hops over it, so the bots do. */
export const stoneAhead=(room,hx,dir)=>room.platforms.some(p=>p.kind==='mass'&&p.y>=236&&p.y+p.h===272&&(dir>0?p.x-hx:hx-p.x-p.w)>=0&&(dir>0?p.x-hx:hx-p.x-p.w)<16);
