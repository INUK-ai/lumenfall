// LUMENFALL's story (v2.8): the garden's history, told in play. Five things carry it, and one record keeps it:
//   memories   21 fragments, three in every room of the garden. How one is reached is when it happened (the design
//              bot's rule): long ago -> where only the wind's step or the dawn's wings reach (by day); that night ->
//              shown only to a keeper who carries three shards or more (at night; the atrium's and the garden's are
//              simply touched, in the first minute); afterwards -> only in a room that has woken (at night)
//   echoes     the faint shapes of the four who kept the garden, one in every room; the same person says something
//              else by day, in the dark, and once the room is awake
//   words      two or three lines where one hour passes into the next (the only time control is taken)
//   far lights twelve other lighthouses, seen through the rose window: dark until the morning
//   the truth  the last story, told by the echo under the rose window once the journey is ended and all is remembered
// The chronicle is kept beside the journey's save (v5.0: one journey, docs/decisions/0041): beginning again never erases
// what was remembered.
import { ROOMS, FAR, FLOOR, geometry } from './world.js';
import { SCENES } from './scenes.js';

/** The chronicle's chapters (the world bot's), each holding the rooms whose memories it tells. */
export const CHAPTERS=[
  {id:'sun',name:'제1장 · 뿌리에 심은 해',rooms:['atrium','canopy']},
  {id:'dew',name:'제2장 · 깨진 그릇과 이슬병',rooms:['garden','archive']},
  {id:'water',name:'제3장 · 멈춘 물길과 깊은 바퀴',rooms:['aqueduct','depths']},
  {id:'bell',name:'제4장 · 금 간 종이 부르는 새벽',rooms:['belfry']},
];
/** What each room is called under its name. */
export const EPITHETS={leanstair:'등이 도는 계단',hollowlamp:'아무도 없는 등대',shadecourt:'볕이 안 드는 뜰',stiltway:'긴 그림자가 선 숲',coldnest:'뿌리에 덮인 둥지',silverhall:'은거울이 걸린 복도',dawnwell:'병을 내리던 우물',crosspipe:'잘린 관',riser:'발소리가 되도는 계단',outerglass:'바깥과 맞닿은 유리',windway:'맞바람이 부는 길',frostway:'눈보라가 드는 길',mistway:'고향이 보이는 길',cellar:'저장고 밑 흙방',culvert:'수문 너머',bellroot:'종탑 밑 굴',bellpit:'종 조각이 떨어진 곳',deepdrain:'물길 아래 돌틈',echoheart:'소리가 고인 곳',seedroot:'뿌리 끝 씨앗방',salt:'나루의 뜰',snow:'설아의 마당',mint:'초아의 언덕',atrium:'세라의 등대',garden:'미르의 묘상',archive:'미르의 서고',aqueduct:'오린의 다리',belfry:'타렌의 종탑',canopy:'세라의 온실',depths:'오린의 물레',glassroof:'온실 지붕 속',mistspan:'안개 위 다리',windnest:'풍경이 걸린 둥지',seedloft:'씨앗 말리던 다락'};
/** (v6.0) A hand laid on the outer pane, by the answer that was given; and his voice, for one who called him by his name (he
 *  is at the beacon: it is the print that speaks). */
export const PANE={answer:'유리가 차갑다. 바깥쪽으로 눈 녹은 물이 흘러내린다.',open:'유리가 따뜻하다. 바깥쪽에 눈이 다시 쌓이고 있다.',
  named:'거기까지 갔어? 나는 턱 끝에서 돌아왔는데. …뭐 보여?'};
/** The four who kept the garden. */
export const PEOPLE={sera:'세라',mir:'미르',orin:'오린',taren:'타렌',
  // the keepers of the three far gardens (v3.0, the lore bot)
  naru:'나루',seola:'설아',choa:'초아'};
/** How many shards a keeper must carry for a memory of "that night" to show itself. */
export const LIGHT_NEEDED=3;
/**
 * The memories. `era`: 'ago' | 'night' | 'after' (their order in the chronicle). `gate`: how it is reached —
 * 'reach' (it floats where only an ability takes the keeper; first journey), 'touch' (first journey, on the way),
 * 'light' (the long night, with LIGHT_NEEDED shards in hand), 'awake' (the long night, in a room that has woken).
 */
