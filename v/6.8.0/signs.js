/**
 * What the page says without words (v5.3, docs/decisions/0045): the sign over a thing (a key and what it does there), the
 * strips of the keeper in small, the pictures of what is carried and of what is asked for. Pure markup: main.js gives the
 * keys and the state, and puts it where it belongs. The words are still there for whoever hears the page and does not see it.
 */
import { icon } from './icons.js';
export const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
export const sr=t=>`<span class="sr">${esc(t)}</span>`;
const pose=n=>icon('pose:'+n),no=()=>icon('lost',{cls:'small'}),next='<i class="then" aria-hidden="true"></i>';
/** A key that is held, not pressed: a bar under it fills. */
export const held=html=>`<span class="held">${html}</span>`;
/** A strip of pictures for each thing that can be come up against. `k`: {key(id), stomp, hold} as markup, or '' for what is known. A rule that is no
 *  motion of the keeper's keeps a few words beside its picture (Gemini, the design bot). */
/** (v6.6) A key that is known is not said again (`k` gives nothing for it): the two pictures stand with a step between them. */
const by=cap=>cap||next,DOWN=k=>pose('apex')+by(k.stomp)+pose('stomp'),GLIDE=k=>pose('apex')+by(k.hold)+pose('glide');
export const STRIPS={
  gap:k=>pose('apex')+by(k.key('dash'))+pose('dash1'),
  shell:DOWN,slab:DOWN,'toll-open':k=>DOWN(k)+icon('bell'),'toll-shard':k=>DOWN(k)+icon('bell'),'toll-turn':k=>DOWN(k)+icon('bell'),
  wind:GLIDE,trial:GLIDE,
  'trial-air':()=>`<span class="pair">${pose('down1')}${no()}</span>${next}<span class="pair">${pose('air0')}${icon('bell')}</span>`,
  'toll-orb':k=>k.key('attack')+pose('down1'),
  moth:()=>`<span class="pair">${icon('moth')}${no()}</span>${icon('lamp')}${icon('rest')}<b>나방은 빛 곁에 오지 못해요</b>`,
  mothHold:k=>`${k.key('attack')}${icon('moth')}<b>나방부터</b>`,
  upJump:k=>k.key('jump')+pose('rise'),
  first:k=>[[k.key('left')+k.key('right'),'run'],[k.key('jump'),'rise'],[k.cut,'down1']].filter(([c])=>c).map(([c,p])=>`<span class="pair">${c}${pose(p)}</span>`).join(''),
  foe:k=>k.key('attack')+pose('down1'),
  ledge:k=>k.drop+pose('apex'),
};
/** What a new skill looks like, with its keys: a pose, a key, a pose. No word of where it is good for. */
export const SKILL={dash:k=>pose('idle')+by(k.key('dash'))+pose('dash1'),double:k=>pose('apex')+by(k.leap)+pose('wing0'),stomp:DOWN,glide:GLIDE,lantern:k=>pose('idle')+by(k.key('interact'))+icon('foot')};
/** The picture that stands for a thing found. */
export const RELIC={salt:'reed',snow:'dewJar',mint:'seeds',dash:'dashRelic',double:'wings',stomp:'bellRelic',glide:'glide',lantern:'foot',heart:'heart',seedheart:'heart',dewheart:'heart',bellheart:'heart',leaf:'leaf',tide:'tide'};
/** What the garden asks for at this hour, in pictures: only of the hour in hand, and never where it is. */
export function goalPics({hour,seals=[],lamps=0,all=15,courts=[],homeward=false,ended=false}){
  if(hour==='day')return ['leaf','tide'].map(s=>icon(s,{empty:!seals.includes(s)})).join('');
  if(hour==='night')return lamps>=all?icon('beacon'):`${icon('lamp')}<b>${lamps}<small>/${all}</small></b>`;
  if(homeward&&!ended)return icon('fire')+next+icon('title');
  return courts.map(on=>icon('beacon',{empty:!on})).join('');
}
