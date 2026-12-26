// How each scene of v5.5 is come to, by what the player does (scenes.js). For scripts/qa-scenes.js and for the pictures of them.
const NIGHT='lumenfall.qa.one.v1',W=await import('/world.js');
const LAMPS=Object.entries(W.ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>id+':'+i)),GEMS=Object.entries(W.ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>id+':'+i));
const S=()=>__px.state(),I=()=>__px.input,step=n=>__px.step(n);
const story=(seen,o={})=>__lumen.setStory({memories:[],seen,ended:{day:false,night:false,far:false},truth:false,choice:null,turn:0,...o});
const at=(room,x,n=40)=>{I().releaseAll();__px.set({warp:{room,x,y:254}});step(n);};
function hour(mode,patch={}){                                         // an hour as its save has it, gone on with from the title
  __lumen.leaveToTitle();const s=JSON.parse(localStorage.getItem(NIGHT)||'{}');
  localStorage.setItem(NIGHT,JSON.stringify({mode,room:'atrium',checkpoint:[440,254],visited:['atrium'],abilities:['dash','double','glide','stomp'],seals:['leaf','tide'],gems:[],lamps:[],broken:[],...patch,rev:(s.rev||0)+5}));
  __lumen.start();step(1);
}
const SEEN={day:['dayPrologue'],night:['dayPrologue','nightPrologue'],far:['dayPrologue','nightPrologue','duel','farPrologue']};
export const to={
  night(){story(SEEN.day);hour('day',{gems:['garden:0','garden:1','archive:0','canopy:0','belfry:1']});__lumen.words(true);at('atrium',495,60);I().tap('interact',2);step(2);},
  dawn(choice='answer'){story(['dayPrologue','nightPrologue','duel'],{truth:true,choice,ended:{day:true,night:true,far:false}});__lumen.words(true);hour('night',{gems:GEMS,lamps:LAMPS,ended:true,duelWon:true,met:true,duelSeen:15,stopped:500,seconds:500});},
  bell(){story(SEEN.day);hour('day',{room:'echoheart',seals:['leaf'],visited:Object.keys(W.WORLD)});__lumen.words(true);at('echoheart',850,30);I().hold('left');for(let k=0;k<200&&!__lumen.play;k++)step(1);I().releaseAll();},
  duel(){story(SEEN.night);hour('night',{gems:GEMS,lamps:LAMPS,met:true});__lumen.words(true);at('atrium',495,60);I().tap('interact',2);step(2);},
  land(id,from){const far=['salt','snow','mint'].includes(id);story(far?SEEN.far:SEEN.day,far?{truth:true,choice:'answer',ended:{day:true,night:true,far:false}}:{});hour(far?'far':'day',{visited:['atrium',from]});__lumen.words(true);__px.set({enter:{room:id,from}});},
};
export const LANDS={bellpit:'bellroot',glassroof:'canopy',salt:'archive',snow:'seedloft',mint:'belfry'};