export const MEMORIES=[
  {id:'atrium:a',room:'atrium',era:'ago',gate:'reach',x:500,y:170,title:'창 밑의 의자',text:'장미창 밑에 의자가 하나 있다. 앉는 자리만 반들반들하다. 누가 매일 같은 유리를 올려다봤다.'},
  {id:'atrium:b',room:'atrium',era:'night',gate:'touch',x:300,y:244,title:'끄다 만 불',text:'재 옆에 발자국이 하나 찍혀 있다. 세라가 무릎을 꿇고 재를 나눠 담는다. 열다섯 번.'},
  {id:'atrium:c',room:'atrium',era:'after',gate:'awake',x:560,y:240,title:'다섯째 자리',text:'봉화 받침 안쪽에 이름 넷이 새겨져 있다. 그 옆에, 파다 만 자리가 하나.'},
  {id:'garden:a',room:'garden',era:'ago',gate:'reach',x:412,y:106,title:'수반 앞의 줄',text:'이른 아침, 이웃들이 싹을 들고 수반 앞에 줄을 섰다. 맨 앞은 늘 같은 사람이었다.'},
  {id:'garden:b',room:'garden',era:'night',gate:'touch',x:840,y:244,title:'두건 모양 씨앗',text:'미르가 깨진 틈에 씨앗 하나를 두 뼘 깊이로 밀어 넣는다. 옆에 돌망치가 놓여 있다.'},
  {id:'garden:c',room:'garden',era:'after',gate:'awake',x:408,y:238,title:'초록 손자국',text:'물이 차오르자 돌 틈에 손자국이 돋았다. 손바닥 밑에 서툰 글씨가 있다. "이…"'},
  {id:'archive:a',room:'archive',era:'ago',gate:'reach',x:36,y:156,title:'이름 붙은 병',text:'병마다 이름표가 있다. "소나기", "정오", "늦잠". 보낸 곳을 적는 칸은 모두 비어 있다.'},
  {id:'archive:b',room:'archive',era:'night',gate:'light',x:560,y:240,title:'네 번 접은 쪽지',text:'겉에 "아침에 읽을 것." 첫 줄은 유난히 크다. "미안합니다." 쪽지는 네 번 접혀 있다.'},
  {id:'archive:c',room:'archive',era:'after',gate:'awake',x:250,y:238,title:'번진 명부',text:'이웃 명부의 끝줄에 물이 번졌다. 알아볼 수 있는 건 마지막 한 글자. "…안"'},
  {id:'aqueduct:a',room:'aqueduct',era:'ago',gate:'reach',x:470,y:214,title:'젖은 망토',text:'안개 낀 다리 위로 낡은 망토를 걸친 이웃이 먼저 뛴다. 아이들이 뒤를 따른다.'},
  {id:'aqueduct:b',room:'aqueduct',era:'night',gate:'light',x:520,y:240,title:'반듯한 단면',text:'다리 끝이 반듯하게 떨어져 나갔다. 망치 자국은 오린이 선 쪽에만 있다.'},
  {id:'aqueduct:c',room:'aqueduct',era:'after',gate:'awake',x:762,y:240,title:'떠내려온 보따리',text:'물이 불자 건너편에서 보따리 하나가 떠내려온다. 줄사다리와 마른 빵이 들었다.'},
  {id:'belfry:a',room:'belfry',era:'ago',gate:'reach',x:676,y:84,title:'아침 종 세 번',text:'종은 아침마다 세 번 울렸다. 첫 번째에 잎이 들리고, 세 번째에 창이 열렸다.'},
  {id:'belfry:b',room:'belfry',era:'night',gate:'light',x:350,y:240,title:'스무 번째 종',text:'한밤에 종이 울리자 이웃들이 모였다. 다들 입을 벌리고 있는데, 종소리밖에 들리지 않는다.'},
  {id:'belfry:c',room:'belfry',era:'after',gate:'awake',x:548,y:238,title:'종 밑의 신발',text:'종 아래 신발이 여러 켤레 남아 있다. 가지런하다. 안쪽에 은빛 가루가 묻어 있다.'},
  {id:'canopy:a',room:'canopy',era:'ago',gate:'reach',x:470,y:168,title:'여름의 눈',text:'눈 오는 날이면 이웃들이 온실에 모였다. 유리 위에 쌓인 눈은 여름에도 그대로였다.'},
  {id:'canopy:b',room:'canopy',era:'night',gate:'light',x:740,y:240,title:'잎 하나',text:'세라가 시든 잎을 하나씩 만져 본다. 천장을 지나던 굵은 관은 벌써 끊겨 있다.'},
  {id:'canopy:c',room:'canopy',era:'after',gate:'awake',x:706,y:240,title:'유리에 비친 사람',text:'금빛이 차오르자 유리에 망토를 여민 이웃이 비친다. 웃고 있다. 돌아보면 아무도 없다.'},
  {id:'depths:a',room:'depths',era:'ago',gate:'reach',x:540,y:164,title:'계단에 앉은 사람',text:'바퀴가 돌면 천장의 관이 따뜻해진다. 계단에 앉은 이웃이 묻는다. "저건 어디서 와?"'},
  {id:'depths:b',room:'depths',era:'night',gate:'light',x:500,y:244,title:'축에 꽂은 인장',text:'바퀴가 멎었다. 천장의 관은 잘렸고, 축에는 인장이 단단히 꽂혀 있다.'},
  {id:'depths:c',room:'depths',era:'after',gate:'awake',x:340,y:244,title:'차가운 관',text:'바퀴가 다시 돈다. 전보다 느리다. 천장의 관은 차갑다.'},
];
/** The echoes: who sits in each room, where, and what they say: on the first journey, in the dark of the long
 *  night, and once the room is awake (two lines each: a second word to the keeper who asks again). */
