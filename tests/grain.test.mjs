import test from 'node:test';
import assert from 'node:assert/strict';
import { CREATURES, PROPS } from '../sprites.js';
import { FOLK, MIST, folk } from '../folk.js';
import { ECHO_WHO, FACES, FACE_SIZE, echoMote, echoPose, faceOf } from '../people.js';
import { ECHOES, PEOPLE } from '../story.js';
import '../art.js';                                                  // (the drawings between two are made there)

/** The share of px that stand alone in their row: the wall's own is about a tenth (docs/decisions/0032, 0042). */
const lone=rows=>{let n=0,k=0;for(const r of rows)for(let i=0;i<r.length;i++){if(r[i]==='.')continue;n++;if(r[i]!==r[i-1]&&r[i]!==r[i+1])k++;}return k/n;};

test('small drawings are in the grain of the walls: patches of two px and more, few tones',()=>{
  for(const m of [...Object.values(CREATURES),...Object.values(PROPS)]){
    if(m.name.startsWith('CRACK'))continue;                           // (a crack in stone is a joint: one px, as the joints are)
    assert.ok(lone(m.rows)<=.16,`${m.name}: ${(lone(m.rows)*100).toFixed(0)} % of its px stand alone`);
    assert.ok(new Set(m.rows.join('').replaceAll('.','')).size<=9,`${m.name}: its tones`);
  }
});
// (v5.1, docs/decisions/0043) The people are the concept art turned into px: a detail may be one px, but a figure is not dust.
test('the people of the memories are drawn in the mist and hang together',()=>{
  for(const who of FOLK)for(const r of [...folk(who).stand,...folk(who).lift,...folk(who).walk]){
    const G=Array.from({length:70},()=>Array(80).fill('.'));let n=0;
    for(let k=0;k<r.length;k+=4){assert.ok(MIST.includes(r[k+3]));n+=r[k+2];for(let i=0;i<r[k+2];i++)G[r[k+1]+66][r[k]+40+i]='declp'[MIST.indexOf(r[k+3])];}
    assert.ok(n>140,who+n);assert.ok(lone(G.map(v=>v.join('')))<=.5,`${who}: ${lone(G.map(v=>v.join(''))).toFixed(2)}`);
  }
});
/** Every drawing an echo has, with the moments it is seen in. */
const poses=(who,near)=>{const m=new Map();for(let k=0;k<6000;k++){const t=k/20,s=echoPose(who,t,near);m.set(s,(m.get(s)||0)+1);}return m;};
test('the seven echoes (v5.1): each its own drawing, in the mist and in the grain, and never still for good',()=>{
  assert.deepEqual([...ECHO_WHO].sort(),[...new Set(Object.values(ECHOES).map(e=>e.who))].sort());
  const shapes=[];
  for(const who of ECHO_WHO)for(const near of [false,true]){
    const all=poses(who,near);if(!near)assert.ok(all.size>=2&&all.size<=12,`${who}: ${all.size} drawings`);
    for(const s of all.keys()){
      assert.ok(s.w>=22&&s.w<=38&&s.h>=30&&s.h<=42,`${who}: ${s.w}x${s.h}`);
      const G=Array.from({length:s.h},()=>Array(40).fill('.'));let n=0,pale=0;
      for(let k=0;k<s.runs.length;k+=4){const [x,y,w,c]=s.runs.slice(k,k+4),i=MIST.indexOf(c);assert.ok(i>=0&&y>=0&&y<s.h&&x>=0&&x+w<=40,who);n+=w;if(i===4)pale+=w;for(let j=0;j<w;j++)G[y][x+j]='declp'[i];}
      const L=lone(G.map(r=>r.join('')));assert.ok(L<=.45,`${who}: ${(L*100).toFixed(0)} % alone`);
      assert.ok(pale/n<=.2,`${who}: ${(pale/n*100).toFixed(0)} % of it is the palest tone`);
      assert.ok(G[s.h-1].some(c=>c!=='.'),`${who}: it sits on the floor`);
    }
    if(!near){const s=echoPose(who,0);shapes.push(new Set([...Array(s.runs.length/4).keys()].flatMap(k=>Array.from({length:s.runs[k*4+2]},(_,i)=>(s.runs[k*4]+i)*100+s.h-s.runs[k*4+1]))));}
    else assert.notEqual(echoPose(who,0,true),echoPose(who,0),`${who}: it looks up at the keeper`);
  }
  // (until v5.0 all of them were one cone: no two outlines may be nearly the same again)
  for(let a=0;a<shapes.length;a++)for(let b=a+1;b<shapes.length;b++){const both=[...shapes[a]].filter(v=>shapes[b].has(v)).length,any=shapes[a].size+shapes[b].size-both;assert.ok(both/any<.8,`${ECHO_WHO[a]} and ${ECHO_WHO[b]}: ${(both/any).toFixed(2)}`);}
  for(const who of ECHO_WHO)for(let t=0;t<30;t+=.05){const m=echoMote(who,t);if(m)assert.ok(Number.isInteger(m[0])&&Number.isInteger(m[1])&&m[2]<=1&&m[2]>=-1e-9,`${who} at ${t}`);}
});
test('a face for everyone who speaks: 56 x 56, the mist and one thing of theirs in its colour; Ian, who lives, in his',()=>{
  for(const who of [...Object.keys(PEOPLE),'ian','ianveiled'])assert.ok(FACES.includes(who),who);
  for(const who of FACES)for(const rest of [false,true]){
    const F=faceOf(who,rest);assert.equal(F.length,FACE_SIZE);for(const r of F)assert.equal(r.length,FACE_SIZE);
    const C=new Set(F.flat().filter(v=>v>=0));assert.ok(C.size>=5&&C.size<=(who==='ian'?26:15),`${who}: ${C.size} colours`);
    const rows=F.map(r=>r.map(v=>v<0?'.':String.fromCharCode(65+[...C].indexOf(v))).join(''));assert.ok(lone(rows)<=.5,`${who}: ${lone(rows).toFixed(2)}`);
  }
  const a=faceOf('ian').flat(),b=faceOf('ianveiled').flat();assert.ok(a.filter((v,i)=>v!==b[i]).length>60,'his face changes when he is called by his name');
});
