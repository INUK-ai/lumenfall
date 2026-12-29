// The sheet the keeper draws on (v5.15, docs/decisions/0059): old vellum, a wash of each region's own colour with its way of building
// in it, and the one great thing of a room, once it was stood before. All of it is what was seen: nothing here says what lies in a
// room or where to go. Pure: tones by place, painted by atlas.js through its `rect`.
const mod=(a,m)=>((a%m)+m)%m,h2=(x,y,s=0)=>{let n=Math.imul(x*374761393^y*668265263^s*1274126177,1103515245);n^=n>>>15;return ((Math.imul(n,2246822519)>>>0)%997)/997;};
/** Four tones of each region: the deep of it, the wash, what is built, and the line of the great thing. Dull on purpose: floors, marks,
 *  the keeper and what the keeper lit stay the brightest on the sheet. */
export const WASH={
  court:[0x1b2927,0x23302d,0x33473f,0x4d6a5c],book:[0x211d1a,0x2f2821,0x47382a,0x6b543c],water:[0x14272f,0x1b353d,0x28505a,0x386570],
  bell:[0x201a17,0x33291f,0x503d2a,0x7d6140],root:[0x1b1d16,0x2a2c1e,0x434428,0x66653c],glass:[0x1b3532,0x26463f,0x365f53,0x4c7568],
  salt:[0x26282a,0x3a3b37,0x57564a,0x6d6a59],snow:[0x1c2c36,0x2a4150,0x44626f,0x5b7b86],mint:[0x18322c,0x23483c,0x336350,0x487a62],road:[0x191614,0x27201b,0x3f3227,0x614b37],
  silver:[0x1c1f30,0x292e45,0x424a68,0x5f688a],shade:[0x221c2a,0x33293c,0x524459,0x75647a],tower:[0x1f1a1f,0x33272a,0x55403c,0x7a5c4c]};