export const ECHOES={
  atrium:{who:'sera',x:440,day:['벌써 일어났니. 더 자도 된다.','창가는 춥다. 이리 와서 서 있어라.'],night:['큰 불을 때야 창이 안 언다. 그래서 밤새 땠지.','열다섯 개를 어디 뒀는지 안 적어 놨다. 잊어버리려고.'],awake:['이 불을 끄기로 한 날이 있었다. 발을 들었지.','들고만 있었다. 다리가 저릴 때까지.']},
  garden:{who:'mir',x:390,day:['수반 둘레 석 자, 금 하나. 장부에 적어 두었어요.','두건이 벌써 딱 맞네요. 심을 땐 헐렁했는데.'],night:['아침마다 여기 이슬이 고였어요. 볕이 내려와서 식는 자리거든요.','한 모금만 남아도 창이 도로 열려요. 닦아도 자꾸 고이더라고요.'],awake:['이끼가 벌써 턱까지 올라왔어요. 빠르네요.','돌망치는 수반 밑에 넣어 뒀어요. 보기 싫어서요.']},
  archive:{who:'mir',x:290,day:['병은 삼백예순다섯 개예요. 하나는 비었고요.','맨 위 칸은 만지지 마세요. 그건 제 거예요.'],night:['먼 정원 열두 곳에서 편지가 왔어요. 우물물이 줄어든다고요.','이웃들한텐 아침에 말하기로 했어요. 얼굴 보면 못 닫을까 봐요.'],awake:['세 통엔 샘 얘기가 있어요. 이 아홉 통은 눈 녹기만 기다린대요.','우물이 마르면 등대부터 비운대요. 열셋 중에 한 곳은 편지도 안 왔고요.']},
  aqueduct:{who:'orin',x:620,day:['다리? 낡아서 내려앉았지. 돌도 늙는다네.','그 망치는 두게. 자루가 헐겁네.'],night:['저 다리가 수로일세. 물레에서 온 물이 저 위로 건넜지.','물길을 끊으면 다리도 끊기네. 그건 알고 있었지.'],awake:['물이 오는군. 이제 저쪽에서도 들리겠지.','듣고 욕이나 한마디 해 주면 좋으련만.']},
  belfry:{who:'taren',x:564,day:['뭐라고? 크게 말해. 이쪽 귀는 안 들려.','종에 금 간 거? 오래 쓰면 다 그래.'],night:['세 번 치면 창이 열려. 아침마다 그랬어.','금이 가면 소리가 달라져. 그럼 창이 못 알아들어.'],awake:['밤이면 종 밑을 맴돌다 가. 신발은 그대로 두고.','이제 들려. 들리는데, 대답을 못 하겠어.']},
  canopy:{who:'sera',x:350,day:['여기선 겨울에도 창을 닦았다. 김이 서려서.','바깥쪽은 손이 안 닿는다. 거긴 늘 얼어 있었지.'],night:['저 위의 눈이 몇 해나 안 녹았는지 아니.','나는 알았다. 창을 닦으니까.'],awake:['이리 와라. 여긴 이제 따뜻하다.','잎에 서리가 앉거든 털어 내라. 문지르지 말고.']},
  depths:{who:'orin',x:862,day:['바퀴가 섰지. 물이 없으니 섰고. 그뿐일세.','젖은 계단 조심하게. 거기 앉던 친구도 한 번 미끄러졌네.'],night:['물레가 물을 푸는 줄 알더군. 푸는 건 맞네.','겨울에도 저 계단은 따뜻했네. 다들 거기 앉았지.'],awake:['도는군. 이번엔 우리 물만으로 도는 걸세.','관만 잘라선 안 멎더군. 장미창을 닫고서야 섰네.']},
};
// (v3.0) the three far keepers: two lines while their lighthouse is dark, two after it burns
Object.assign(ECHOES,{
  salt:{who:'naru',x:1648,day:['여긴 말이 바람에 날아가오. 벽 뒤로 오시오.','심지는 답신 보낼 때 다 썼소. 아깝진 않소.'],night:['여긴 말이 바람에 날아가오. 벽 뒤로 오시오.','심지는 답신 보낼 때 다 썼소. 아깝진 않소.'],awake:['바람이 눕는구려. 이틀은 이러겠소.','들리오? 금 간 종이오. 저 친구, 아직도 치는구려.']},
  snow:{who:'seola',x:176,day:['답신을 보낸 뒤로 화로를 피우지 못했습니다. 앉을 데가 그 돌뿐입니다.','미르는 여전히 글씨를 작게 쓰는지요.'],night:['답신을 보낸 뒤로 화로를 피우지 못했습니다. 앉을 데가 그 돌뿐입니다.','미르는 여전히 글씨를 작게 쓰는지요.'],awake:['쌓이기만 하던 눈인데, 오늘은 소리가 나는군요.','병을 하나 더 드리고 싶은데, 빈 병이 없습니다.']},
  mint:{who:'choa',x:98,day:['잠깐, 거기 밟지 마! 씨앗 있어. …아마도.','안개 때문에 내 손도 안 보여. 불 있지? 있다고 해.'],night:['잠깐, 거기 밟지 마! 씨앗 있어. …아마도.','안개 때문에 내 손도 안 보여. 불 있지? 있다고 해.'],awake:['보인다! 뭐야, 이렇게 좁은 데였어?','미르한테 씨앗 갚는다고 전해 줘. 이자는 없다고.']},
});
/** The words that rise at the beginning and the end of each journey, and the last story (the fourth line of the
 *  truth is the one new thing it tells: the garden was one of many — the design bot's far lighthouses). */
export const LINES={
  // (v3.1, the lore bot: the same story on the surface; read again, there is a crack in every one of them)
  dayPrologue:['땅속 정원에 아침이 오지 않은 지 오래다.','지킴이 넷은 아무 말이 없다.','갈라진 수반 곁에서 *작은 봉오리* 하나가 눈을 뜬다.'],
  // (v5.0, the lore bot) the two seals are home: what wakes the garden is what calls the night down on it
  nightPrologue:['두 인장이 제자리에 놓이자 *작은 불*이 켜졌다.','날갯소리가 불을 쫓아온다. 모은 빛이 *흩어진다*.','꺼진 등불이 *열다섯*. 심지마다 탄 자국이 있다.'],
  nightEpilogue:['열다섯 *작은 불*이 다 켜졌다. 창만 어둡다.','날개들이 유리 아래 매달린다. 아무도 울지 않는다.'],
  truthTitle:'빛이 내려앉은 정원 — 오래된 봉오리의 아침',
  // the far road (v3.0, the lore bot). What the rose window showed was one answer, sent with a last wick: the three
  // gardens that answered first have been dark since.
  farPrologue:['*세 정원*이 불을 흔들어 답했다. 그리고 꺼졌다.','정원 끝을 막던 뿌리가 스르르 풀린다.','등지기가 *작은 불씨*를 품에 넣는다. 앞은 *세 갈래 길*.'],
  farPrologueOpen:['창이 열린 밤, 먼 불 아홉이 꺼졌다. *세 정원*은 아직 깜박인다.','정원 끝을 막던 뿌리가 풀리고, 찬 바람이 들어온다.','등지기가 *불씨*를 품에 넣는다. 앞은 *세 갈래 길*.'],
  farEpilogue:['등지기가 숨을 몰아쉰다. *고향 봉화*에 불이 옮겨붙는다.','뿌리를 따라 불이 번진다. *아홉 등대*가 차례로 눈을 뜬다.'],
  farEpilogueOpen:['등지기가 숨을 몰아쉰다. *고향 봉화*는 꺼지지 않았다.','먼 곳은 여전히 어둡다. 손으로 나른 *불씨* 셋만 빼고.'],
};
// ---- v3.1: the story underneath ------------------------------------------------------------------------------
// The garden's morning was not grown: the rose window, the greenhouse and the wheel drew it down from the world above,
// and the world above grew colder for it. The four keepers closed it themselves, rightly, and told no one: that is
// the one wrong in it. The neighbours, never told why, went after warmth in the dark until they had wings.
/** What each keeper kept back about that night, in their own words: one line under the night's memory of each room.
 *  It opens in the chronicle when that room's echo is at rest (every memory found, every word heard). */
export const UNDER={
  'atrium:b':'"모두 끈다." 서명이 넷이다. 내 이름이 맨 위다.',
  'canopy:b':'관이 끊긴 다음 날, 유리 바깥의 눈이 처음으로 녹았다.',
  'garden:b':'망치가 생각보다 무거웠어요. 소매까지 물이 튀었고요.',
  'archive:b':'우리 아침은 따로 있는 줄 알았어요. 전부 빌린 거더라고요.',
  'aqueduct:b':'사다리를 메고 다리 앞까지 왔더군.',
  'belfry:b':'종이 울리니까 아침인 줄 알고 나왔더라. 모자까지 쓰고.',
  'depths:b':'인장은 빼지 않고 두었네. 종소리에 떨어질 줄은 몰랐지.',
};
/** (v3.4, docs/decisions/0013) the neighbour who asked "why" under Taren's bell and became a moth. He half remembers
 *  his name: he is "이…" until the keeper, who has found all 21 memories, calls him by it (Q7). */
