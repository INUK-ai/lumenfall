import test from 'node:test';
import assert from 'node:assert/strict';
import { CREATURES, PROPS } from '../sprites.js';
import { FOLK, MIST, folk } from '../folk.js';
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
test('the people of the memories have no line round them and nothing thin',()=>{
  const C=['e','c','l','p'];
  for(const who of FOLK)for(const r of [...folk(who).stand,...folk(who).lift,...folk(who).walk]){
    const G=Array.from({length:60},()=>Array(60).fill('.'));
    for(let k=0;k<r.length;k+=4)for(let i=0;i<r[k+2];i++)G[r[k+1]+52][r[k]+28+i]=C[MIST.indexOf(r[k+3])];
    assert.ok(lone(G.map(v=>v.join('')))<=.16,`${who}: ${lone(G.map(v=>v.join(''))).toFixed(2)}`);
    // (light from the left: what is on that side of it is not the shade)
    let left=0,shade=0;for(const row of G){const i=row.findIndex(v=>v!=='.');if(i<0)continue;left++;if(row[i]==='e')shade++;}
    assert.ok(shade/left<.2,`${who}: ${shade} of ${left} rows begin with the shade`);
  }
});