const arch=(x,y,w,h,foot)=>{const X=Math.abs(x),top=foot-h;return y<=foot&&y>=top&&(y>=top+w?X<=w:(X/w)**2+((y-top-w)/w)**2<=1);};
/** How a region is built: at a px of a room (F its floor), 0 the deep, 1 the wash, 2 what stands. */
const BUILT={
  court:(x,y,F,s)=>{const w=17,k=Math.floor(x/w),u=x-k*w-8.5+.5;return arch(u,y,6,15+Math.round(h2(k,1,s)*2),F)?1:Math.abs(u)<7.5&&arch(u,y,7,17+Math.round(h2(k,1,s)*2),F)?2:0;},
  book:(x,y,F)=>{const u=mod(x,15),v=mod(F-y,6);if(u<1)return 2;if(v===0)return 2;return h2(x>>1,Math.floor((F-y)/6),7)>.42&&v<3+Math.round(h2(x>>1,Math.floor((F-y)/6),8)*2)?1:0;},
  water:(x,y,F,s)=>{const w=27,k=Math.floor(x/w),u=x-k*w-13;if(y>F-3)return mod(x+y*3,7)<4?2:1;return arch(u,y,11,17,F)?1:arch(u,y,12,19,F)?2:0;},
  bell:(x,y,F,s)=>{const w=21,k=Math.floor(x/w),u=mod(x,w);if(u<2)return 2;if(y===8||y===9)return 2;const d=u<11?u:w+1-u;return y>9&&y-9<6&&Math.abs(d-(15-y))<1?2:h2(k,3,s)>.4?1:0;},
  root:(x,y,F,s)=>{const a=Math.sin(x*.13+s)*4+Math.sin(x*.31+s*2)*2;for(const [o,p] of [[0,9],[4,17]])if(Math.abs(mod(x+Math.round(Math.sin(y*.32+o)*3),23)-p)<1.1&&(o?y<F-6:y<F))return 2;return y>10+a?1:0;},
  glass:(x,y,F)=>{const w=20,u=Math.abs(x-Math.floor(x/w)*w-9.5),top=F-19,e=top+(u/9.5)**2*11;if(Math.abs(y-e)<.8&&u<9.6||u>8.8&&y>e)return 2;if(u<.6&&y>e)return 2;return y>e?1:0;},
  salt:(x,y,F,s)=>{const a=F-5-Math.sin(x*.07+s)*2.6-Math.sin(x*.17)*1.2,b=F-11-Math.sin(x*.045+s*2)*3.4;return Math.abs(y-a)<.7?2:y>a?1:Math.abs(y-b)<.7?1:y>b?0:1;},
  snow:(x,y,F,s)=>{const a=F-4-Math.sin(x*.06+s)*2.4;if(y>a)return 2;const k=Math.floor(x/11),u=Math.abs(x-k*11-5-Math.round(h2(k,2,s)*3)),t=9+h2(k,1,s)*6;return h2(k,4,s)>.3&&F-4-y<t&&u<(1-(F-4-y)/t)*3.6?0:1;},
  mint:(x,y,F,s)=>{const a=F-6-Math.sin(x*.08+s)*3,b=F-12-Math.sin(x*.05+s*2)*4;return y>a?mod(y-Math.floor(a),3)===0?2:1:Math.abs(y-b)<.7?2:y>b?0:1;},
  silver:(x,y,F,s)=>{const w=13,k=Math.floor(x/w),u=mod(x,w)-6,h=[17,12,15][mod(k+s,3)];return arch(u,y,4,h,F)?mod(x+y,9)===0&&y<F-3?2:0:arch(u,y,5,h+1,F)?2:1;},
  shade:(x,y,F,s)=>{const w=19,k=Math.floor(x/w),u=mod(x,w),d=9+Math.round(h2(k,1,s)*5);if(u<1&&y<F)return 2;if(y===5||y===6)return u<15?2:0;return u>2&&u<14&&y>6&&y<6+d?mod(u,3)===0?2:1:y>F-4-Math.sin(x*.22+s)*2?1:0;},   // cloth over cloth, on lines between posts
  tower:(x,y,F,s)=>{const v=Math.floor((F-y)/4),u=mod(x+(v&1)*4,9);if(y<=F&&(mod(F-y,4)<1||u<1))return h2(x>>3,v,s)>.3?2:0;const w=26,X=mod(x+s,w)-13;return Math.abs(X)<2.6&&y>6&&y<15?0:1;},   // brick in courses, a slit in it now and then
  road:(x,y,F,s)=>{const u=mod(x+Math.round(Math.sin(y*.3)*1.6),19);return u<2?2:y<7+Math.sin(x*.21+s)*2?0:1;},
};
// the one great thing of a room: its middle in the world, and its shape about it in px of the map (y 0 the floor, up is less)
const ringed=(x,y,r,w=1)=>Math.abs(Math.hypot(x,y)-r)<w*.6,bell=(x,y)=>y<=0&&y>=-10&&Math.abs(x)<=(y>-2?6:y>-8?4+(y+8)*.12:Math.max(.9,3+(y+8)*1.1));
const GREAT={
  atrium:[545,(x,y)=>ringed(x,y+12,8.6)||Math.hypot(x,y+12)<8.6&&[0,1,2,3].some(k=>Math.abs(x*Math.sin(k*Math.PI/4)-(y+12)*Math.cos(k*Math.PI/4))<.55)],
  archive:[210,(x,y)=>Math.abs(x)<=9&&y>=-19&&y<=0&&!(Math.abs(mod(x+9,5)-2)<=1&&mod(-y-1,6)<4)],
  belfry:[575,(x,y)=>bell(x,y+8)||x===0&&y<-17],
  culvert:[1080,(x,y)=>(Math.abs(x+8)<1.6||Math.abs(x-8)<1.6&&y<-6)&&y>-13||Math.abs(Math.hypot(x,(y+13)*1.4)-8)<1.7&&y<=-13],
  deepdrain:[960,(x,y)=>Math.abs(x+3)<=4&&y>-20&&y<-9||(Math.abs(x+6)<.8||Math.abs(x)<.8)&&y>=-9||ringed(x-8,y+1,4.6,1.6)&&y<=0],
  cellar:[420,(x,y)=>ringed(x,y,12)||y<=0&&(ringed(x*2.1,y,12)||x===0&&y>-12||Math.abs(y+6)<.6&&Math.hypot(x,y)<12)],
  seedroot:[480,(x,y)=>y<=0&&y>-16&&Math.abs((x/7)**2+((y+7)/9)**2-1)<.34&&!(x>1&&y<-10)],
  echoheart:[560,(x,y)=>ringed(x,y+11,9)||ringed(x,y+11,5)],
  bellpit:[640,(x,y)=>y<=0&&(ringed(x,y,9)||ringed(x,y,7.4))],
  silverhall:[544,(x,y)=>y<=0&&y>-22&&(x===0||y===-5&&x<0&&x>-20||Math.abs(x-y-5)<1&&Math.abs(x)<4)],
  dawnwell:[232,(x,y)=>y<=0&&y>-21&&(ringed(x,(y+17)*2.2,8)||Math.abs(Math.abs(x)-7)<.8&&y>-17||x===0&&y>-13)],
  shadecourt:[384,(x,y)=>y<=0&&y>-23&&(Math.abs(Math.abs(x)-10)<.8||Math.abs(y+20)<.8&&Math.abs(x)<13||y>-20&&y<-3-Math.abs(mod(x,4)-2)&&Math.abs(x)<9&&mod(x,4)<2)],
  stiltway:[1010,(x,y)=>y<=0&&y>-20&&(Math.abs(y+17)<1.3&&Math.abs(x)<7||[-6,6].some(c=>Math.abs(x-c-(y>-9?0:c>0?-1.6:1.6)*(y+9)/-7)<.8&&y>-17))],
  coldnest:[384,(x,y)=>y<=0&&y>-20&&((x/13)**2+((y+9)/6)**2<1&&y>-10&&mod(x+y*2,3)!==0||Math.abs(y+10)<.8&&Math.abs(x)<14||Math.abs(x)<.8&&y>-4)],
  leanstair:[1320,(x,y)=>y<=0&&y>-22&&(ringed(x,y+17,3.4)||Math.abs(x)<.8&&y<-20||y>-15&&Math.abs(Math.abs(x)-(-y-1)*-.5-9)<.8)],
  hollowlamp:[104,(x,y)=>y<=0&&y>-23&&(ringed(x,y+13,8)||ringed(x,y+13,4.6)||Math.abs(y+3)<.8&&Math.abs(x)<9)],
  windnest:[560,(x,y)=>y<=0&&[13,16,19].some(r=>Math.abs(Math.hypot(x*.55,y+r+1)-r)<.6&&y>-9)],
  mistspan:[880,(x,y)=>y>-15&&y<=0&&(y<-12&&Math.abs(x)<22||[-11,11].some(c=>Math.abs(x-c)<=11&&y>=-12&&!arch(x-c,y,8,10,0)&&Math.abs(Math.abs(x-c)-10)<2))],
};
const tower=(x,y)=>y<=0&&(y>-14&&Math.abs(x)<=1.6-y*-.06+(y>-2?1:0)||y<=-14&&y>-18&&Math.abs(x)<=2.4||y<=-18&&y>-21&&Math.abs(x)<=(y+21)*.8);
/** The tone at a px of a room. id, its region, its floor row, the room's seed, `mid` where its great thing stands (map px). */
export function toneAt(id,region,x,y,F,seed,mid){
  const G=mid===null?null:GREAT[id]?.[1]??tower;if(G&&Math.abs(x-mid)<26&&G(x-mid,y-F)){const X=x-mid,Y=y-F;return G(X-1,Y)&&G(X+1,Y)&&G(X,Y-1)&&(Y>=0||G(X,Y+1))?2:3;}   // (its line, and inside it no brighter than a wall: a floor is a floor)
  return BUILT[region](x,y,F,seed%9);
}
/** Where the great thing of a room stands, in units of the world, or null. */
export const greatAt=(id,room)=>GREAT[id]?GREAT[id][0]:room.lighthouse?room.lighthouse[0]:null;
/** Old vellum: the tone of a px of the sheet. It comes round every 256 px both ways. */
const VELLUM=[0x171b1a,0x1a1e1c,0x1e2220,0x23261f];
const swell=(x,y)=>{const T=Math.PI*2/256;return Math.sin(x*T*3+Math.sin(y*T*2)*2)+Math.sin(y*T*4+Math.sin(x*T*3)*1.6)+Math.sin((x+y)*T*7)*.5;};
export function vellum(x,y){
  const X=mod(x,256)>>1,Y=mod(y,256)>>1,fold=mod(x,128)<1||mod(mod(y,256),96)<1&&mod(x,256)<200;
  const v=swell(X*2,Y*2)*.5+(h2(X>>1,Y,5)-.5)*.9;return fold?VELLUM[mod(x,128)<1&&h2(X,Y,1)>.2||h2(X,Y,2)>.3?0:1]:VELLUM[v>1.05?3:v>.25?2:v>-.75?1:0];
}
/** The border of the sheet, w by h px: two ruled lines, a sprig in each corner, the edge worn. Drawn over the paper, under the rooms. */
export function border(rect,w,h,worn=true){
  const line=0x3a4a40,pale=0x5b6e5e,leaf=0x3f6f5a;
  if(worn){for(let i=0;i<w;i+=2)for(const [y,s] of [[0,1],[h-1,2]]){const d=h2(i,s,9)>.6?2:1;rect(i,s===1?0:h-d,Math.min(2,w-i),d,0x0f1314,1);}
  for(let i=0;i<h;i+=2)for(const s of [1,2]){const d=h2(i,s,8)>.6?2:1;rect(s===1?0:w-d,i,d,Math.min(2,h-i),0x0f1314,1);}}
  rect(14,4,w-28,1,line,1);rect(14,h-5,w-28,1,line,1);rect(4,14,1,h-28,line,1);rect(w-5,14,1,h-28,line,1);
  rect(18,6,w-36,1,line,.5);rect(18,h-7,w-36,1,line,.5);rect(6,18,1,h-36,line,.5);rect(w-7,18,1,h-36,line,.5);
  const S=['.....##.....','....#..#....','...#.##.#...','...#.#..#.##','.##.##.#.#.#','#..#..#..#.#','#.##.#.##.#.','.#...##..#..','..###..##...','...##.......','..#.#.......','...##.......'];
  for(const [fx,fy] of [[0,0],[1,0],[0,1],[1,1]])S.forEach((r,j)=>{for(let i=0;i<12;i++)if(r[i]==='#')rect(fx?w-4-i:3+i,fy?h-4-j:3+j,1,1,(i+j)%5?pale:leaf,1);});
}