export const IAN={veiled:'이… · 반쯤 잊힌 이웃',named:'이안 · 종 아래서 물었던 이웃'};
/** Before the duel: one line at the first lantern of the night, and the meeting after seven (Q5, D4). */
export const ENCOUNTER={
  firstLantern:'그거 어디서 났어. 다 껐다던데.',
  meet:'너는 대답해 줄 거야? 물어보면 종만 치던데.',
  retreat:'…방금 누가 나 불렀어? 아니지. 장미창 아래로 와.',
  teach:'장미창 아래에선 피하지 마. 다들 피했거든. 차라리 베.',   // (v4.5, the design bot: the duel's one rule is his to say, not the screen's)
  // (the design bot) when the light holds him off in the meeting, and the scrap of cloak he leaves when parried
  light:'또 빛 뒤에 서네. 그 사람들도 그랬는데.',
  scrap:'망토 자락. 청동 가루가 묻었다. 안쪽에 이름을 기웠던 실밥이 남아 있다.',   // (the world bot: a rope reads as Taren the bell-ringer; he stood under the bell)
};
/** The duel under the rose window (Q4): after each layer of cloak he accuses, and the frozen sky above or a keeper
 *  answers. who: 'sky' is told, not spoken. The words show the first time in a night only (Q6). */
export const DUEL={
  start:'대답 들으러 왔어. 이번엔 종도 없잖아.',
  dim:'등불이 한꺼번에 잦아든다. 그는 이제 빛 앞에서 멈추지 않는다.',
  lunge:'끄기로 한 불이라며. 그럼 꺼!',
  layers:[
    {accuse:'하늘이 닫힌 줄만 알았어. 빗장이 안쪽에 있더라.',who:'sky',reply:'유리 바깥으로 눈 녹은 물이 흘러내린다.'},
    {accuse:'종 아래서 물었어. 목이 쉴 때까지.',who:'taren',reply:'…들었어.'},
    {accuse:'불은 열다섯이나 남겨 놓고, 한마디는 안 남겼더라.',who:'sera',reply:'하나만 남기려고 했다. 고를 수가 없었다.'},
  ],
  question:'이름은 됐어. 그럼 네가 말해. 저 창, 열 거야?',
  callName:'등지기가 부른다. "이안."',
  questionNamed:'이안. …그래, 그거였어. 그럼 네가 말해. 저 창, 열 거야?',
};
/** The two answers to the question at the end of the last story. Neither is the right one: each gives and takes. */
export const CHOICE={
  answer:{label:'창을 닫아 둔 채 나눈다',cost:'먼 등대 열둘이 남고, 이웃은 아침 없이 산다',title:'빛을 닫아 둔 정원 — 작은 불씨들의 밤',line:'이웃들 앞에서 창을 닫아 두었다.'},
  open:{label:'장미창을 다시 연다',cost:'이웃은 아침을 되찾고, 먼 등대 아홉이 꺼진다',title:'빛을 다시 연 정원 — 빌려 온 아침의 무게',line:'이웃들 앞에서 창을 열었다. 먼 불 아홉이 꺼졌다.'},
};
/** The last line of the last story, after the answer. */
export const TRUTH_END={answer:'어둠 너머에서 *열두 등대*가 하나씩 켜진다.',open:'볕 속에서 *옛 이웃들*이 제 손을 들여다본다.'};
/** (v3.4, Q7) once the keeper has called him by his name: the last line names him, and one more line follows either answer. */
export const NAMED_END={answer:TRUTH_END.answer,open:'볕 속에서 *이안과 이웃들*이 제 손을 들여다본다.'};
export const NAMED_MORE={answer:'이안은 불 곁에 앉는다. 신발을 찾는 눈치다.',open:'이안은 볕에 서서 창 쪽을 본다. 웃지는 않는다.'};
/** The keepers were not of one mind: Sera (her small fire) and Orin (the bridge he cut) would keep the window shut;
 *  Mir (the confession she never read) and Taren (the questions his bell drowned) would give the neighbours their
 *  morning back. After the answer, the two who would have answered otherwise each say so once, at their echo. */
export const CAMP={sera:'answer',orin:'answer',mir:'open',taren:'open'};
export const DISSENT={
  answer:{mir:'쪽지는 제가 읽을게요. 둘째 줄부터 써야 하지만요.',taren:'종은 내가 깼으니 할 말은 없는데. …좀 춥다.'},
  open:{sera:'위에 또 눈이 쌓이겠구나. 창은 네가 닦아라.',orin:'다리를 도로 놓아야겠군. 마른 우물은 자네가 세게.'},
};
/** A keeper who would have answered otherwise and has not yet said so. */
export const dissentOf=(who,story)=>story.choice&&DISSENT[story.choice][who]&&!story.spoke.includes(who)?DISSENT[story.choice][who]:null;
/** The far road's ending panel (`home`: its first line since v3.9, for one who ran the road home) and what each garden does when its lighthouse burns again. */
export const FAR_ENDING={title:'이어진 불씨',home:'돌아왔을 때 고향 봉화에는 불이 손톱만큼 남아 있었다.',lines:['세 정원에 불이 붙었다. 피리 소리, 눈 녹는 소리, 박하 냄새.','뿌리 너머에서도 하나둘 불이 보인다. 아홉.']};
export const FAR_ENDING_OPEN={title:'꺼지지 않은 셋',home:'돌아왔을 때 고향 봉화에는 불이 손톱만큼 남아 있었다.',last:'먼 아홉은 끝까지 어두웠다. 손으로 나른 셋만 남았다.',lines:['세 정원에 불이 붙었다. 얼마나 갈지는 모른다.','먼 아홉은 끝까지 어두웠다. 손으로 나른 셋만 남았다.']};
/** (v3.4, Q8) where the window was opened again, a far keeper's first line and one line of the mint hill are other. */
export const FAR_OPEN={salt:{day0:'그쪽 창이 열린 날, 여기선 불 아홉이 안 보이게 됐소.'},snow:{day0:'창이 열린 날부터 화로가 두 번 꺼졌습니다. 앉을 데가 그 돌뿐입니다.'},
  mint:{day0:'여기서 보이던 불이 열두 개였는데. 이젠 세다 말아.',awake1:'미르한테 씨앗은 천천히 갚는다고 전해 줘. 땅이 아직 차.'}};
export const FAR_WAKE={salt:'갈대가 일어선다. 소금 냄새가 난다.',snow:'돌 위의 눈부터 녹는다.',mint:'안개가 걷힌다. 언덕이 생각보다 작다.'};
/** (v3.9, docs/decisions/0027; the world bot's words) The way home. [label, title, text] of each message; what he says when
 *  the fire is back, by the answer that was given and by whether his name was called. */
export const HOMEWARD={
  fades:['THE HOME FIRE FADES','고향의 불이 꺼져 간다','밀려난 어둠이 뿌리를 타고 고향으로 갑니다. 그보다 먼저 닿아야 해요.'],
  prompt:'뿌리 길로 서둘러 돌아가기',give:'고향 봉화에 불씨 돌려주기',
  caught:(lamp,why='dark')=>[...(why==='fall'?['THE KEEPER FELL','가시에 쓰러졌다']:why==='cold'?['THE FIRE WENT OUT','불씨가 다 꺼졌다']:['THE DARK CAUGHT UP','어둠이 불씨를 삼켰다']),lamp?'마지막 등불에서 다시.':'길 어귀에서 다시.'],
  ian:story=>['THE ONE WHO KEPT THE LAST SPARK',story.named?'이안':'마지막 불씨를 지킨 이웃',story.choice==='open'
    ?'왔어? 창을 열어도 뿌리 끝은 춥더라. '+(story.named?'불은 내가 봤어. 이름값은 해야지.':'네가 옮긴 불이잖아. 꺼지면 아깝지.')
    :story.named?'늦었어. …불은 안 꺼졌고. 이름값 하느라 한숨도 못 잤어.':'늦었어. 이름은 아직 못 찾았는데, 불은 여기 있어.'],
};
export const FAR_CHAPTER='제5장 · 뿌리 너머 이어진 불씨';
/** One memory in each far garden (found by reaching it; it has no vision: these are other keepers' days). */
export const FAR_MEMORIES=[
  {id:'salt:m',far:true,room:'salt',era:'ago',gate:'reach',x:1312,y:236,title:'피리 한 쌍',text:'나루가 갈대를 둘로 잘라 피리를 깎는다. 하나는 돌벽을 쌓아 준 사람 몫이다.'},
  {id:'snow:m',far:true,room:'snow',era:'ago',gate:'reach',x:892,y:132,title:'눈이 든 병',text:'병에 첫눈을 담아 보내면 봄 이슬이 담겨 돌아왔다. 설아는 그 봄이 어디서 났는지 묻지 않았다.'},
  {id:'mint:m',far:true,room:'mint',era:'ago',gate:'reach',x:350,y:258,title:'빌린 씨앗',text:'초아가 등대 밑에 씨앗을 묻는다. "봄에 갚을게." 그해 봄은 오지 않았다.'},
];
const FAR_IDS=new Set(FAR_MEMORIES.map(m=>m.id));
/** The far road opens when both journeys of the home garden have ended and the question under the rose window has
 *  been answered (v3.4: the road splits by that answer, Q8). */
export const farOpen=story=>story.ended.day&&story.ended.night&&story.truth;
export const MEMORY_TOTAL=MEMORIES.length,FAR_LIGHTS=12;
const IDS=new Set(MEMORIES.map(m=>m.id)),ERA={ago:0,night:1,after:2};
export const defaultStory=()=>({choice:null,spoke:[],memories:[],farMem:[],seen:[],met:[],heard:[],rested:[],owed:[],ended:{day:false,night:false,far:false},turn:0,truth:false,named:false});
/** What a stored chronicle may hold: real memory ids once each, known flags, booleans. `owed` names a journey whose
 *  ending was reached but whose last panel was not shown yet (the page was left during the words before it). */
export function sanitizeStory(raw){
  const s=raw&&typeof raw==='object'?raw:{},e=s.ended&&typeof s.ended==='object'?s.ended:{};
  const memories=[...new Set(Array.isArray(s.memories)?s.memories.filter(id=>IDS.has(id)):[])];
  const seen=[...new Set(Array.isArray(s.seen)?s.seen.filter(k=>typeof k==='string'&&(Object.hasOwn(LINES,k)||SCENES.includes(k)||k==='pane')):[])];   // ('pane', v6.0: a hand was laid on the outer glass; its print stays)
  const met=[...new Set(Array.isArray(s.met)?s.met.filter(k=>typeof k==='string'&&Object.hasOwn(PEOPLE,k)):[])];
  // what an echo has said of a memory (only of one that was found), and the rooms whose echo has said its last word
  // (only a room whose three memories are all found and all spoken of: the last word comes after them)
  const heard=[...new Set(Array.isArray(s.heard)?s.heard.filter(id=>memories.includes(id)):[])];
  const rested=[...new Set(Array.isArray(s.rested)?s.rested.filter(r=>typeof r==='string'&&Object.hasOwn(ECHOES,r)&&'abc'.split('').every(k=>memories.includes(`${r}:${k}`)&&heard.includes(`${r}:${k}`))):[])];
  const ended={day:e.day===true,night:e.night===true,far:e.far===true&&e.day===true&&e.night===true};   // (the far road is only ever walked after both)
  const owed=[...new Set(Array.isArray(s.owed)?s.owed.filter(k=>k==='far'&&ended[k]):[])];
  const farMem=[...new Set(Array.isArray(s.farMem)?s.farMem.filter(id=>FAR_IDS.has(id)):[])];
  // (v3.1) the answer at the end of the last story: a story told before there was a question kept the night the keepers
  // chose. (v3.4) It is given at the end of the duel that ends the long night, whatever has been remembered: the long
  // night is ended in the same breath, so an answer without an ended night was not written by the game.
  const truth=s.truth===true&&ended.night;
  // (v3.4, Q7) the keeper called him by his name: only with all twenty-one memories, and only once he had his answer
  const named=s.named===true&&truth&&memories.length===MEMORY_TOTAL;
  const choice=truth?(s.choice==='open'?'open':'answer'):null;
  const spoke=choice?[...new Set(Array.isArray(s.spoke)?s.spoke.filter(w=>typeof w==='string'&&Object.hasOwn(DISSENT[choice],w)):[])]:[];
  return {turn:Number.isSafeInteger(s.turn)&&s.turn>0?s.turn:0,choice,spoke,memories,farMem,seen,met,heard,rested,owed,ended,truth,named};
}
/** The memories of a room that are there to be found now. ctx: { night, awake (this room has woken), held (shards
 *  carried) }. A memory of that night shows itself only to enough carried light. */
export function memoriesHere(room,ctx,story){
  return MEMORIES.filter(m=>m.room===room&&!story.memories.includes(m.id)&&(
    m.gate==='awake'?ctx.far||ctx.night&&ctx.awake:m.gate==='light'?ctx.far||ctx.night&&ctx.held>=LIGHT_NEEDED:true));
}
/** (v4.6) What Orin says over the channel once its water is back, on the first journey. */
/** (v4.7) ... and Taren under his bell, when the stroke he could not end has been quieted below. */
const QUIET={belfry:['발밑이 조용해졌네. 네가 눌러 줬구나.','나는 그걸 못 했어. 손만 얹으면 되는 건데.']};
const FLOWING={aqueduct:['허, 물소리군. 저 아래 물레를 자네가 돌렸나.','뗏목은 거기 두게. 누가 또 건널지 모르니.']};
/** What an echo says now: on the first journey, in a dark room of the long night, or in a room that is awake. */
export function echoOf(room,ctx){
  const e=ctx.open&&ECHOES_OPEN[room]||ECHOES[room];if(!e)return null;
  const after=ctx.truth&&(ctx.open?AFTER_OPEN_LINES:AFTER_LINES)[room];
  return {who:e.who,name:PEOPLE[e.who],x:e.x,y:FLOOR,lines:after||(ctx.awake?e.awake:ctx.night?e.night:ctx.flow&&FLOWING[room]||ctx.quiet&&QUIET[room]||e.day)};
}
/** (v3.4, Q8) The far keepers where the window was opened: built once, so that the lines an echo is saying keep
 *  their identity (main.js starts an echo over only when its lines change). */
const ECHOES_OPEN=Object.fromEntries(Object.entries(FAR_OPEN).map(([room,o])=>{
  const e=ECHOES[room],first=l=>o.day0?[o.day0,...l.slice(1)]:l;
  return [room,{...e,day:first(e.day),night:first(e.night),awake:o.awake1?[e.awake[0],o.awake1,...e.awake.slice(2)]:e.awake}];
}));
/** (v3.4) The question under the rose window waits for its answer: the duel at the end of the long night asks it. */
export const needsAnswer=story=>!story.truth;
/** All twenty-one memories found and his name not yet called: the keeper can call it (in the duel, or at the beacon
 *  once the question has been answered). */
export const canName=story=>story.memories.length===MEMORY_TOTAL&&!story.named;
/** How many of the twelve far lighthouses answer: one for the first journey, two more for the long night, all at the truth. */
export function farLit(story){return story.truth?(story.choice==='open'?3:FAR_LIGHTS):(story.ended.day?1:0)+(story.ended.night?2:0);}
/** When a memory happened, as the chronicle names it. */
export const ERA_NAME={ago:'오래전',night:'그날 밤',after:'그 후'};
/** The rooms in the order of the seven stars of the crest (the rose window, the chronicle). */
export const STAR_ROOMS=['atrium','canopy','aqueduct','belfry','depths','garden','archive'];
/** What must be done to find a memory, as a mark and a word (never where it is). */
export const GATE_HINT={
  reach:['↟','높은 데 떠 있다.'],
  touch:['·','길 위에 떠 있다.'],
  light:['✧',`빛 조각이 ${LIGHT_NEEDED}개는 있는 밤에만 보인다.`],
  awake:['◌','방의 등불이 다 켜진 밤에만 보인다.'],
};
/** The chronicle as it is read: chapters, their rooms in order, each room's three memories in the order they happened. */
export function chronicle(story){
  return [...homeChapters(story),...(farOpen(story)?[{id:'far',name:FAR_CHAPTER,entries:FAR_MEMORIES.map(m=>({id:m.id,roomId:m.room,room:FAR[m.room].name,era:m.era,title:m.title,text:m.text,gate:m.gate,found:story.farMem.includes(m.id),far:true}))}]:[])];
}
function homeChapters(story){
  return CHAPTERS.map(c=>({id:c.id,name:c.name,entries:c.rooms.flatMap(room=>MEMORIES.filter(m=>m.room===room).sort((a,b)=>ERA[a.era]-ERA[b.era]).map(m=>({id:m.id,roomId:room,room:ROOMS[room].name,era:m.era,title:m.title,text:m.text,gate:m.gate,found:story.memories.includes(m.id)})))}));
}

// ---- v2.9: the living memory. A memory is no longer only its title: the room shows it for a moment (a vision), and
// the echo of that room has something to say of it afterwards. Every sentence and every vision's content is the
// world bot's; where the figures stand is chosen here, beside the keeper who has just taken the memory.
/** What the room's echo says of a memory once it is found (said once, before anything else it would say). */
export const REMARKS={
  'atrium:a':'그 의자, 치우려다 말았다.',
  'atrium:b':'서쪽 끝 등대에 가 봤다. 불이 없으니 벌레도 없더라.',
  'atrium:c':'정은 옆에 뒀다. 그 자리는 오래 비었구나.',
  'garden:a':'그분은 싹도 안 들고 왔어요. 줄 서는 게 좋대요.',
  'garden:b':'남은 한 모금은 씨앗이 마셨어요. 흙은 두 번 덮었고요.',
  'garden:c':'거기 앉혀 놓고 글씨를 가르쳤어요. 그런데 이름이… 뭐였죠.',
  'archive:a':'"늦잠"은 제 거예요. 딱 한 번이었어요.',
  'archive:b':'첫 줄만 세 번 고쳐 썼어요.',
  'archive:c':'새로 적어야 하는데, 물어볼 데가 없어요.',
  'aqueduct:a':'꼭 뛰더군. 미끄럽다고 그렇게 말했는데.',
  'aqueduct:b':'결대로 치면 한 번에 떨어지네. 세 번 쳤지.',
  'aqueduct:c':'그 사다리, 내가 만들어 준 걸세.',
  'belfry:a':'세 번째는 살살 쳤어. 늦잠 자는 녀석이 있어서.',
  'belfry:b':'망치로는 안 깨지더라. 스무 번째 종에 겨우 금이 갔어.',
  'belfry:c':'안 치웠어. 찾으러 올까 봐.',
  'canopy:a':'아이들이 저 눈을 먹어 보고 싶어 했다. 안 된다고 했지.',
  'canopy:b':'하나는 아직 푸르더구나. 가위는 도로 넣었다.',
  'canopy:c':'나도 봤다. 돌아보진 않았다.',
  'depths:a':'그 친구, 대답을 안 해 주면 이틀이고 앉아 있었네.',
  'depths:b':'톱이 두 개 나갔지. 잘 만든 관이었네.',
  'depths:c':'전에는 저 관에 손을 대면 데었네.',
};
/** The echo's last word, once all three memories of its room are found. After it the echo is at rest. */
export const CLOSING={
  atrium:'나는 좀 자야겠다. 창은 네가 알아서 해라.',
  garden:'장부는 두고 갈게요. 빈 칸이 많아요.',
  archive:'맨 위 칸 병은 가져갈게요. 이제 좀 자려고요.',
  aqueduct:'망치는 여기 두네. 쐐기부터 박고 쓰게.',
  belfry:'귀가 안 울려. …바람 소리가 이랬구나.',
  canopy:'창은 안쪽만 닦으면 된다. 그거면 된다.',
  depths:'계단 한 칸은 비워 두게. 앉을 사람이 있네.',
};
/**
 * What a vision shows. cast: who stands in it, each [who, x, footY, act] with who a keeper ('sera' | 'mir' | 'orin' |
 * 'taren') or one of the garden's people ('folk' | 'elder' | 'child'), and act 'stand' | 'raise' (an arm lifted) |
 * 'walk' (a few steps and back); a fifth entry 'far' sets the figure on the wall plane, small, behind the glass (its
 * x and footY are then that plane's). event: the room's own waking is seen for as long as the vision lasts (the rose
 * window's rays, the basin running over, the jars, the fall, the bell, the wheel, the greenhouse's light). marks: what
 * else is seen, from 'rise' (light rising from the floor), 'embers' (sparks scattering from a raised hand), 'drops'
 * (water falling), 'ring' (a ring of light opening), 'close' (a ring of light drawing shut), 'beam' (a shaft of light
 * upward), 'fall' (a shaft coming down), 'cut' (a shaft that breaks off). light: the colour the room's light turns
 * to, and dim: whether it sinks (a memory of that night) instead of rising. spot: where the vision can be seen again,
 * when its first figure stands where the keeper cannot (on the old bridge, behind the glass). A memory of "after" shows no waking of its
 * own: the room woke a moment ago, before the keeper's eyes (the design bot).
 */
export const VISIONS={
  'atrium:a':{cast:[['sera',516,192,'raise']],event:true,marks:['rise'],light:0x6f8fd0},
  'atrium:b':{cast:[['sera',332,FLOOR,'raise']],marks:['embers','beam'],light:0xe8a060,dim:true},
  'atrium:c':{cast:[['sera',606,FLOOR,'stand']],marks:['ring'],light:0xffe6ad},
  'garden:a':{cast:[['folk',344,FLOOR,'raise'],['worker',510,FLOOR,'raise']],event:true,marks:['drops'],light:0xf0e0b0},
  'garden:b':{cast:[['mir',868,FLOOR,'raise']],marks:['embers'],light:0x6a7cc0,dim:true},
  'garden:c':{cast:[['folk',310,FLOOR,'stand'],['child',327,FLOOR,'stand']],marks:['rise'],light:0xd8eea0},
  'archive:a':{cast:[['mir',112,FLOOR,'walk']],event:true,marks:['rise'],light:0xc8e8e0},
  'archive:b':{cast:[['mir',530,FLOOR,'raise']],marks:['close'],light:0x8088a8,dim:true},
  'archive:c':{cast:[['mir',172,FLOOR,'stand']],marks:['rise'],light:0xf0c070},
  'aqueduct:a':{cast:[['worker',520,118,'walk'],['child',552,118,'walk']],event:true,marks:['drops'],light:0x9fd0c8,spot:[528,FLOOR]},
  'aqueduct:b':{cast:[['orin',514,118,'raise']],marks:['embers','cut'],light:0x7088a0,dim:true,spot:[548,FLOOR]},
  'aqueduct:c':{cast:[['orin',800,FLOOR,'raise']],marks:['ring'],light:0xb8ecec},
  'belfry:a':{cast:[['taren',652,FLOOR,'raise']],event:true,marks:['rise'],light:0xf0d8a0},
  'belfry:b':{cast:[['taren',300,FLOOR,'raise']],event:true,marks:['embers'],light:0xc07850,dim:true},
  'belfry:c':{cast:[['taren',624,FLOOR,'stand']],marks:['ring'],light:0xe8e0c0},
  'canopy:a':{cast:[['folk',530,FLOOR,'stand'],['child',552,FLOOR,'stand'],['elder',574,FLOOR,'stand']],event:true,marks:['rise'],light:0xe0f0a8},
  'canopy:b':{cast:[['sera',778,FLOOR,'raise']],marks:['embers'],light:0x88a8e0,dim:true},
  'canopy:c':{cast:[['far',664,258,'stand','far'],['far',690,258,'stand','far']],marks:['fall'],light:0xffdc90,spot:[722,FLOOR]},
  'depths:a':{cast:[['orin',512,FLOOR,'raise']],event:true,marks:['rise'],light:0x80d8c8},
  'depths:b':{cast:[['orin',546,FLOOR,'raise']],marks:['close'],light:0x5068a0,dim:true},
  'depths:c':{cast:[['orin',296,FLOOR,'walk']],marks:['beam'],light:0xc8f0c0},
};
/** How long a vision lasts (the design bot: two beats of a figure's gesture, and over before the memory's title is),
 *  and how long its light takes to come and to go. */
export const VISION_SECONDS=3,VISION_IN=.4,VISION_OUT=.6;
/** What the echo of a room says next: of a memory that was found and not yet spoken of (the one found last first: an
 *  answer to what the keeper has just done, the design bot), then its last word once all three are found, else nothing
 *  (it speaks as it always did). */
export function echoWord(room,story){
  for(let i=story.memories.length-1;i>=0;i--){const id=story.memories[i];if(id.startsWith(room+':')&&!story.heard.includes(id))return {kind:'remark',id,line:REMARKS[id]};}
  if(CLOSING[room]&&MEMORIES.every(m=>m.room!==room||story.memories.includes(m.id))&&!story.rested.includes(room))return {kind:'closing',room,line:CLOSING[room]};   // (a far garden's echo has no last word)
  return null;
}
/**
 * Where a memory that was found can be seen again: beside the first of the figures that linger from it (they stand
 * clear of the echo, the doors and the resting light by the art bot's rules, so the place is its own), or the place
 * the vision names when that figure stands where no keeper can. [x, y of the surface].
 */
export function replaySpot(m){const v=VISIONS[m.id];return v.spot||[v.cast[0][1],v.cast[0][2]];}

// ---- v2.10: the last story is a scene, and the world after it. Every name and sentence is the world bot's.
/** The twelve far lighthouses that answer: other gardens, each of which grew one thing (in the order they light). */
export const FAR_GARDENS=[
  ['소금바람 뜰','짭짤한 바닷바람 냄새를 기르던 곳'],['첫눈의 마당','녹지 않는 첫눈의 서늘함을 기르던 곳'],['박하 언덕','숨을 틔우는 박하 향기를 기르던 곳'],
  ['모래시계 골','고운 모래 흐르는 소리를 기르던 곳'],['살구 과수원','잘 익은 살구의 단맛을 기르던 곳'],['솜털 풀밭','맨발에 닿는 보드라운 풀을 기르던 곳'],
  ['풀벌레 둔덕','초가을 밤의 풀벌레 소리를 기르던 곳'],['군밤 화로터','화롯가처럼 고소한 흙내를 기르던 곳'],['갈대 마루','바람에 스치는 마른 잎 소리를 기르던 곳'],
  ['꿀풀 골짜기','혀끝에 감도는 야생 꿀을 기르던 곳'],['따뜻한 돌밭','낮볕이 스민 둥근 자갈을 기르던 곳'],['매화 서리터','늦겨울 찬 공기 속 매향을 기르던 곳'],
];
/** What each echo says once the last story is told (then, asked again, what it said in the woken room). */
const AFTER={
  atrium:'저 불 보이니. 답장이다. 열두 통이나 왔구나.',
  garden:'꽃이 피었네요. 장부에 적으려다 그냥 봤어요.',
  archive:'먼 정원 이름을 적고 있어요. 이번엔 보낸 곳부터요.',
  aqueduct:'발소리가 나는군. 다들 여전히 뛰네.',
  belfry:'아침에 세 번 쳤어. 세 번째는 살살.',
  canopy:'바깥 유리가 젖었다. 눈이 녹나 보다.',
  depths:'느려도 도네. 저쪽 뿌리까지 가려면 한 계절은 걸리겠군.',
};
const AFTER_OPEN={
  atrium:'밝구나. …몇이나 꺼졌는지 세고 있었다.',
  garden:'이슬이 고여요. 어디서 왔는지 이번엔 적었어요.',
  archive:'먼 정원 이름은 연필로 적어 뒀어요.',
  aqueduct:'발소리가 돌아왔군. 위쪽 물소리는 줄었고.',
  belfry:'종을 쳤더니 다들 내다보더라. 묻기 전에 내가 먼저 말했어.',
  canopy:'바깥에 눈이 온다. 안은 이렇게 따뜻한데.',
  depths:'잘린 관 끝으로 볕이 내려오네. 바퀴는 안 만지기로 했네.',
};
const AFTER_LINES=Object.fromEntries(Object.entries(AFTER).map(([room,line])=>[room,[line,...ECHOES[room].awake]]));
const AFTER_OPEN_LINES=Object.fromEntries(Object.entries(AFTER_OPEN).map(([room,line])=>[room,[line,...ECHOES[room].awake]]));
export {AFTER,AFTER_OPEN};
/** What the old neighbours, who were the moths, say by the beacon once they have come home. */
// (v3.1, the lore bot) what the old neighbours say once they know: where the window was left shut, and where it was opened
export const NEIGHBOURS=['화 안 났어요. 한 이틀 있다가 낼 거예요.','불이 작네요. 붙어 앉으면 되죠, 뭐.','저쪽에서도 켰다면서요. 손 한번 흔들어 볼까.'];
export const NEIGHBOURS_OPEN=['눈부셔라. …모자를 어디 뒀더라.','볕이 이렇게 셌나. 빨래부터 널어야겠어요.','창 너머가 너무 조용하지 않아요?'];
/** What belongs to one journey (the answer, what was said on it, which hours ended) is taken only from the newer `turn`:
 *  a window left behind by a restart must not write the old journey's answer back into the new one (Gemini). */
/** (v5.5) What was seen of the scenes stays seen: they are not told twice, in a new journey either. */
const NEW_TURN={choice:null,spoke:[],owed:[],ended:{},truth:false,named:false};
export const joinStories=(x,y,shown=new Set())=>{const turn=Math.max(x.turn||0,y.turn||0),of=s=>(s.turn||0)===turn?s:{...s,...NEW_TURN},a=of(x),b=of(y);return sanitizeStory({turn,choice:a.choice||b.choice,spoke:[...a.spoke,...b.spoke],farMem:[...a.farMem,...b.farMem],memories:[...a.memories,...b.memories],seen:[...a.seen,...b.seen],met:[...a.met,...b.met],heard:[...a.heard,...b.heard],rested:[...a.rested,...b.rested],owed:[...a.owed,...b.owed].filter(k=>!shown.has(k)),ended:{day:a.ended.day||b.ended.day,night:a.ended.night||b.ended.night,far:a.ended.far||b.ended.far},truth:a.truth||b.truth,named:a.named||b.named});};
