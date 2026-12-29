// World units are art pixels. Every visible solid is also collision geometry.
export const ROOM_HEIGHT = 320;
export const FLOOR = 272;
const floor = (x,w,y=FLOOR) => ({x,y,w,h:ROOM_HEIGHT-y,kind:'ground'});
const ledge = (x,y,w) => ({x:Math.round(x/8)*8,y:Math.round(y/8)*8,w:Math.round(w/8)*8,h:8,kind:'ledge',oneWay:true});
// (v3.6, docs/decisions/0024) The ways out of a room are its own edges, not doors: walk off the west or east side, drop
// through a hole of the floor, leap up through a shaft. `land` is where a keeper who comes back through it stands:
// [x of the body's middle, y of the ground]. `at` is the span of x of a hole or a shaft, `top` the height the feet pass.
/** (v3.7) Living rock: solid from every side, for the walls and roofs of the deep rooms. */
const mass = (x,y,w,h) => ({x,y,w,h,kind:'mass'});
// (v5.0, docs/decisions/0041) `dawn`: the three ways to the far gardens. They are there from the first hour, held shut by
// roots, and give way when the long night is over.
/** (v6.8) Bars: they stop a body and no light. */
const bars = (x,y,w,h) => ({x,y,w,h,kind:'mass',see:true});
const west = (to,label,more={}) => ({side:'left',x:0,y:FLOOR,to,label,land:[32,FLOOR],...more});
const east = (to,label,more={}) => ({side:'right',x:0,y:FLOOR,to,label,land:null,...more});          // (x and land: from the room's width, below)
const down = (at,to,label,land,more={}) => ({side:'down',x:(at[0]+at[1])/2,y:ROOM_HEIGHT,at,to,label,land,...more});
const up = (at,top,to,label,land,more={}) => ({side:'up',x:(at[0]+at[1])/2,y:top,at,top,to,label,land,...more});
export const ROOMS = {
  atrium: {name:'고요한 등대',english:'THE QUIET ATRIUM',width:960,seed:11,theme:'atrium',map:[2,1],spawn:[390,254],
    platforms:[floor(0,960),ledge(192,232,72),ledge(690,232,80),ledge(748,192,56)],
    doors:[west('garden','이끼 묘상'),east('aqueduct','마른 수로'),up([440,528],152,'canopy','유리 온실',[484,192],{requires:'double'})],
    checkpoint:[378,272],beacon:[500,272],gems:[[220,218]],enemies:[],
    lore:[{x:588,y:272,text:'두 인장이 떠난 날부터 등대는 아침을 잊었어요. 서쪽에서는 아직 바람 소리가 나요.'}],
    elevatedGate:{x:440,y:192,w:88,h:8},
  },
  garden: {name:'이끼 묘상',english:'THE MOSSBOUND GARDEN',width:960,seed:23,theme:'garden',map:[1,1],spawn:[880,254],
    platforms:[floor(0,440),floor(496,464),ledge(168,232,80),ledge(312,200,64),ledge(640,232,64),ledge(760,200,88)],
    doors:[west('archive','이슬 저장고'),east('atrium','고요한 등대'),down([440,496],'depths','잠긴 저수조',[376,272])],
    checkpoint:[812,272],gems:[[190,217],[338,185],[666,217]],enemies:[{x:570,y:272,min:520,max:730},{x:160,y:272,min:136,max:268}],
    lore:[{x:716,y:272,text:'서쪽 저장고의 바람은 아무도 부르지 않아 잠들었어요. 예전에는 끊어진 길마다 먼저 건너가 있었대요.'}],
  },
  archive: {name:'이슬 저장고',english:'THE DEW ARCHIVE',width:800,seed:37,theme:'archive',map:[0,1],spawn:[730,254],
    // the stacks: three steps up from the east floor; the far shelf (16..96) is 144 px away and wants the dash the relic below gives
    platforms:[floor(0,368),floor(416,384),ledge(424,240,104),ledge(336,208,72),ledge(240,176,80),ledge(16,176,80)],lamps:[[120,208],[600,208]],
    doors:[east('garden','이끼 묘상'),down([368,416],'cellar','묵은 뿌리 움',[304,272])],checkpoint:[664,272],upgrade:{id:'dash',x:210,y:272,name:'바람의 걸음',label:'ABILITY DISCOVERED',text:'{dash}'},
    gems:[[72,160],[280,160],[472,224],[352,192],[168,160],[700,176]],enemies:[{x:510,y:272,min:440,max:580}],lore:[],
  },
  aqueduct: {name:'마른 수로',english:'THE BROKEN AQUEDUCT',width:1120,seed:43,theme:'aqueduct',map:[3,1],spawn:[52,254],
    platforms:[floor(0,344),floor(496,520),floor(1064,56),ledge(172,232,64),ledge(656,232,72),ledge(808,200,64),ledge(936,232,64)],
    doors:[west('atrium','고요한 등대'),east('belfry','뿌리 종탑'),down([1016,1064],'culvert','숨은 지하 물길',[950,272])],
    checkpoint:[564,272],gems:[[198,217]],enemies:[{x:770,y:272,min:700,max:826,kind:'skim'}],
    lore:[{x:278,y:272,text:'물이 끊긴 뒤에도 이 길을 건너던 이들이 있었어요. 뛰어오르고, 남은 거리는 바람에게 맡겼대요.'}],gateHint:[310,272,'dash'],
  },
  belfry: {name:'뿌리 종탑',english:'THE ROOT BELFRY',width:800,seed:59,theme:'belfry',map:[4,1],spawn:[52,254],
    // the belfry: two steps to the east floor and the relic; with the wings the keeper climbs back over the bell to a hidden loft
    platforms:[floor(0,456),floor(504,296),ledge(392,240,88),ledge(480,208,80),ledge(528,144,96),ledge(416,112,88),ledge(312,112,80)],lamps:[[368,208],[712,216]],
    doors:[west('aqueduct','마른 수로'),down([456,504],'bellroot','메아리 뿌리굴',[392,272]),up([312,392],40,'windnest','바람 둥지',[440,112],{requires:'glide',shortcut:'leaf',day:true})],checkpoint:[108,272],upgrade:{id:'double',x:548,y:272,name:'새벽의 날개',label:'ABILITY DISCOVERED',text:'공중에서 {jump}'},
    gems:[[416,224],[520,192],[344,96],[592,128],[180,176],[660,176]],enemies:[{x:214,y:272,min:214,max:214,kind:'hang',hang:104}],lore:[],
  },
  canopy: {name:'유리 온실',english:'THE GLASS CANOPY',width:880,seed:67,theme:'canopy',map:[2,0],spawn:[52,254],
    // the greenhouse: over the top and across (a dash from the second step), back along the floor; a low shelf hides past the way home
    platforms:[floor(0,384),floor(504,376),ledge(168,232,96),ledge(272,200,112),ledge(512,232,80),ledge(584,200,80),ledge(704,152,128),ledge(832,184,48)],lamps:[[144,208],[680,208]],
    // (v4.0, docs/decisions/0028) the seal that lay on the top ledge was borne up through the broken roof; its stone says so
    doors:[down([384,504],'atrium','고요한 등대',[320,272]),up([712,800],76,'glassroof','유리 속지붕',[684,272],{requires:'double',day:true})],checkpoint:[104,272],pedestal:[758,152],
    gems:[[192,216],[320,184],[856,168],[444,188],[548,216],[624,184],[768,136]],enemies:[{x:480,y:218,min:376,max:690,fly:true}],
    lore:[{x:758,y:152,text:'세라가 빚은 잎의 인장은 마지막 온기에 실려 위로 떠올랐어요. 이 받침은 아직 따뜻한 쪽을 올려다봐요.',after:'잎의 인장이 놓여 있던 자리예요. 시든 잎 사이로 따뜻한 숨결이 다시 돌아와요.',of:'leaf'}],shortcut:[812,152,'atrium','leaf'],
  },
  depths: {name:'잠긴 저수조',english:'THE SUBMERGED RESERVOIR',width:960,seed:79,theme:'depths',map:[1,2],spawn:[52,254],
    platforms:[floor(0,560),floor(624,336),ledge(176,216,96),ledge(392,176,96),ledge(648,216,96),ledge(792,160,96)],
    doors:[west('cellar','묵은 뿌리 움'),east('culvert','숨은 지하 물길',{shortcut:'tide'}),down([560,624],'echoheart','깊은 울림터',[440,272],{crack:0}),up([392,488],104,'garden','이끼 묘상',[344,272],{requires:'double'})],
    checkpoint:[112,272],pedestal:[836,160],gems:[],
    enemies:[{x:716,y:272,min:690,max:744},{x:800,y:212,min:745,max:840,fly:true}],
    // (v3.7, docs/decisions/0025) the seal that stood on this ledge sank; its stone says where
    lore:[{x:836,y:160,text:'축에 끼워 둔 물결의 인장은 종이 울던 밤 아래로 가라앉았어요. 그 뒤로 물레는 한 번도 돌지 않았대요.',after:'물결의 인장이 놓여 있던 자리예요. 멈춘 물이 다시 당신을 따라 흘러요.',of:'tide'}],shortcut:[880,160,'atrium','tide'],
  },
};
/** (v3.6) The root ways under the garden: what the holes of the upper rooms lead to. They are ways, not gardens: no
 *  memory and no echo, so the seven rooms and the twenty-one memories of the story stay what they are. (v5.0) One lantern
 *  hangs in each of the three that are open at night: the beacon asks for fifteen, and eighteen hang. Every one can be climbed out of with a plain jump. The stairs are the map bot's. */
const stairs=(x,step)=>[232,192,152,112,72].map((y,i)=>ledge(x+step*i,y,96));
export const PATHS = {
  cellar: {name:'묵은 뿌리 움',english:'THE OLD ROOT CELLAR',width:800,seed:131,theme:'cellar',path:true,map:[0,2],spawn:[772,254],
    platforms:[floor(0,216),floor(272,528),...stairs(448,40)],
    doors:[east('depths','잠긴 저수조'),down([216,272],'seedroot','깊은 씨앗굴',[330,272],{crack:0}),up([608,704],40,'archive','이슬 저장고',[392,272])],
    checkpoint:[312,272],gems:[],enemies:[{x:600,y:272,min:544,max:650,kind:'mole'}],
    lore:[{x:112,y:272,text:'일곱 방 밖의 뿌리 움이에요. 누군가 등불 하나를 여기까지 들고 내려와 걸어 두었어요.'}],lamps:[[404,208]],
    nightLore:{x:112,y:FLOOR,text:'위에서 켠 불빛이 흙틈으로 스며요. 긴 밤에도 뿌리 길은 빛을 기억해요.'}},
  culvert: {name:'숨은 지하 물길',english:'THE HIDDEN CONDUIT',width:1600,seed:149,theme:'culvert',path:true,map:[2,2],span:2,spawn:[1059,254],
    // (v6.3, docs/decisions/0064: the room's question lies in the west, where nothing did: the bed there, a shard in it, and the wheel beyond)
    // (its hole lies past the aqueduct's own gate of thorns, so whoever falls here has the wind's step: the design bot)
    platforms:[floor(0,216),floor(368,216),floor(640,640),floor(1432,168),ledge(376,232,96),...stairs(640,40)],
    doors:[west('depths','잠긴 저수조',{shortcut:'tide'}),east('bellroot','메아리 뿌리굴'),down([584,640],'deepdrain','깊은 돌수로',[544,272],{crack:0}),up([800,896],40,'aqueduct','마른 수로',[1056,272])],
    checkpoint:[968,272],gems:[],enemies:[{x:780,y:272,min:690,max:870,kind:'skim'},{x:1190,y:272,min:1160,max:1216,kind:'skim'},{x:560,y:190,min:500,max:600,fly:true}],
    lore:[{x:1136,y:272,text:'등불 하나로 이어진 긴 물길이에요. 물이 떠난 자리에는 가시가 먼저 들어와 살았어요.'}],lamps:[[1216,208]],
    nightLore:{x:1136,y:FLOOR,text:'위의 불빛이 늘수록, 마른 물길의 깊은 곳도 훤해져요.'}},
  bellroot: {name:'메아리 뿌리굴',english:'THE ECHO ROOT HOLLOW',width:800,seed:163,theme:'bellroot',path:true,map:[4,2],spawn:[475,254],
    platforms:[floor(0,280),floor(336,464),...stairs(344,-40)],
    doors:[west('culvert','숨은 지하 물길'),down([280,336],'bellpit','청동 뿌리터',[392,272],{day:true}),up([184,280],40,'belfry','뿌리 종탑',[480,272])],
    checkpoint:[552,272],gems:[],enemies:[{x:160,y:272,min:160,max:160,kind:'hang',hang:104},{x:690,y:206,min:640,max:750,fly:true}],
    lore:[{x:728,y:272,text:'타렌은 마지막 한 번을 너무 세게 쳤어요. 그 소리는 멎지 않고, 뿌리를 타고 아래로 내려갔어요.'}],lamps:[[632,208]],
    nightLore:{x:728,y:FLOOR,text:'일곱 방의 불빛이 종탑 아래까지 닿아요. 침묵하던 뿌리굴도 서서히 밝아 와요.'}},
};
/** (v3.7, docs/decisions/0025) The deep: four rooms under the ways, of the first journey alone. The bell pit teaches the
 *  stomp, the stoneway asks for it, the chime bed holds the tide's seal, the seed hollow is a way one may choose. The
 *  names are the world bot's. `mass` is rock, `cracks` are the slabs a stomp breaks [x, y, w, h], `bell` where the
 *  cracked toll stands [x, y of the ground], which holds the seal until it is quieted. */
export const DEEP = {
  bellpit: {name:'청동 뿌리터',english:'THE BRONZE ROOTBED',width:800,seed:181,theme:'bellpit',map:[4,3],spawn:[395,254],
    // (the terrace is a double jump over the floor: whoever has no wings yet climbs back up the stairs)
    platforms:[floor(0,800),mass(0,0,24,216),mass(24,184,48,32),mass(24,216,32,16),mass(120,184,112,16),mass(232,184,16,88),ledge(456,232,80),ledge(560,192,72),ledge(664,152,80),ledge(568,112,72),ledge(656,72,96)],cracks:[[72,184,48,32]],
    doors:[west('deepdrain','깊은 돌수로'),up([656,752],40,'bellroot','메아리 뿌리굴',[400,272])],
    // (v4.8) the tunnel under the terrace is where a plate is first rung: its vein goes to the one thing in the way
    works:{plates:[{x:176,y:272,line:[[176,282],[48,282],[48,250]]}],shutters:[{x:40,y:232,w:16,h:40,rung:[0],keep:2.4,back:-1}]},
    checkpoint:[332,272],lone:[552,272],upgrade:{id:'stomp',needs:'double',asleep:['잠든 종 파편 살펴보기','NOT YET AWAKE','파편은 아직 잠들어 있어요','아직 하늘을 디뎌 본 적 없는 발소리에는 답하지 않아요.'],x:184,y:184,name:'울림 내려찍기',label:'ABILITY DISCOVERED',text:'공중에서 {stomp}'},gems:[],enemies:[],
    lore:[{x:752,y:272,text:'타렌의 맑은 울림이 흐르던 뿌리 줄기가, 청동 조각과 함께 아직 이 바닥 아래 잠들어 있어요.'}]},
  deepdrain: {name:'깊은 돌수로',english:'THE DEEP STONEWAY',width:1600,seed:191,theme:'deepdrain',map:[2,3],span:2,spawn:[1555,254],
    // (v4.8, docs/decisions/0038) two questions. The east: a stomp on the plate sends a ring west, and stones stand up behind it
    // one after another to the height of the wall: one runs with one's own sound. The west asks for all three. The gate over
    // the rock answers to a pinwheel and a ring at once; the flower before it opens only from above, from the long ledge, and
    // the bell's stroke, quicker here, shuts it before one is back from the plate: unless the ring meets the stroke
    platforms:[floor(0,1600),mass(120,0,24,216),mass(144,128,48,24),mass(240,128,64,24),mass(288,152,16,120),mass(288,0,16,88),ledge(192,208,48),
      ledge(456,120,184),ledge(712,208,112),ledge(872,144,64),ledge(784,80,88),ledge(1064,216,56),ledge(1000,160,56),ledge(1072,112,64),mass(1136,80,16,192),mass(1136,0,16,40)],cracks:[[192,128,48,24]],
    works:{plates:[{x:1488,y:272,line:[[1488,282],[1144,282],[1144,76]]},{x:664,y:272,line:[[664,282],[664,306],[632,306],[632,132],[520,132],[520,282],[296,282],[296,84]],back:[[664,282],[880,282]]}],
      stones:[[1424,232],[1360,192],[1296,152],[1224,112]],stand:1.8,stays:'deepdrain:0',
      vanes:[[470,250,3.4]],buds:[[376,184]],tremor:{at:2.1,period:4,eased:5},full:'deepdrain:1',steady:true,
      shutters:[{x:1136,y:40,w:16,h:40,rung:[0],keep:2,back:-1},{x:288,y:88,w:16,h:40,by:[0],rung:[1],keep:1.8,back:-1}]},
    doors:[west('echoheart','깊은 울림터'),east('bellpit','청동 뿌리터'),up([784,872],40,'culvert','숨은 지하 물길',[980,272])],
    checkpoint:[1032,272],calm:[[-99,752]],gems:[],enemies:[{x:840,y:272,min:792,max:876,kind:'shell'}],
    lore:[{x:1534,y:272,text:'맑은 소리가 돌수로를 지나갈 때면, 뿌리가 돌을 들어 올리고 거친 떨림도 숨을 고르곤 했대요.'},{x:980,y:272,text:'돌등벌레는 바위 같은 등을 믿고 잠을 자요. 배를 보인 건 땅이 크게 울린 날뿐이었대요.'}]},
  echoheart: {name:'깊은 울림터',english:'THE SUNKEN CHIMEBED',width:960,seed:197,theme:'echoheart',map:[1,3],spawn:[915,254],
    platforms:[floor(0,960),ledge(168,216,64),ledge(272,152,64),ledge(144,88,88)],
    // (v3.8) who falls in from the reservoir lands beside the bell's ground, not in it
    doors:[west('seedroot','깊은 씨앗굴'),east('deepdrain','깊은 돌수로'),up([144,232],40,'depths','잠긴 저수조',[360,272])],
    checkpoint:[888,272],seal:{id:'tide',x:504,y:272,name:'물결의 인장',text:'깊은 곳에서 큰 수차가 낮게 울며 깨어나요. 멀리서 수문 하나가 열리는 소리가 났어요.'},shortcut:[560,272,'atrium','tide'],
    // (v3.8, docs/decisions/0026) the cracked toll stands before the seal: bell.js has its ground and its rules
    bell:[620,272],gems:[],enemies:[],
    lore:[{x:930,y:272,text:'너무 세게 울린 종은 스스로 멎지 못해요. 그런 날이면 종지기는 종 위에 손을 얹어 주었대요.'}]},
  seedroot: {name:'깊은 씨앗굴',english:'THE DEEP SEEDHOLLOW',width:800,seed:211,theme:'seedroot',map:[0,3],spawn:[755,254],
    // (v4.8) the nook of the heart opens only to two rings that come to it together: one goes the long way, under the roof
    platforms:[floor(0,800),mass(16,200,40,24),mass(104,200,48,24),mass(136,224,16,48),mass(136,0,16,160),ledge(592,216,72),ledge(224,152,64),ledge(304,208,56),ledge(208,104,88)],cracks:[[56,200,48,24]],
    works:{plates:[{x:712,y:272,line:[[712,282],[696,306],[784,306],[784,44],[640,44],[592,96],[520,96],[472,36],[344,36],[296,76],[200,76],[144,44],[144,160]]},{x:256,y:152,line:[[256,160],[208,166],[160,210],[144,200]]}],
      shutters:[{x:136,y:160,w:16,h:40,rung:[0,1],keep:.4,latch:1.8,back:-1}]},
    doors:[east('echoheart','깊은 울림터'),up([208,296],40,'cellar','묵은 뿌리 움',[448,272])],
    checkpoint:[752,272],upgrade:{id:'heart',x:76,y:272,name:'뿌리 심장',label:'A HEART OF THE ROOTS',text:'가장 깊은 씨앗이 당신과 함께 뛰어요.'},gems:[],
    enemies:[{x:632,y:216,min:632,max:632,kind:'pod'}],
    lore:[{x:552,y:272,text:'봄마다 숨겨 둔 가장 튼튼한 씨앗은, 두 갈래 뿌리의 울림이 한자리에서 어우러질 때만 문을 열었대요.'}]},
};
for(const r of Object.values(DEEP)){r.path=true;r.deep=true;r.lamps=[];r.gloom=0;}
/** (v4.0, docs/decisions/0028) The high rooms: the closed space between the greenhouse's own broken roof and the great
 *  outer pane, of the first journey alone. Not the sky: that is shut (the world bot). Under the garden is fighting, over
 *  it is flying. The names are the world bot's. `winds` are columns of rising air [x0, x1, top, bottom], where the feet
 *  are; `windchimes` the five of the trial and `columns` the wind that wakes under each (sky.js). */
export const HIGH={
  glassroof:{name:'유리 속지붕',english:'THE SHATTERED EAVES',width:960,seed:223,theme:'glassroof',map:[2,-1],spawn:[395,254],
    // (the leaf lies on the west side, whole in the picture of one who comes up; the wall in the east is 168 px, and nothing but the wind goes over it)
    platforms:[floor(0,440),floor(520,440),ledge(136,232,88),mass(776,104,24,168),ledge(704,104,72),mass(208,0,96,48),mass(208,48,16,64),mass(208,112,96,16)],
    // (v5.10, docs/decisions/0053) a cell under the eaves: its grille and the grate under it are held by one pinwheel. The places are the map bot's
    works:{vanes:[[424,216,3.4]],vents:[{wind:[312,352,72,272],by:[0]}],shutters:[{x:288,y:48,w:16,h:64,by:[0],back:-1}]},
    doors:[west('seedloft','별씨 다락'),east('mistspan','안개 구름다리'),down([440,520],'canopy','유리 온실',[400,272]),up([60,108],40,'outerglass','서리 외창',[84,272],{dawn:true,arrive:true})],   // (v6.0: the last is only ever come down by: no wind and no ledge is near it)
    winds:[[624,672,80,272],[856,904,80,272]],
    checkpoint:[568,272],upgrade:{id:'glide',x:180,y:232,name:'잎새 활공',label:'ABILITY DISCOVERED',text:'공중에서 {jump} 누르고 있기'},gems:[],enemies:[],
    lore:[{x:300,y:272,text:'바깥을 가린 높은 유리 천장 아래예요. 세라는 잎을 펴고 오르는 바람을 타며 이곳을 오갔대요.'}]},
  mistspan:{name:'안개 구름다리',english:'THE HIGH MISTBRIDGE',width:1760,seed:227,theme:'mistspan',map:[3,-1],spawn:[27,254],
    // three gaps, one thing each (the design bot): the first is where the leaf is tried (a long chain of dash and wings also makes it: the map bot; left as a shortcut); over the second the bellowbloom's breath and a
    // step help, and are not needed; behind the third stands a wall of 120 px, and only the wind goes over it (steps on its far side)
    platforms:[floor(0,216),floor(536,344),floor(1240,136),mass(1592,152,24,120),floor(1592,168),ledge(976,192,72),ledge(1616,208,56),mass(680,0,96,48),mass(760,48,16,64),mass(680,112,96,16)],
    // (v5.10) its pinwheel turns in a barred niche of the wall: no hand and no step gets at it, only the bellowbloom's breath, which goes to where
    // the keeper is. Niche and grate lie on either side of the flower: whoever only crosses, from the west, opens nothing (the design bot, Gemini)
    works:{vanes:[[856,236,4.6,'breath']],vents:[{wind:[628,664,72,272],by:[0]}],shutters:[{x:680,y:48,w:16,h:64,by:[0],back:1}],niches:[[838,218,36,36]]},
    doors:[west('glassroof','유리 속지붕'),east('windnest','바람 둥지')],
    winds:[[352,400,112,300],[1096,1144,120,300],[1468,1516,88,300]],
    checkpoint:[1308,272],gems:[],enemies:[{x:800,y:272,min:800,max:800,kind:'bellow'},{x:1020,y:92,min:980,max:1060,fly:true,kind:'dart'},{x:1540,y:84,min:1524,max:1556,fly:true,kind:'dart'}],
    lore:[{x:132,y:272,text:'풀무꽃은 온종일 길게 숨을 쉬어요. 세라는 잎을 펴고 그 숨에 등을 기댄 채 이 다리를 건넜대요.'}]},
  windnest:{name:'바람 둥지',english:'THE HIGH WIND NEST',width:1120,seed:229,theme:'windnest',map:[4,-1],spawn:[27,254],
    platforms:[floor(0,984),floor(1048,72)],
    doors:[west('mistspan','안개 구름다리'),down([984,1048],'belfry','뿌리 종탑',[940,272],{shortcut:'leaf'}),up([764,828],120,'crosspipe','가로관',[796,272],{dawn:true,requires:'glide'})],
    // the way down is shut by a skylight until the seal is won: the nest is come to over the bridge, never from the belfry (the map bot)
    lid:[984,FLOOR,64,10,'leaf'],
    // the five in an arch round the seal, all of them in one picture (Gemini); each act crosses it. The
    // last is the tightest: up from the lowest to the highest, into a wind that does not reach the ground (the design bot)
    windchimes:[[384,160],[624,112],[472,112],[736,160],[560,72]],columns:[[360,408,182,272],[600,648,134,272],[448,496,134,272],[712,760,182,272],[536,584,94,248]],arena:[320,800],
    checkpoint:[232,272],seal:{id:'leaf',x:560,y:272,name:'잎의 인장',text:'바람이 잦아들고, 잎의 인장이 깨어납니다. 가까이에서 창 하나가 열리는 소리가 났어요.'},encore:{at:[560,44],own:'windnest:encore'},shortcut:[640,272,'atrium','leaf'],gems:[],enemies:[],
    lore:[{x:140,y:272,text:'발이 땅에 닿기 전에 다섯 풍경이 모두 울면, 바람은 쥐고 있던 것을 내려놓았대요.'}]},
  seedloft:{name:'별씨 다락',english:'THE STARSEED LOFT',width:800,seed:233,theme:'seedloft',map:[1,-1],spawn:[763,254],
    platforms:[floor(0,160),floor(576,224),ledge(40,144,96),ledge(352,200,64),ledge(488,192,88)],
    // (v5.10) a bell of glass that no blade opens: only what throws itself at whoever stood before it (there is no standing behind it: the glass would take the blow for them)
    works:{jar:{x:550,y:168,w:24,h:24,own:'seedloft:jar'}},
    doors:[east('glassroof','유리 속지붕'),up([48,128],72,'snow','첫눈의 마당',[88,144],{requires:'double',dawn:true})],
    winds:[[440,484,136,300],[272,316,64,300]],
    checkpoint:[688,272],upgrade:{id:'seedheart',needs:'glide',asleep:['잠든 별씨 살펴보기','NOT YET AWAKE','별씨는 아직 잠들어 있어요','바람에 몸을 맡겨 본 적 없는 손에는 깨어나지 않아요.'],x:88,y:144,name:'별씨의 온기',label:'A HEART STILL WARM',text:'말려 둔 별씨 하나가 아직 따뜻해요.'},gems:[],
    enemies:[{x:380,y:84,min:350,max:410,fly:true,kind:'dart'},{x:608,y:272,min:608,max:608,kind:'bellow'}],
    lore:[{x:744,y:272,text:'서리 낀 천장빛을 머금은 별씨를 말려 두던 다락이에요. 그중 하나는 아직 따뜻해요.'}]},
  // (v6.7, docs/decisions/0068) The silver way: the light of the greenhouse was led down to the archive here, from mirror to mirror. One ray had come
  // in before the pipe was cut and has wandered between them since. Six stretches, one thing more in each; every place was tried
  // tick by tick with its answer taken away. `after`: how the mirrors stood for each way it was led; once it has come to the ground it lies in all of them.
  silverhall:{name:'거울 회랑',english:'THE SILVER GALLERY',width:928,seed:271,theme:'silverhall',map:[1.4,0],silver:true,spawn:[889,254],
    platforms:[floor(0,360),floor(512,416),mass(0,0,928,16),mass(608,152,24,120),mass(328,152,24,120),mass(328,16,24,72),mass(272,16,24,192),mass(48,48,24,224),mass(128,16,16,48),ledge(16,200,32),ledge(24,128,24)],
    doors:[west('dawnwell','아침 우물',{land:[32,FLOOR]}),east('canopy','유리 온실')],
    works:{again:true,shutters:[{x:332,y:88,w:16,h:64,back:-1,eye:[608,240]}],
      rays:{own:'dawnwell:light',after:[[0,0,0,1],[0,1,1,1]],sources:[[744,16,'D'],[544,16,'D'],[328,240,'L']],mirrors:[[744,240,1],[544,240,0],[184,240,1],[184,128,0]],bowls:[[184,272,148]]}},
    views:[[620,448,928],[340,240,720],[0,0,504]],viewY:[18,288],
    checkpoint:[872,272],gems:[],enemies:[],
    lore:[{x:824,y:272,text:'온실의 아침을 아래 저장고로 나누던 은거울 사이에, 하늘이 닫히던 날의 빛 한 줄기가 아직 길을 잃고 맴돌아요.'}]},
  dawnwell:{name:'아침 우물',english:'THE MORNING WELL',width:1160,seed:277,theme:'dawnwell',map:[.6,0],silver:true,spawn:[1121,254],
    platforms:[floor(0,200),floor(264,896),mass(0,0,1160,16),mass(800,152,24,120),mass(896,16,32,200),mass(488,152,24,120),mass(488,16,24,72),mass(640,16,16,200),mass(360,16,8,136)],
    doors:[west('shadecourt','그늘 뜰',{work:'dawnwell:light',day:true}),east('silverhall','거울 회랑'),down([200,264],'archive','이슬 저장고',[296,272])],
    works:{again:true,shutters:[{x:492,y:88,w:16,h:64,back:-1,eye:[514,240],shade:true},{x:360,y:248,w:8,h:24,back:0,eye:[364,240],shade:true},{x:200,y:272,w:64,h:16,back:0,eye:[232,272],lid:true},{x:360,y:152,w:8,h:80,back:0,eye:[364,240],shade:true}],
      rays:{own:'dawnwell:light',after:[[0]],sources:[[1130,240,'L'],[800,240,'L'],[488,240,'L']],mirrors:[[232,240,1]],
        eaters:[{at:[[1024,240],[1072,240],[1100,150]],i:1},{at:[[600,240],[690,152],[760,240]],i:2},{at:[[384,240],[440,160]],i:1}]}},
    views:[[812,680,1160],[500,412,892],[0,16,496]],viewY:[18,288],
    checkpoint:[1120,272],gems:[],enemies:[],
    lore:[{x:312,y:272,text:'미르는 이 우물로 내린 아침을 병마다 담아 두곤 했지만, 마지막 한 줄기만은 끝내 바닥에 닿지 못했대요.',after:'마지막 한 줄기가 바닥에 닿았어요. 우물은 이제 비어 있지 않아요.',of:'dawnwell:light'}]},
  // (v6.8, docs/decisions/0069) The shade: where the light of the well has never come. Roots are firm here as long as it is dark. Each stretch
  // asks one thing: leave the light, call it in the air, find the slant of a shadow; come near in time, hide it, give it to a bird. Heights are the
  // gates (104 and more), for the leaf crosses any width; every place was searched with its answer taken away.
  shadecourt:{name:'그늘 뜰',english:'THE SHADED COURT',width:1104,seed:283,theme:'shadecourt',map:[-.2,0],shade:true,spawn:[1068,254],
    platforms:[floor(0,1104),mass(0,0,1104,16),mass(112,168,80,104),mass(112,16,80,104),bars(248,16,8,232),mass(344,160,120,112),mass(432,16,32,96),mass(720,136,64,136),mass(728,16,32,80),bars(584,16,16,208),ledge(40,216,48)],
    doors:[west('stiltway','긴다리 길'),east('dawnwell','아침 우물',{land:[1072,FLOOR]})],
    works:{again:true,dark:{own:'coldnest:warm',beds:[[736,96,16,40],[784,200,48,8],[448,112,16,48],[480,216,40,8],[192,16,40,256],[672,200,48,8],[296,216,48,8]],veils:[[244,248,4,24]]}},
    views:[[752,600,1104],[404,300,784],[0,0,480]],viewY:[18,288],
    checkpoint:[1056,272],upgrade:{id:'lantern',x:920,y:272,name:'머무는 등불',label:'ABILITY DISCOVERED',text:'{interact}'},gems:[],enemies:[],
    lore:[{x:868,y:272,text:'아침 빛이 비켜 간 뜰이에요. 여기 뿌리는 유독 짙은 그늘을 좋아한대요.'}]},
  stiltway:{name:'긴다리 길',english:'THE STILT WALK',width:1264,seed:293,theme:'stiltway',map:[-1.1,0],shade:true,spawn:[1228,254],
    platforms:[floor(0,1264),mass(0,0,1264,16),mass(72,64,24,208),mass(160,16,16,128),bars(160,144,16,16),mass(160,160,16,72),bars(176,120,64,8),bars(232,128,8,48),bars(176,176,64,8),
      mass(480,160,40,112),mass(480,16,40,88),mass(632,16,24,184),mass(880,128,64,144),mass(984,16,16,160),ledge(8,216,40),ledge(8,136,40)],
    doors:[west('coldnest','식은 둥지'),east('shadecourt','그늘 뜰',{land:[1232,FLOOR]})],
    works:{again:true,dark:{own:'coldnest:warm',beds:[[632,200,24,72],[96,208,64,8],[96,144,64,16],[96,120,64,8],[432,216,48,8],[832,208,48,8]],veils:[[548,232,4,40]],
      walkers:[{x:1010,y:272,h:64,x0:962,x1:1064},{x:840,y:272,h:64,x0:584,x1:840,from:656}],birds:[{x:296,y:184,nest:[206,152]},{x:424,y:184,nest:[452,92]}]}},
    views:[[912,784,1264],[500,440,960],[0,0,520]],viewY:[18,288],
    checkpoint:[1216,272],gems:[],enemies:[],
    lore:[{x:1200,y:272,text:'발소리가 멎은 어둠 속에서만 숲이 천천히 자리를 옮긴대요.'}]},
  coldnest:{name:'식은 둥지',english:'THE COLD NEST',width:760,seed:307,theme:'coldnest',map:[-2.1,0],shade:true,spawn:[724,254],
    platforms:[floor(0,760),mass(0,0,680,16),mass(728,0,32,16),bars(104,200,80,16),bars(344,152,80,16),bars(576,200,80,16),mass(208,232,24,40),mass(440,232,24,40),mass(528,232,24,40)],
    doors:[east('stiltway','긴다리 길',{land:[728,FLOOR]}),up([680,728],40,'leanstair','등대 오름',null,{work:'coldnest:warm',day:true})],
    works:{again:true,dark:{own:'coldnest:warm',beds:[[112,152,64,48],[352,104,64,48],[584,152,64,48],[664,208,40,8],[704,152,40,8],[664,96,40,8]],opts:[,,,{at:9},{at:9},{at:9}]}},
    nest:{own:'coldnest:warm',nests:[[144,200],[384,152],[616,200]],roost:[470,108],arena:[24,736],wake:640},views:[[0,0,760]],viewY:[18,288],
    checkpoint:[712,272],gems:[],enemies:[],
    lore:[{x:680,y:272,text:'둥지마다 뿌리가 덮였어요. 품을 온기를 찾는 날갯소리가 밤새 맴돌았대요.',after:'둥지에 온기가 머물러요. 떨어진 깃털도 따뜻해요.',of:'coldnest:warm'}]},
  // (v6.9, docs/decisions/0070) Over the nest: the stair of a lighthouse whose keeper is gone, and the lamp that has not stopped looking. What it
  // looks at is lit, whatever the distance; whoever carries a light in it is burnt. Where to hold its eye, through what, along what.
  leanstair:{name:'등대 오름',english:'THE BEACON ASCENT',width:1520,seed:311,theme:'leanstair',tower:true,map:[-2.6,-1],shade:true,tether:520,spawn:[1400,254],
    platforms:[floor(0,1440),floor(1496,24),mass(0,0,48,16),mass(120,0,1400,16),mass(1088,56,40,216),
      mass(688,168,64,104),mass(688,16,64,104),ledge(1024,152,48),ledge(904,216,40),ledge(928,88,40),mass(160,168,64,104),mass(160,16,64,104),ledge(104,200,48),ledge(32,136,48),ledge(96,80,40),ledge(632,216,48),bars(840,16,16,160),bars(552,16,16,160)],
    doors:[down([1440,1496],'coldnest','식은 둥지',[1408,272]),up([48,120],40,'hollowlamp','빈 등대')],
    works:{again:true,dark:{own:'hollowlamp:warm',beds:[[1152,216,40,8],[1216,160,40,8],[1152,104,40,8],[712,120,16,48],[760,216,40,8],[184,120,16,48],[232,216,40,8]],opts:[,,,{great:true},,{great:true}],
      birds:[{x:470,y:190,nest:[392,92]}],
      beams:[{at:[1320,40],a:[.5,3.0],idle:1.9},{at:[1056,56],a:[1.5,3.35],hot:true},{at:[600,48],a:[1.5,3.35],hot:true}]}},
    views:[[1128,1040,1520],[640,600,1120],[560,152,680],[420,152,632],[0,0,680]],viewY:[18,288],
    checkpoint:[1392,272],gems:[],enemies:[],
    lore:[{x:1264,y:272,text:'지기를 잃은 작은 등들이, 주인 없는 빛을 아직도 허공에 돌려 보고 있어요.'}]},
  hollowlamp:{name:'빈 등대',english:'THE HOLLOW BEACON',width:720,seed:331,theme:'hollowlamp',tower:true,map:[-2.6,-2],shade:true,tether:520,spawn:[96,254],
    platforms:[floor(0,24),floor(72,648),mass(0,0,720,16),mass(616,72,88,16),mass(616,136,16,136),ledge(664,208,40),mass(464,240,24,32),mass(280,232,24,40),ledge(64,104,80)],
    doors:[down([24,72],'leanstair','등대 오름',[96,272])],
    works:{again:true,dark:{own:'hollowlamp:warm',beds:[[504,208,40,8],[552,144,40,8],[616,88,16,48],[264,200,40,8],[200,152,40,8],[152,136,40,8],[216,176,40,8],[280,216,40,8]],
      opts:[{at:0},{at:0},{till:2,great:true},{at:2,leaf:true,great:true},{at:2,leaf:true,great:true},{at:9},{at:9},{at:9}],plates:[[208,160,40,1],[280,88,40,1]],beams:[{at:[104,60],a:[-.21,1.64],hot:true,on:false}]}},
    upgrade:{id:'ember',of:'hollowlamp:warm',x:104,y:104,name:'남는 불씨',label:'ABILITY DISCOVERED',text:'{interact}'},
    hollow:{own:'hollowlamp:warm',weights:[[660,56],[684,190]],rim:[104,104],arena:[90,706],wake:152},views:[[0,0,720]],viewY:[18,288],
    checkpoint:[120,272],gems:[],enemies:[],
    lore:[{x:176,y:272,text:'오래 비어 있던 등잔은 제 불을 잊은 채, 다가오는 불빛마다 놓치지 않으려 매달린대요.',after:'낡은 등잔이 작은 불씨를 품고 천천히 숨을 쉬어요.',of:'hollowlamp:warm'}]},
};
for(const r of Object.values(HIGH)){r.path=true;r.high=true;r.lamps=[];r.gloom=0;}
/** (v6.0, docs/decisions/0061) Over the glass: the way to the outer pane that the four keepers cut behind them on the night they
 *  shut the window. It opens at dawn and is asked of nobody. Nothing in it is won for good (`again`), a fall sets every work of
 *  the room back, and what each room asks is a chain: what one gift does is what the next one needs. The places are the map
 *  bot's, tried tick by tick without wind, without the plates and without the leaf. */
export const CROWN={
  // along: the wind the keeper opens is theirs only while its pinwheel turns, and it blows the way they came from
  crosspipe:{name:'가로관',english:'THE LOW PIPE',width:1096,seed:251,theme:'pipeway',map:[4,-2],spawn:[947,254],
    platforms:[floor(0,136),floor(216,240),floor(536,480),floor(1080,16),mass(0,0,1096,88),mass(872,88,112,104),mass(720,144,24,88),
      mass(632,88,48,104),mass(400,144,24,88),mass(312,88,48,104),mass(80,144,24,88)],
    doors:[west('riser','울림계단'),down([1016,1080],'windnest','바람 둥지',[952,272])],
    works:{again:true,vanes:[[880,218,2.6],[568,218,3.4],[602,134,1.8],[118,214,5],[156,100,1.25]],
      vents:[{wind:[768,848,110,272],by:[0]},{wind:[456,536,120,272],by:[1],hole:true},{wind:[536,632,108,216],by:[2]},{wind:[216,304,104,272],by:[3]}],
      shutters:[{x:728,y:88,w:16,h:56,by:[0],back:-1},{x:408,y:88,w:16,h:56,by:[1,2],back:-1},{x:88,y:88,w:16,h:56,by:[3,4],back:-1},
        {x:728,y:232,w:16,h:40,back:-1},{x:408,y:232,w:16,h:40,back:-1},{x:88,y:232,w:16,h:40,back:-1}]},
    views:[[712,616,1096],[402,268,748],[0,0,480]],viewY:[50,320],
    checkpoint:[952,272],prints:[[724,190],[404,182],[84,186]],gems:[],enemies:[],
    lore:[{x:904,y:272,text:'위쪽 관을 끊고 내려오던 밤, 네 사람은 다시 오르지 못하도록 길부터 먼저 접어 두었어요.'}]},
  // up: a plate throws the keeper and gives back what they have spent; where to go with it, while the ring runs, is the question
  riser:{name:'울림계단',english:'THE RINGING STAIR',width:1096,seed:257,theme:'stair',map:[3,-2],spawn:[1019,254],
    platforms:[floor(0,224),floor(304,240),floor(624,240),floor(944,152),mass(0,0,1096,16),mass(824,112,24,120),mass(504,88,24,144),mass(144,56,24,176),
      mass(776,16,16,176),mass(456,16,16,176)],
    doors:[west('outerglass','서리 외창'),east('crosspipe','가로관',{land:[1024,272]})],
    works:{again:true,stand:2.8,
      plates:[{x:1024,y:272,line:[[1024,282],[840,282],[840,104]]},{x:656,y:272,line:[[656,282],[768,282],[768,310],[520,310],[520,88]]},{x:384,y:272,line:[[384,282],[384,310],[328,310],[328,282],[160,282],[160,48]]}],
      stones:[[968,232,0],[688,224,1],[752,160,1],[328,208,2]],buds:[[912,176],[632,140],[272,160],[216,112]],
      shutters:[{x:832,y:16,w:16,h:96,rung:[0],keep:2.5,back:-1},{x:512,y:16,w:16,h:72,rung:[1],keep:2.6,back:-1},{x:152,y:16,w:16,h:40,rung:[2],keep:2.7,back:-1},
        {x:832,y:232,w:16,h:40,back:-1},{x:512,y:232,w:16,h:40,back:-1},{x:152,y:232,w:16,h:40,back:-1}]},
    views:[[760,616,1096],[460,300,780],[0,0,480]],viewY:[18,288],
    checkpoint:[1062,272],prints:[[776,166],[774.5,126],[456,150]],gems:[],enemies:[],
    lore:[{x:988,y:272,text:'계단이 멎은 뒤에도 아래에서 누군가 자꾸 올라왔대요. 빈 돌 틈마다 손끝으로 더듬은 자국이 남았어요.'}]},
  // down and up again: the end of the one chain is the beginning of the other. Nobody is helped here (`stern`)
  outerglass:{name:'서리 외창',english:'THE FROSTED PANE',width:1096,seed:263,theme:'pane',map:[2,-2],spawn:[1043,110],
    platforms:[floor(0,8),floor(48,96),floor(288,64),floor(488,112),floor(656,80),floor(768,96),floor(904,64),floor(1000,96),
      mass(0,0,1096,16),mass(1000,128,96,104),mass(768,120,96,112),mass(736,16,16,92),mass(488,64,112,168),mass(48,88,80,184)],
    doors:[east('riser','울림계단',{y:128,land:[1048,128]}),down([8,48],'glassroof','유리 속지붕',[96,88])],
    works:{again:true,stern:true,stand:1.8,plates:[{x:936,y:272,line:[[936,282],[852,282],[852,112]]},{x:712,y:272,line:[[712,282],[712,306],[672,306],[672,282],[592,282],[592,220],[500,220],[500,180],[588,180],[588,140],[500,140],[500,100],[592,100],[592,56]]},{x:320,y:272,line:[[320,282],[112,282],[112,80]]}],
      stones:[[672,176,1]],
      vanes:[[890,214,2.2],[632,142,3.6],[380,76,9.2],[336,126,8],[424,205,6.5],[254,220,5.4],[236,128,4.3],[162,76,3.4],[344,44,2.6],[974,44,4.4]],
      vents:[{wind:[866,910,86,272],by:[0],hole:true},{wind:[600,656,40,272],by:[1],hole:true},{wind:[160,232,120,272],by:[2,3,4,5],hole:true},{wind:[236,308,44,256],by:[5,6]},{wind:[128,232,44,116],by:[7],at:152}],
      shutters:[{x:848,y:16,w:16,h:104,by:[0,9],rung:[0],keep:2.4,back:-1},{x:584,y:16,w:16,h:48,by:[1],rung:[1],keep:1.8,back:-1},
        {x:112,y:16,w:16,h:72,by:[2,3,4,5,6,7,8],rung:[2],keep:4.6,back:-1},{x:848,y:232,w:16,h:40,back:-1},{x:584,y:232,w:16,h:40,back:-1}]},
    // (the last of the prints is at the brink: from there on nobody had been. `pane`: where a hand can be laid on the glass)
    views:[[858,616,1096],[594,416,896],[132,112,592],[0,0,480]],viewY:[18,288],
    checkpoint:[1048,128],prints:[[1058,153],[1012,145]],pane:[70,88],gems:[],enemies:[],
    lore:[{x:1018,y:128,text:'이 턱 끝에서 이끼가 돋은 손자국이 멈춰 있어요. 그날 뒤로 이 너머에 닿은 사람은 없었대요.'},
      {x:97,y:88,text:'넷이 서명하고 하늘의 관을 끊었다. 다시 여기까지 올라온 이여, 닫힌 유리 너머의 겨울을 함께 기억해 달라.'}]},
};
// `views`: from which x of the keeper on the picture stands still, and on what: a stretch is seen whole before it is begun
for(const r of Object.values(CROWN)){r.path=true;r.high=true;r.crown=true;r.lamps=[];r.gloom=0;}
// a way down that is cracked is shut by a slab of the floor itself, until it is broken (the first journey's alone)
for(const r of [ROOMS.depths,PATHS.cellar,PATHS.culvert]){const d=r.doors.find(d=>d.crack===0);d.day=true;r.cracks=[[d.at[0],FLOOR,d.at[1]-d.at[0],16]];}
/** Every place of the home garden: its seven rooms, the ways under them, the deep under those and the high rooms over them. */
/** The home garden as the night knows it: the seven rooms and the ways under them. */
const HOME = {...ROOMS,...PATHS};
export const GARDEN = {...ROOMS,...PATHS,...DEEP,...HIGH};
// (v4.9, docs/decisions/0039) one comes out on the side opposite to the one left by: a keeper who drops in comes out of the
// opening in the roof itself, and stands on the first thing under it.
const under=(r,x,top)=>Math.min(...geometry(r).filter(p=>x-5<p.x+p.w&&x+5>p.x&&p.y>top).map(p=>p.y));
const settle=r=>{r.doors=r.doors.map(d=>({...d}));for(const d of r.doors){if(d.side==='right'){d.x=r.width;d.land??=[r.width-32,FLOOR];}if(d.side==='up')d.land=[d.x,under(r,d.x,d.top)];}};
for(const r of [...Object.values(GARDEN),...Object.values(CROWN)])settle(r);
for(const r of Object.values(PATHS)){r.lamps??=[];r.gloom=1;}
/** The holes of a room's floor: {x, w, way}. `way` is the way down it is, or null: then it is full of thorns. */
export function pitsOf(room){
  const g=room.platforms.filter(p=>p.kind==='ground').sort((a,b)=>a.x-b.x),out=[];
  for(let i=1;i<g.length;i++){const x=g[i-1].x+g[i-1].w,w=g[i].x-x;if(w>0)out.push({x,w,way:room.doors.find(d=>d.side==='down'&&d.at[0]<x+w&&d.at[1]>x)||null});}
  return out;
}
/** Their tips stand this far over the floor's line (a wide window shows only 22 px under it), and the feet touch them
 *  this far below it: a step short of the far lip is still a step on it. */
export const THORN_TOP=-7,THORN_TOUCH=11;
/** The side of a room that leads nowhere is a fallen wall this wide. */
export const WALL=16;
// Hanging lanterns: bronze that art.js bakes and main.js lights. On the first journey they always burn; in the long
// night every one is out and is kindled with a light shard. The gloom moths are the night's own creature.
for(const r of Object.values(ROOMS)){
  r.lamps??=r.theme==='atrium'?[[270,204],[666,172],[850,216]]:r.theme==='belfry'?[[144,211],[716,214]]:[[144,211],[r.width-196,205]];
  r.gloom=r.theme==='aqueduct'||r.theme==='depths'?2:1;
}
/** How many burning lanterns wake the beacon: as many as hang in the seven rooms. (v5.0) Three more hang in the ways under
 *  them, and any fifteen will do: which are left dark is the keeper's to choose. */
export const LAMP_TOTAL=Object.values(ROOMS).reduce((n,r)=>n+r.lamps.length,0);
export const GEM_TOTAL=Object.values(ROOMS).reduce((n,r)=>n+r.gems.length,0);
/** (v5.0, the design bot) Where the light went when the night fell: the shards that lay by a hole of the floor, and the
 *  one the water had, are found under it at night. {shard: [room, [x, y]]} */
export const FALLEN={'archive:2':['cellar',[246,238]],'archive:3':['cellar',[600,97]],'aqueduct:0':['culvert',[424,217]],'belfry:0':['bellroot',[72,232]],'belfry:1':['bellroot',[704,236]]};
/** (v5.8, docs/decisions/0051) And by day most of them lie behind what their rooms ask. Their names stay, and with them every
 *  record there is; at night they are where they always were at night. */
export const KEPT={'garden:1':['garden',[904,184]],'archive:1':['archive',[716,152]],'canopy:0':['culvert',[292,290]],'belfry:1':['bellroot',[40,130]],
  // (v5.10, docs/decisions/0053) and four over the greenhouse
  'canopy:6':['glassroof',[256,96]],'belfry:5':['mistspan',[728,96]],'archive:5':['seedloft',[562,182]],'canopy:4':['windnest',[560,44]]};
/** The shards that lie in a room at this hour: [{id, at: [x, y]}]. */
export function gemsIn(save,id){
  const own=WORLD[id].gems.map((at,i)=>({id:`${id}:${i}`,at})),moved=save.mode==='night'?FALLEN:KEPT;
  return [...own.filter(g=>!moved[g.id]),...Object.entries(moved).filter(([,[to]])=>to===id).map(([g,[,at]])=>({id:g,at}))];
}
// The night's words: one stone per room (v2.1; the lines are Gemini's). Each names one rule or one room.
const NIGHT_LORE={
  atrium:[588,'조각을 품으면 멀리 보이고, 나누면 등불이 깨어나요.'],
  garden:[716,'어둠 나방은 등불 곁을 두려워해, 빛의 둘레를 넘지 못해요.'],
  archive:[236,'놓친 빛은 사라지지 않아요. 처음 잠들었던 자리로 돌아갈 뿐.'],
  aqueduct:[98,'다시 흐르는 물길 너머 종탑에도 두 불씨가 기다려요.'],
  belfry:[430,'방의 등불이 모두 타오르면 어둠이 물러나고, 지친 숨도 돌아와요.'],
  canopy:[780,'유리 천장 아래 달빛이 얇아질 때, 위쪽 길은 늘 등대로 이어져요.'],
  depths:[836,'수차 아래 가장 깊은 밤이 고여 있어요. 물은 흘러도, 빛은 아직이에요.'],
};
for(const [id,[x,text]] of Object.entries(NIGHT_LORE))ROOMS[id].nightLore={x,y:FLOOR,text};
// (v4.6, docs/decisions/0036) Wind and water: four rooms and what the wind's step moves in them (`works`, works.js), by day and by night (v5.0: one world):
//   vanes     [x, y, seconds it spins]          shutters  {x, y, w, h, by: its vanes, back: the side it opens to by itself, flow}
//   wheels    [x, y, 'fill' | 'drain' | 'send'] water     {x0, x1, low, high: y of its face, up, down: px/s, twice that outside `band`, flow: the raft's drift, drift: a swimmer's}
//   raft      {x, sits: y of its deck on its shelf, after: where it lies once the water has gone on, dry: y of its deck where there is no water yet}
const shutter=(x,by,more={})=>({x,y:232,w:16,h:40,by,...more});
/** What there is to be found in a room for good: its relic, and in the belfry a second thing. */
export const findsOf=room=>[room.upgrade,room.second].filter(Boolean);
/** (v6.9) Is it there yet? (What `of` names has to be done first.) */
export const foundIn=(u,save)=>!u.of||save.works.includes(u.of);
export const DAY={
  // (v5.8, docs/decisions/0051) the first room of all shows its question long before it can be answered: a pinwheel over the
  // hole, and a gate up in the east. (Its floor is stone: no wings come up through it)
  garden:{platforms:[floor(0,440),floor(496,464),ledge(168,232,80),ledge(312,200,64),ledge(640,232,64),ledge(760,200,88),mass(848,0,16,160),mass(848,200,112,16)],
    works:{vanes:[[468,232,4]],shutters:[{x:848,y:160,w:16,h:40,by:[0],back:1}]}},
  // the thorns of the west hold a shard in plain sight. The wheel beyond them, by a sluice that does not open yet, gives that
  // one bed its water back, for good. (it comes with a rush: the wind that turns the wheel can carry one on to the bed, and there is water there by then. The map bot)
  // (152 wide: legs come over 120 at the most; no current, for one swims out by either bank)
  culvert:{works:{wheels:[[120,250,'fill']],water:{x0:216,x1:368,low:330,high:276,up:160,down:40,own:'culvert:flood'}}},
  // the one that hangs here comes down on bronze, and bronze rings, whoever strikes it. (The wall goes so far down that no
  // wind under it and no beat of the wings behind it come up to the ledge: the map bot, Gemini)
  bellroot:{platforms:[...PATHS.bellroot.platforms,mass(128,0,16,200),mass(0,0,128,16),ledge(16,148,56)],
    works:{plates:[{x:160,y:272,line:[[160,282],[104,282],[16,282]]}],stones:[[104,184]],stand:2.4}},
  // the shelves of the east are the way up (the long one is over the reach of legs), and one stands too far off for them: what
  // lies there is seen first, and come by with the wind (v6.3).
  // the relic lies behind a wall one gets over and does not get back over: the wind it gives is the way out
  archive:{platforms:[floor(0,368),floor(416,384),mass(320,176,16,56),ledge(688,168,56),ledge(584,232,64),ledge(504,200,40),ledge(424,208,64),ledge(336,208,72),ledge(240,176,80),ledge(16,176,80)],gems:ROOMS.archive.gems.map((g,i)=>i===2?[456,192]:i===5?[716,152]:g),lamps:[[120,208],[616,176]],
    doors:[west('salt','소금바람 뜰',{dawn:true,over:184}),east('garden','이끼 묘상'),down([368,416],'cellar','묵은 뿌리 움',[456,272]),up([128,192],40,'dawnwell','아침 우물',[296,272],{work:'dawnwell:light',day:true})],enemies:[],
    // (v6.7) once the light has come down the well it falls through the roof here, and what it warms rises: [x0, x1, top, bottom, while]
    warm:[136,184,24,272,'dawnwell:light'],
    works:{vanes:[[116,250,3.2]],shutters:[shutter(320,[0])]}},
  // two pinwheels for the way east: the far one's time is only enough for one who takes the wind it gives back, in the air
  // (the design bot); three for the nook in the west, in one flight
  cellar:{platforms:[floor(0,216),floor(272,528),mass(128,0,16,232),mass(728,0,16,232),...stairs(448,40)],
    lore:[{...PATHS.cellar.lore[0],x:178}],upgrade:{id:'dewheart',needs:'dash',asleep:['잠든 이슬 살펴보기','NOT YET AWAKE','이슬은 아직 잠들어 있어요','바람을 걸어 본 적 없는 손에는 맺히지 않아요.'],x:56,y:272,name:'이슬 심장',label:'A HEART OF DEW',text:'오래 고여 있던 이슬 하나가 당신 안에서 잔잔히 일렁여요.'},
    works:{vanes:[[332,170,2.32],[676,250,1.3],[556,48,3.4],[190,232,1.3]],shutters:[shutter(728,[0,1],{back:1}),shutter(128,[2,0,3],{back:-1})]}},
  // the reservoir is one question: how does the raft come to the far wall? It lies on a shelf at the height the water once had, so
  // it floats only over the window of the middle wall: the water has to be let down again with the raft before the window, and
  // up once more behind it. (A step of stone on either side of the window, to go through on foot when the water is low)
  depths:{platforms:[floor(0,736),floor(800,160),mass(0,184,72,16),mass(408,144,24,16),mass(408,216,24,56),mass(384,248,24,24),mass(432,248,24,24),mass(688,112,32,120),ledge(896,232,56),ledge(832,192,56),ledge(792,160,96),ledge(736,128,56)],
    doors:[west('cellar','묵은 뿌리 움'),east('culvert','숨은 지하 물길',{shortcut:'tide'}),down([736,800],'echoheart','깊은 울림터',[832,272],{crack:0,day:true}),up([584,680],72,'garden','이끼 묘상',[632,272])],
    lore:[{...ROOMS.depths.lore[0],text:'손으로 돌리던 물레들은 아직 바람을 기억해요. 물결의 인장이 끼워져 있던 큰 수차는, 종이 울던 밤 인장을 놓친 채 깊이 잠들었어요.',after:'물결의 인장이 놓여 있던 자리예요. 멈춰 있던 큰 수차가 천천히 숨을 되찾아요.'}],
    enemies:[],lamps:[[96,116],[764,205]],cracks:[[736,FLOOR,64,16]],
    works:{wheels:[[196,250,'fill'],[420,124,'drain'],[704,92,'send']],shutters:[{x:696,y:232,w:16,h:40,flow:true}],
      water:{x0:0,x1:696,low:266,high:152,up:22,down:14,band:[164,212]},raft:{x:10,sits:176,after:470}}},
  // the channel: without water a bed of thorns no step clears; with it a current, and the raft goes against it only on the wind
  aqueduct:{platforms:[floor(0,200),floor(496,520),floor(1064,56),mass(352,136,16,64),mass(496,232,16,40),mass(848,240,16,32),ledge(172,232,64),ledge(656,232,72),ledge(808,200,64),ledge(936,232,64)],
    lore:[{...ROOMS.aqueduct.lore[0],x:98,text:'물이 흐르던 날엔 뗏목이 다리였대요. 노는 따로 없었어요. 바람을 데리고 다녔거든요.'}],gateHint:null,flowing:'다시 흐르는 수로',
    works:{vanes:[[314,182,1.3]],shutters:[{x:352,y:200,w:16,h:136,by:[0],back:1,raft:true,wet:true}],
      water:{needs:'flow',x0:200,x1:496,low:276,high:276,up:1,down:1,flow:-12,drift:-96},raft:{x:204,dry:272}}},
  // (v4.7, docs/decisions/0037) wings and the bell. The belfry asks for its beat: the wings lie in the well under the bell, legs
  // go in and only a beat of them over the buds goes out; the bell's tremor shuts whatever stands open on its root.
  // The first bud has a vine of its own, so that it is learned in peace;
  // the beat is learned from the second (the design bot). (The stone that hangs beside the wall: Gemini flew from the wall's top to the loft in one breath, over every flower)
  belfry:{doors:[...ROOMS.belfry.doors.slice(0,1),east('mint','박하 언덕',{dawn:true,over:52}),...ROOMS.belfry.doors.slice(1)],
    platforms:[floor(0,456),floor(504,296),mass(512,112,24,160),mass(608,0,16,120),ledge(248,232,72),ledge(328,192,72),ledge(408,152,72),ledge(416,112,96),ledge(312,112,80),ledge(752,40,48)],
    gems:[[284,216],[364,176],[344,96],[640,120],[180,176],[760,240]],
    second:{id:'bellheart',needs:'double',asleep:['잠든 울림 살펴보기','NOT YET AWAKE','울림은 아직 잠들어 있어요','허공을 한 번 더 디뎌 본 적 없는 발소리에는 깨어나지 않아요.'],x:776,y:40,name:'울림 심장',label:'A HEART OF RESONANCE',text:'종탑 끝에 고여 있던 맑은 울림 하나가 당신 안에서 고르게 뛰어요.'},
    upgrade:{...ROOMS.belfry.upgrade,x:704},works:{buds:[[664,232,0],[592,192],[640,152],[712,112]],tremor:true},hangs:484},   // (hangs: where the bell is behind the play, clear of the stone that would cut it in two)
  // the greenhouse asks for a plan. A vine has sap for one of its two buds. The pinwheel over the west holds the shutter in the
  // east, and a pane shuts the high way between: whoever comes under it has time for one leaf, not for two (3.85 s and a breath while the shutter falls; with
  // both still to open the quickest of 13,000 tries took 4.1, with the upper one open 2.3), so that one has to stand open beforehand
  canopy:{platforms:[floor(0,64),floor(120,760),ledge(376,120,72),mass(496,0,16,200),mass(744,0,16,80),mass(744,120,136,16)],
    doors:[west('silverhall','거울 회랑',{requires:'glide',day:true}),down([64,120],'atrium','고요한 등대',[168,272]),up([784,856],76,'glassroof','유리 속지붕',[820,120],{requires:'double',day:true})],checkpoint:[184,272],spawn:[179,254],pedestal:[780,120],
    gems:[[148,240],[248,212],[320,172],[412,100],[688,212],[616,172],[840,240]],enemies:[],
    lore:[{...ROOMS.canopy.lore[0],x:780,y:120}],shortcut:[860,120,'atrium','leaf'],
    works:{buds:[[248,232,0],[320,192,0],[688,232,1],[616,192,1]],full:'canopy:0',vanes:[[328,32,3.85]],steady:true,shutters:[{x:744,y:80,w:16,h:40,by:[0],back:1}]}},
};
for(const [id,more] of Object.entries(DAY))GARDEN[id]={...GARDEN[id],...more};
// (v5.0) a room has one stone, whatever the hour writes on it
for(const r of Object.values(GARDEN))if(r.nightLore&&r.lore?.[0])r.nightLore={...r.nightLore,x:r.lore[0].x,y:r.lore[0].y};
for(const id of Object.keys(DAY)){settle(GARDEN[id]);for(const part of [ROOMS,PATHS])if(part[id])part[id]=GARDEN[id];}   // (v5.0: one garden at every hour; what a room was before its works is gone)
/** How many moths a dark room holds: in the harsh night every room holds two. (The far road keeps its own, apart.) */
export const gloomCount=(room,save)=>save.mode==='far'||room.far?0:room.path?1:save.harsh?Math.max(2,room.gloom):room.gloom;
// ---------------------------------------------------------------------------------------------------------------
// The far road (v3.0): the third journey. The three far lighthouses that answered first (the salt-wind court, the
// court of first snow, the mint hill) spent their last wick on that one answer and went dark. The keeper carries the
// home fire to each of them. Home is the quiet atrium itself (the design bot: no corridor that asks nothing), and
// the three gardens lie past the ends of the home one (v5.0: west of the archive, east of the belfry, over the seed loft),
// in any order. The rooms are the map bot's.
//   breaks  [x0, x1): where a wall keeps the gusts off (salt)      stones  warm stones [x, y of the ground] (snow)
//   stems   the mint curtains that close the way until they are cut [x, y of the ground] (mint)
//   lighthouse  where the fire is carried to                        moths  how many cling to warmth here, in all
/** A room laid the other way about: what ran from left to right runs from right to left, and so does its wind. */
function turned(r){
  const W=r.width,at=p=>[W-p[0],...p.slice(1)];
  return {...r,wind:1,spawn:[W-10-r.spawn[0],r.spawn[1]],platforms:r.platforms.map(p=>({...p,x:W-p.x-p.w})),breaks:r.breaks.map(([a,b])=>[W-b,W-a]).reverse(),
    checkpoint:at(r.checkpoint),lighthouse:at(r.lighthouse),lamps:r.lamps.map(at)};
}
export const FAR={
  // (v4.9) it lies west of home, so it is come into from the east and walked westward; what is written here runs from the
  // brazier on, and `turned` lays it the other way about
  salt:turned({name:'소금바람 뜰',english:'THE SALT-WIND COURT',width:1760,seed:101,theme:'salt',far:true,map:[0,1],spawn:[48,254],
    // (the first five floors are the map bot's; the court was made half as long again after the first bot run, which
    // crossed it in 14 s without waiting for the wind once)
    platforms:[floor(0,200),floor(264,136),floor(504,96),floor(736,120),floor(960,160),floor(1200,136),floor(1472,88),floor(1624,136),ledge(176,248,48),ledge(424,248,48)],
    doors:[east('archive','이슬 저장고')],checkpoint:[72,272],lighthouse:[1720,272],lamps:[[320,214],[1040,214]],
    // (the first wall covers the door too: a keeper who stops to look on arriving is not blown against the room's edge)
    breaks:[[0,144],[280,368],[520,584],[752,832],[992,1088],[1216,1296],[1488,1544],[1640,1744]],gems:[],enemies:[],lore:[],gloom:0}),
  snow:{name:'첫눈의 마당',english:'THE COURT OF FIRST SNOW',width:960,seed:113,theme:'snow',far:true,map:[1,0],spawn:[123,254],
    // (v4.9) over home: come up into through the ground
    platforms:[floor(0,32),floor(96,208),floor(368,216),floor(664,296),ledge(104,216,88),ledge(160,160,88),ledge(264,112,112),ledge(456,88,88),ledge(640,96,176),ledge(904,200,56),ledge(848,144,88)],
    doors:[down([32,96],'seedloft','별씨 다락',[128,272])],checkpoint:[136,272],lighthouse:[720,96],lamps:[[480,214],[892,86]],
    stones:[[208,272],[440,272],[536,272],[720,272],[896,272],[336,112]],gems:[],enemies:[],lore:[],gloom:0},
  mint:{name:'박하 언덕',english:'THE MINT HILL',width:1440,seed:127,theme:'mint',far:true,map:[2,1],spawn:[48,254],
    // (up the slope as the map bot drew it, then down its far side to the lighthouse: the hill was made half as long
    // again after the first bot run, which was over it in 17 s)
    platforms:[floor(0,216),floor(296,168),floor(560,136),floor(800,160),floor(1240,200),ledge(152,240,144),ledge(312,208,136),ledge(480,176,128),ledge(648,144,112),ledge(808,112,152),ledge(1000,144,120),ledge(1160,176,120)],
    doors:[west('belfry','뿌리 종탑')],checkpoint:[64,272],lighthouse:[1400,272],lamps:[[380,150],[880,54]],
    stems:[[128,272],[256,240],[408,208],[568,176],[728,144],[864,112],[1064,144],[1224,176],[1330,272]],moths:8,gems:[],enemies:[],lore:[],gloom:0},
  // (v3.9, docs/decisions/0027) the way home: three roads through the roots, from left to right, walked once and in one
  // direction, with the dark behind (chase.js). `way`: which of the three. They have no way back (nothing on their left
  // side) and are reached from the third lighthouse only, down among the roots under it. `answers`: where a far light answers the keeper who passes.
  //   From one wall's shelter to the next is never more than 272 px; the lantern hangs in the middle one; a curtain stands in the lee of a wall.
  windway:{name:'해풍 뿌리 길',english:'THE GALE ROOTWAY',width:1280,seed:211,theme:'salt',far:true,way:1,map:[1,2],spawn:[27,254],roof:[32,88],
    platforms:[floor(0,208),floor(280,248),floor(600,192),floor(880,400),ledge(216,240,56),ledge(808,232,56)],
    doors:[east('frostway','눈바람 뿌리 길')],checkpoint:[56,272],lamps:[[688,214]],
    nightLore:{x:104,y:FLOOR,text:'불을 아끼면 어둠이 따라붙고, 등불에 나누면 밤이 잠시 멈춰 선다.'},
    breaks:[[0,120],[384,488],[632,744],[1016,1120],[1208,1280]],answers:[340,800,1180],gems:[],enemies:[],lore:[],gloom:0},
  frostway:{name:'눈바람 뿌리 길',english:'THE FROST-WIND ROOTWAY',width:1280,seed:223,theme:'snow',far:true,way:2,map:[2,2],spawn:[27,254],
    // (the long steps over the thorns, here and in the last of them, are the map bot's)
    platforms:[floor(0,216),floor(496,272),floor(976,304),ledge(248,240,240),ledge(800,232,144)],
    doors:[east('mistway','안개 끝 뿌리 길')],checkpoint:[56,272],lamps:[[656,214]],
    breaks:[[0,120],[344,440],[608,728],[832,912],[1040,1136],[1208,1280]],stones:[[176,272],[544,272],[872,232]],answers:[300,800,1160],gems:[],enemies:[],lore:[],gloom:0},
  mistway:{name:'안개 끝 뿌리 길',english:'THE LAST MIST ROOTWAY',width:1280,seed:227,theme:'mint',far:true,way:3,map:[3,2],spawn:[27,254],
    platforms:[floor(0,192),floor(592,232),floor(912,368),ledge(224,240,144),ledge(400,208,160)],
    doors:[east('atrium','고요한 등대')],checkpoint:[56,272],lamps:[[672,214]],
    breaks:[[0,120],[272,344],[432,536],[632,760],[1008,1120],[1208,1280]],stems:[[504,208],[736,272],[1088,272]],answers:[320,820,1170],gems:[],enemies:[],lore:[],gloom:0},
};
// (v5.9, docs/decisions/0052) Each far garden asks one thing beside its way, and in each what one has been running from is
// the answer: the gust turns what no hand can reach, a warm stone gives its warmth away, a moth is brought and not cut.
//   nook   [x, y, w, h] where neither wind nor snow comes in       gift  what its keeper left there
const beside=(id,platforms,more)=>Object.assign(FAR[id],{platforms:[...FAR[id].platforms,...platforms]},more);
beside('salt',[ledge(736,192,48),mass(1040,72,96,16),mass(1120,88,16,48),mass(1040,136,96,16)],{nook:[1056,88,64,48],gift:{x:1094,y:136},
  works:{vanes:[[1012,74,.5,'gust']],shutters:[{x:1040,y:88,w:16,h:48,by:[0],back:1}]}});
beside('snow',[mass(744,104,80,8),mass(808,112,16,48),mass(744,160,80,16)],{nook:[760,112,48,48],gift:{x:786,y:160},
  works:{plates:[{x:720,y:272,warm:3,line:[[720,282],[688,282],[688,294],[752,294],[752,176]]}],stones:[[688,232]],stand:3,shutters:[{x:744,y:112,w:16,h:48,rung:[0],keep:3,back:1}]}});
beside('mint',[ledge(816,192,48)],{gift:{x:896,y:272,by:'mint:bloom'},lure:[616,246],works:{flower:{x:896,y:272,own:'mint:bloom'}}});
for(const r of Object.values(FAR))settle(r);
/** (v5.0, docs/decisions/0041) Every place there is, in one world: the home garden and what lies round it. */
export const WORLD={...GARDEN,...FAR,...CROWN};
/** Rooms that are only there once the morning has come. */
const late=id=>!!(FAR[id]||CROWN[id]);
/** The places of the journey by theme, in the order it is lived: the map, the title and the pause panel name them. */
export const FAR_COURTS=['salt','snow','mint'],WAY_HOME=['windway','frostway','mistway'];
/** The fire that is carried (0..100) and what the far road does to it, per second unless said otherwise. The shape of
 *  the rules is the design bot's; the numbers lie between its and the balance bot's and were set by the play bot. */
export const EMBER={full:100,relight:60,lampCost:20,lampGain:15,restGain:60,hit:25,mothHit:20,
  // salt: 2 s still, 1 s of warning, 2 s of wind (the balance bot's 2 on / 3 off). In the open the wind is as fast as
  // the keeper runs and takes four fifths of the fire in one gust: the walls are not a comfort, they are the way.
  gustCycle:5,gustLead:1,gustBlow:2,gustPush:150,gustDrain:40,
  snowDrain:16,stoneGain:30,stoneMax:50,stoneCold:12,                                            // snow: open ground cools it; a warm stone gives 50 and is cold for 12 s
  // mint: the mist by an uncut curtain, and the moths that cling: two of them empty the fire in under four seconds,
  // so they are answered with the blade or not at all
  mistDrain:6,mistReach:56,clingReach:28,clingDrain:13,bushCuts:2,mothWake:140,mothAwake:2};
/** (v3.4, docs/decisions/0008) where the window under the rose was opened again, the far gardens are darker and the
 *  fire cools faster: the cold of the sky above seeps down the root road, and nine lights withdrew. The balance bot's. */
export const EMBER_OPEN={...EMBER,gustDrain:48,snowDrain:17,mothHit:25};   // (snow 20 left the stone-to-stone way no fire to spare, 18 left 4: the far bot; 17, the balance bot, v3.4)
/** (v5.9) What its keeper left in each far garden. It is the finder's once it has been brought to a fire that burns. */
export const GIFTS={
  salt:{name:'소금 갈대 피리',text:'나루가 깎은 피리의 짝이에요. 바람이 지나면 낮게 울려요.'},
  snow:{name:'봄 이슬병',text:'미르가 보낸 봄 이슬이에요. 쥐고 있으면 손끝이 녹아요.'},
  mint:{name:'박하 씨앗 꾸러미',text:'초아가 아껴 둔 씨앗이에요. 심을 봄을 기다리고 있어요.'},
};
/** Is (x, feet) in the nook of this room, where neither wind nor snow comes in? */
export const inNook=(room,x,feet)=>!!room.nook&&x>=room.nook[0]&&x<room.nook[0]+room.nook[2]&&feet>room.nook[1]&&feet<=room.nook[1]+room.nook[3]+2;
export const FAR_DARK={answer:.92,open:.95};
export const emberFor=choice=>choice==='open'?EMBER_OPEN:EMBER;
/** (v3.4, docs/decisions/0010) the duel under the rose window, one row per night (the balance bot's numbers, the moves
 *  the design bot's). Distances px, speeds px/s, times s.
 *  orbit: the radius he circles at; reach: M1 folds within this many px across (and 18 up or down) of the keeper;
 *  fold: the first fold of every move; charge / m1: M1's speed and time; high / m2Reach: M2 folds 40 px over the
 *  keeper's head, 36 px across; m2: its first charge, second fold, second charge; m3Reach: M3 folds this near the
 *  beacon; m3: its charge at most; beacon: the beacon's fire steps when full; rest: circling between two moves. */
export const DUEL_RULES={
  gentle:{orbit:64,reach:64,whiff:.40,heavier:0,fold:.85,charge:120,m1:.60,high:40,m2Reach:52,m2:[.60,.72,.65],m3Reach:96,m3:.65,beacon:3,rest:3.2},
  normal:{orbit:72,reach:64,whiff:.62,heavier:.35,fold:.65,charge:150,m1:.55,high:40,m2Reach:52,m2:[.48,.56,.55],m3Reach:88,m3:.62,beacon:3,rest:2.6},
  harsh: {orbit:80,reach:56,whiff:.68,heavier:.35,fold:.55,charge:180,m1:.50,high:40,m2Reach:36,m2:[.40,.46,.50],m3Reach:104,m3:.60,beacon:2,rest:2.1},
};
/** (v3.4.1, docs/decisions/0014) Strokes that miss one after another grow heavier by `heavier` each, up to `max` times the
 *  first; a parry, or waiting `calm` seconds once the blade is light again, starts over. His rests vary by `DUEL_SWAY`
 *  either way, so that a blade swung in an even beat does not fall into step with him. */
export const DUEL_HEAVY={max:2,calm:.6},DUEL_SWAY=.15;
/** Which moves a layer may choose from, and the one it opens with (D2). */
export const DUEL_LAYERS=[{moves:['m1'],opens:'m1'},{moves:['m1','m2'],opens:'m2'},{moves:['m1','m2','m3'],opens:'m3'}];
export const DUEL_HEARTS=5,DUEL_GRACE=1.5,DUEL_GENTLE_AFTER=3;           // hearts at each start; the gap after a layer's words; losses before the gentle night is offered
/** The meeting after seven lanterns (D4): M1 only, as the duel's first layer, he says his line circling for 4 s, and
 *  goes by himself after three charges. */
export const MEETING={after:7,talk:4,charges:3};
/** Where the keeper stands again when the fire has gone out: under the lantern lit last in this garden, or by its
 *  brazier. [x, y of the body's top-left] */
export function farSpawn(save,id){
  const r=FAR[id];let last=-1;
  for(const l of save.lamps)if(l.startsWith(id+':'))last=Number(l.slice(id.length+1));
  return last>=0?[r.lamps[last][0]-5,r.lamps[last][1]+40]:[r.checkpoint[0]-5,r.checkpoint[1]-18];
}
export const LAMP_SAFE=92;                                       // px round a burning lantern that the gloom cannot enter
/** What a stomp can break or still, by the id it is saved under: the slabs `room:0`, the sounding shards `room:c0`. */
export const BREAKABLE=new Set(Object.entries(GARDEN).flatMap(([id,r])=>[...(r.cracks||[]).map((_,i)=>`${id}:${i}`),...(r.bell?[`${id}:bell`]:[]),...(r.lone?[`${id}:lone`]:[])]));
/** (v3.7) three shards rang there, each stilled by itself: who had stilled them all has the seal free; one or two of them
 *  count for nothing now, the bell is met from its start. */
const OLD_SHARDS=[0,1,2].map(i=>`echoheart:c${i}`),TOLL='echoheart:bell';
/** The slabs of a room that still hold: [x, y, w, h, id]. (At night roots lie over those holes, and no slab.) */
export const slabsOf=(id,save)=>save.mode==='night'?[]:(GARDEN[id]?.cracks||[]).map((c,i)=>[...c,`${id}:${i}`]).filter(c=>!(save.broken||[]).includes(c[4]));
/** The seal lies free: what stands before it is quiet, or the seal was won before anything stood there. */
export const sealFree=(room,id,save)=>room.windchimes?(save.seals||[]).includes(room.seal.id)||!!save.chimed:!room.bell||(save.seals||[]).includes(room.seal.id)||(save.broken||[]).includes(`${id}:bell`);
/** The skylight over a way down, while the seal that opens it is not won: [x, y, w, h, seal] or null. */
export const lidOf=(room,save)=>room.lid&&!save.seals.includes(room.lid[4])?room.lid:null;
/** (v4.0, Codex) A page of v3.9 dropped what it did not know from a record of v4.0, so until v5.0 what the sky gave was
 *  kept once more beside it. An old save is read with it still. */
const SKY_KEPT=['glide','seedheart'];
/** The record with the sky given back, if it is the same journey, further on; else the record as it was. */
export function withSky(raw,kept){
  if(!raw||typeof raw!=='object'||!kept||!Array.isArray(kept.sky)||!Array.isArray(kept.has))return raw;
  const all=[raw.abilities,raw.seals,raw.gems,raw.broken].flatMap(v=>Array.isArray(v)?v:[]);
  if(!(Number(raw.seconds)>=Number(kept.seconds))||!kept.has.every(v=>all.includes(v))||kept.sky.every(a=>all.includes(a)))return raw;
  return {...raw,abilities:[...(Array.isArray(raw.abilities)?raw.abilities:[]),...kept.sky.filter(a=>SKY_KEPT.includes(a)&&!all.includes(a))],chimed:raw.chimed===true||kept.chimed===true};
}
export const HEARTS=5;
export const heartsOf=save=>HEARTS+['heart','seedheart','dewheart','bellheart'].filter(h=>save.abilities?.includes(h)).length;
/** Everything the first journey can carry. */
export const ABILITIES=['dash','double','stomp','heart','glide','seedheart','dewheart','bellheart','lantern','ember'];
/** (v4.6) What the wind's step can open for good: the shutters once gone through, and 'flow': the reservoir's water sent on. */
export const WORKS=new Set(['flow',...Object.entries(WORLD).flatMap(([id,r])=>[...(r.works?.again?[]:r.works?.shutters||[]).flatMap((s,i)=>s.flow?[]:[`${id}:${i}`]),...[r.works?.water?.own,r.works?.flower?.own,r.works?.jar?.own,r.encore?.own,r.works?.rays?.own,r.works?.dark?.own].filter(Boolean)])]);
export function geometry(room){return room.elevatedGate ? [...room.platforms,{...room.elevatedGate,kind:'ledge',oneWay:true}] : room.platforms;}
export function makeGrid(room){
  const cols = Math.ceil(room.width/8),rows = ROOM_HEIGHT/8;
  const grid = Array.from({length:rows},()=>Array(cols).fill('.'));
  for(const p of geometry(room)) for(let y=Math.ceil(p.y/8);y<Math.ceil((p.y+p.h)/8);y++) for(let x=Math.floor(p.x/8);x<Math.ceil((p.x+p.w)/8);x++) {
    if(y>=0&&y<rows&&x>=0&&x<cols) grid[y][x]=p.oneWay?'-':'#';
  }
  return grid.map(row=>row.join(''));
}
export const DEFAULT_SAVE = {mode:'day',room:'atrium',checkpoint:[390,254],abilities:[],seals:[],broken:[],works:[],chimed:false,gems:[],lamps:[],visited:['atrium'],ended:false,seconds:0,rev:0};
/** (v5.0, docs/decisions/0041) One journey, one save. `mode` is the hour of it: 'day' the garden, its roots and its roofs,
 *  until both seals are given back; 'night' the same garden gone dark; 'far' the morning after, the gardens round it and
 *  the way home. `seconds` runs in the hour in hand; `past` keeps how long the hours before it took. */
export const JOURNEYS=['day','night','far'];
/** What a keeper has when the night falls: the seals cannot be won without the four of them. */
export const NIGHT_KIT=['dash','double','stomp','glide'];
const HOME_LAMPS=Object.entries(HOME).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`));
/** An hour's bare beginning. (The game itself passes from one to the next with `fallNight` and `breakDawn`.) */
export const defaultSave=mode=>mode==='far'?{...DEFAULT_SAVE,mode:'far',laid:2,abilities:NIGHT_KIT,seals:['leaf','tide'],lit:[],way:0,cut:[],freed:0,freedAt:[],outs:0,falls:0}
  :mode==='night'?{...DEFAULT_SAVE,mode:'night',abilities:NIGHT_KIT,seals:['leaf','tide']}:DEFAULT_SAVE;
/** Both seals lie in the beacon: the hour turns. What the keeper is and can do stays; the shards go back to where each was
 *  found, as every light does that slips away (the design bot: a night begun with all of them had nothing to look for and
 *  nothing to choose). `past.gems` remembers the places, and the keeper's map shows them. */
export const fallNight=save=>sanitizeSave({...save,mode:'night',room:'atrium',checkpoint:[390,254],gems:[],lamps:[],ended:false,seconds:0,falls:0,past:{...save.past,day:save.seconds,gems:save.gems}},'night');
/** The question is answered: morning over the home garden, and the ways out of it are free. */
/** (v5.0) What the night was, for the end of the journey: harsh, harsh without one fall, nine shards kept, an early dawn. */
export const NIGHT_MARKS=['harsh','wick','nine','early'],NIGHT_SWIFT=540;
export const nightMarks=save=>[...(save.harsh?['harsh',...(save.falls?[]:['wick'])]:[]),...(save.eased?[]:[...(shardsHeld(save)>=9?['nine']:[]),...(save.seconds<=NIGHT_SWIFT?['early']:[])])];
export const breakDawn=save=>sanitizeSave({...save,mode:'far',laid:2,room:'atrium',checkpoint:[390,254],gems:[...(save.past?.gems||[]),...save.gems],lamps:[],lit:[],cut:[],freedAt:[],freed:0,outs:0,falls:0,way:0,wayOuts:{},answered:[],fire:0,ended:false,seconds:0,gentle:save.gentle===true,eased:save.gentle===true,past:{...save.past,night:save.seconds,marks:nightMarks(save)}},'far');
/** The three records of before v5.0 as one: the journey goes on from the hour that was got furthest in, with everything
 *  found in any of them. The old ones are only read. `story` says which hours were ever ended. */
export function joinJourneys({day=null,night=null,far=null},story){
  const is=v=>v&&typeof v==='object'?v:null,D=is(day),N=is(night),F=is(far);if(!D&&!N&&!F)return null;
  const list=v=>Array.isArray(v)?v:[],over=story.ended.night&&story.truth;
  const base={...(D||DEFAULT_SAVE),visited:[...new Set([...list(D?.visited),...list(N?.visited),...list(F?.visited)])]};
  const dayDone=story.ended.day||!!D&&D.ended===true,lamps=list(N?.lamps).length;
  // the garden of the first hour is still being walked, or nothing past it was ever done (a night could be begun, and
  // answered, before the day was done: who had answered goes on from the morning)
  const deep=lamps>=MEETING.after&&(Number(N.seconds)||0)>(Number(D?.seconds)||0);   // (a night walked further and longer than the day is what is gone on with: Gemini)
  if(!over&&!dayDone&&!deep&&(D||!lamps))return sanitizeSave({...base,mode:'day'},'day');
  const all=k=>[...new Set([...list(D?.[k]),...list(N?.[k]),...list(F?.[k])])],marks=N&&N.ended===true?nightMarks(sanitizeSave(N,'night')):[];
  const kept={abilities:[...list(D?.abilities),...NIGHT_KIT],seals:['leaf','tide'],works:all('works'),broken:all('broken'),chimed:[D,N,F].some(v=>v?.chimed===true),past:{day:Number(D?.seconds)||0,night:Number(N?.seconds)||0,gems:list(D?.gems),marks}};
  const gems=[...new Set([...list(D?.gems),...list(N?.gems)])];
  if(over&&F)return sanitizeSave({...base,...F,...kept,gems,visited:base.visited,mode:'far'},'far');
  if(over){const s=breakDawn({...base,...N,...kept,gems:list(N?.gems),visited:base.visited,seconds:Number(N?.seconds)||0});if(marks.length)s.past.marks=marks;else delete s.past.marks;return s;}
  if(N&&(lamps||list(N.gems).length||N.harsh===true))return sanitizeSave({...base,...N,...kept,gems:list(N.gems),visited:base.visited,mode:'night'},'night');
  return fallNight({...base,...kept,gems,seconds:Number(D?.seconds)||0});
}
// only the one spelling of an id counts ("atrium:0", never "atrium:00"): a second spelling would be a second shard
const realId=(v,key,of=HOME)=>{const m=typeof v==='string'&&/^([a-z]+):(0|[1-9]\d*)$/.exec(v);return !!m&&Object.hasOwn(of,m[1])&&Array.isArray(of[m[1]][key])&&Number(m[2])<of[m[1]][key].length;};
const unique=(v,valid)=>[...new Set(Array.isArray(v)?v.filter(valid):[])];
const count=(v,max)=>{const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(max,Math.floor(n)):0;};
/** A place a keeper can stand in a room: clear of stone and of shut gates, with a floor under the feet. */
function standsAt(room,[x,y],works){
  const R=WORLD[room],g=geometry(R),hits=(p,h)=>x<p.x+p.w&&x+10>p.x&&y<p.y+h&&y+18>p.y;
  return x>=8&&x<R.width-18&&y>=0&&y<ROOM_HEIGHT-30&&!g.some(p=>!p.oneWay&&hits(p,p.h))
    &&!(R.works?.shutters||[]).some((s,i)=>!s.flow&&!works.includes(`${room}:${i}`)&&hits(s,s.h))   // (nor in a gate that is shut: Gemini)
    // a floor or a ledge directly under the feet: a point over a pit would kill the explorer on every return
    &&g.some(p=>x<p.x+p.w&&x+10>p.x&&p.y>=y+18&&p.y<=y+20);
}
/** What the morning after adds: which far lighthouses burn, which of the gardens' lanterns, which curtains are cut, how
 *  many moths were let go, how often the fire went out. Nothing in it can be more than the gardens hold. */
function farPart(source,visited){
  // (Codex, v3.0) a lighthouse lit in a garden that was never entered does not count; a count of outs that is missing
  // or broken is not "never" once anything is lit; three lit lighthouses are the end, whatever the record says
  const lit=unique(source.lit,v=>FAR_COURTS.includes(v)&&visited.includes(v)),fires=unique(source.lamps,v=>realId(v,'lamps',FAR)),cut=unique(source.cut,v=>realId(v,'stems',FAR));
  const oc=source.outs,outs=typeof oc==='number'&&Number.isFinite(oc)&&oc>=0?Math.min(9999,Math.floor(oc)):lit.length?1:0;
  // (v3.9) `way`: 0 before the road home and in every record of before v3.9; 1 on it; 2 to 6 home, with 1 to 5 cells of
  // fire. It counts only with the three lit. A record of three lit lighthouses and no such field is one that ended there.
  const way=lit.length===FAR_COURTS.length?count(source.way,6):0;
  // the hill's moths let go, by the curtain each sat by (v3.3); a record from before kept only how many: the lowest seats
  const S0=FAR.mint.stems.length-FAR.mint.moths,seat=v=>realId(v,'stems',FAR)&&v.startsWith('mint:')&&Number(v.slice(5))>=S0;
  const freedAt=Array.isArray(source.freedAt)?unique(source.freedAt,seat):Array.from({length:count(source.freed,FAR.mint.moths)},(_,k)=>'mint:'+(S0+k));
  return {laid:2,lit,gifts:unique(source.gifts,v=>FAR_COURTS.includes(v)&&visited.includes(v)),lamps:[...HOME_LAMPS,...fires],cut,outs,way,freed:freedAt.length,freedAt,fire:way===1?count(source.fire,100):0,
    answered:way===1?unique(source.answered,v=>realId(v,'answers',FAR)):[],   // (the balance bot: each far light gives its fire once, whatever the page does)
    wayOuts:Object.fromEntries(WAY_HOME.map(w=>[w,way===1?count(source.wayOuts?.[w],3):0])),   // (Codex: how often the fire went out in each room of the road: it slows the dark there)
    ended:lit.length===FAR_COURTS.length&&way!==1};
}
/** (v3.4) The night's side of the duel: whether he was met after seven lanterns, which of the duel's words were shown
 *  (a mask: the opening and the three layers), how often it was lost, whether it was won (the answer may still be owed),
 *  and the night's clock as it stood when the duel began (the record is that time: the duel is not raced). */
function nightPart(source,gems){
  // a lantern costs a shard: a save can never hold more burning lanterns than shards found
  const lamps=unique(source.lamps,v=>realId(v,'lamps')).slice(0,gems.length),all=lamps.length>=LAMP_TOTAL,ended=source.ended===true&&all;
  const met=source.met===true&&lamps.length>=MEETING.after,sc=source.scrap;
  return {lamps,ended,met,duelSeen:all?count(source.duelSeen,15):0,duelLost:all?count(source.duelLost,9999):0,duelWon:all&&(source.duelWon===true||ended),stopped:all?count(source.stopped,864000):0,
    // a night of v3.3 reopened for its duel is counted already (main.js readSave); the scrap of his cloak lies where it fell
    tallied:all&&source.tallied===true,
    scrap:met&&sc&&typeof sc==='object'&&typeof sc.room==='string'&&sc.room!=='atrium'&&Object.hasOwn(ROOMS,sc.room)&&Number.isFinite(sc.x)&&sc.x>=0&&sc.x<=ROOMS[sc.room].width?{room:sc.room,x:Math.round(sc.x),read:sc.read===true}:null};
}
/** A record as the game may read it. Nothing in it can be more than the world holds or the hour allows. */
export function sanitizeSave(raw,hour){
  const source=raw&&typeof raw==='object'?raw:{},mode=JOURNEYS.includes(hour)?hour:JOURNEYS.includes(source.mode)?source.mode:'day',day=mode==='day';
  let room=typeof source.room==='string'&&Object.hasOwn(WORLD,source.room)&&(mode==='far'||!late(source.room))&&!(mode==='night'&&source.room in {...DEEP,...HIGH})?source.room:'atrium';
  const abilities=unique(day?source.abilities:[...NIGHT_KIT,...(Array.isArray(source.abilities)?source.abilities:[])],v=>ABILITIES.includes(v));
  const seals=day?unique(source.seals,v=>v==='leaf'||v==='tide'):['leaf','tide'];
  const gems=unique(source.gems,v=>realId(v,'gems'));
  if((abilities.includes('stomp')||abilities.includes('glide')||abilities.includes('seedheart')||abilities.includes('bellheart'))&&!abilities.includes('double')) abilities.unshift('double');
  if(abilities.includes('seedheart')&&!abilities.includes('glide')) abilities.push('glide');
  if(abilities.includes('ember')&&!abilities.includes('lantern')) abilities.push('lantern');
  if((abilities.includes('double')||abilities.includes('dewheart'))&&!abilities.includes('dash')) abilities.unshift('dash');
  // (v4.6) the wings lie past the channel: one who has them (or a save from before the water moved) has had it flow
  const works=unique(source.works,v=>WORKS.has(v)&&(mode==='far'||!FAR[v.split(':')[0]])&&abilities.includes(v==='coldnest:warm'||v==='hollowlamp:warm'?'lantern':v==='dawnwell:light'?'glide':v==='canopy:0'||HIGH[v.split(':')[0]]?'double':DEEP[v.split(':')[0]]?'stomp':'dash'));
  if(!day&&!works.includes('archive:0'))works.push('archive:0');      // (v5.0: nobody has the wind's step without having been through that gate)
  if(!works.includes('flow')&&(abilities.includes('double')||room==='aqueduct'&&Array.isArray(source.checkpoint)&&source.checkpoint[0]>=496))works.push('flow');
  // (v4.7) whoever has been over the glass has the greenhouse behind them
  if(!works.includes('canopy:0')&&(abilities.includes('glide')||seals.includes('leaf')))works.push('canopy:0');
  // (v3.7) a slab or a shard is broken only by one who has the stomp
  const broken=!abilities.includes('stomp')?[]:unique(Array.isArray(source.broken)&&OLD_SHARDS.every(c=>source.broken.includes(c))?[...source.broken,TOLL]:source.broken,v=>BREAKABLE.has(v));
  if(!day)for(const k of [TOLL,'bellpit:lone'])if(BREAKABLE.has(k)&&!broken.includes(k))broken.push(k);   // (the seal of the tide is won: the bell is quiet)
  const visited=unique(['atrium',...(Array.isArray(source.visited)?source.visited:[])],v=>Object.hasOwn(WORLD,v)&&(mode==='far'||!late(v)));
  const part=mode==='far'?farPart(source,visited):mode==='night'?nightPart(source,gems):{lamps:[],ended:false};
  if(mode==='far'){
    if(FAR[room]?.way&&part.way!==1)room='atrium';
    // on the road home one is on the road, in the atrium at its end, or still in a court: nowhere else
    if(part.way===1&&!FAR[room]&&!(room==='atrium'&&visited.includes('mistway')))room=WAY_HOME[0];
  }
  const checkpoint=WORLD[room].spawn.slice(),at=source.checkpoint;
  // (v4.9) two of the gardens were laid out anew: a place kept from before is not that place now
  if(mode==='far'&&source.laid!==2&&(room==='salt'||room==='snow')){const [x,y]=farSpawn(part,room);checkpoint[0]=x;checkpoint[1]=y;}
  else if(room===source.room&&Array.isArray(at)&&at.length===2&&at.every(Number.isFinite)&&standsAt(room,at,works)){checkpoint[0]=Math.round(at[0]);checkpoint[1]=Math.round(at[1]);}
  // (v3.8) a save of v3.7 may rest where the bell now stands: it wakes beside that ground, on the side it was on, not in the fight (the QA bot)
  const bell=WORLD[room].bell;if(bell&&Math.abs(checkpoint[0]+5-bell[0])<215&&!sealFree(WORLD[room],room,{abilities,seals,broken})){checkpoint[0]=checkpoint[0]+5<bell[0]?355:883;checkpoint[1]=254;}
  // the gentler night (and road) belongs to the hour's own record: on now, and whether it was ever on (its time is kept apart)
  const gentle=!day&&source.gentle===true,eased=!day&&(source.eased===true||gentle);
  // the harsh night (v2.11) is the other choice: never a night that was eased, and it counts the keeper's falls
  // (a harsh night whose count of falls is missing or not a number was not written by the game: it counts as fallen)
  const harsh=mode==='night'&&source.harsh===true&&!eased,fr=source.falls,counted=typeof fr==='number'&&Number.isFinite(fr)&&fr>=0;
  const falls=day?0:counted?Math.min(9999,Math.floor(fr)):harsh?1:0,secs=v=>Math.max(0,Math.min(864000,Number(v)||0));
  const past={};if(!day){past.day=secs(source.past?.day);past.gems=unique(source.past?.gems,v=>realId(v,'gems'));}if(mode==='far'){past.night=secs(source.past?.night);past.marks=unique(source.past?.marks,v=>NIGHT_MARKS.includes(v));}
  return {mode,gentle,eased,harsh,falls,...part,past,room,checkpoint,abilities,seals,broken,works,chimed:source.chimed===true&&abilities.includes('glide'),gems,visited,rev:count(source.rev,Number.MAX_SAFE_INTEGER),seconds:secs(source.seconds)};
}
/** What the keeper has found, they have: by day, by night and on the far roads (v5.0). */
export function can(save,ability){return save.abilities.includes(ability);}
/** (v5.0) Roots lie over a way that is not of this hour: out to the far gardens until the morning, and at night down to the
 *  deep and up to the glass, where there is no lantern to light. */
export const rooted=(door,save)=>!!door.dawn&&save.mode!=='far'||!!door.day&&save.mode==='night';
export function canEnter(door,save){return !rooted(door,save)&&(!door.requires||save.abilities.includes(door.requires))&&(!door.shortcut||save.seals.includes(door.shortcut))&&(!door.work||save.works.includes(door.work));}
/** The way back to the beacon from a seal's ledge: opened by that seal. */
export function returnOpen(room,save){return !!room.shortcut&&save.seals.includes(room.shortcut[3]);}
/** Shards found and not yet spent on a lantern. */
export function shardsHeld(save){return save.mode==='far'?0:Math.max(0,save.gems.length-homeLamps(save));}   // (the far gardens' lanterns cost fire, not shards)
/** Does a cut by the keeper (body top-left at bx, by; facing ±1) reach the lantern hanging at [x, y]? One rule for
 *  the game and for the test that proves every lantern can be reached. */
export function bladeReaches(lamp,bx,by,facing){const dx=lamp[0]-(bx+5),dy=lamp[1]-4-(by+9);return Math.abs(dx)<36&&Math.abs(dy)<30&&dx*facing>-10;}
export function litIn(save,id){let n=0;for(const l of save.lamps||[])if(l.startsWith(id+':'))n++;return n;}
/** How many of the home garden's lanterns burn (a far garden's are counted apart). */
export function homeLamps(save){let n=0;for(const l of save.lamps||[])if(Object.hasOwn(HOME,l.slice(0,l.indexOf(':'))))n++;return n;}
/** [burning, of how many] that decide how light a place is at night: a room's own lanterns; under the garden and over it,
 *  all of them: each one that burns lets a little more through to the roots and the panes. */
export function lightOf(save,id){
  if(Object.hasOwn(ROOMS,id)||HOME[id]?.lamps.length&&litIn(save,id))return [litIn(save,id),HOME[id].lamps.length];   // (its own lantern wakes a way at once)
  return [Math.min(homeLamps(save),LAMP_TOTAL),LAMP_TOTAL];
}
/** (v3.9) On the way home: the three lighthouses burn, the home fire is going out. */
export const homeward=save=>save.mode==='far'&&save.way===1;
export function awake(save,id){if(FAR[id])return !!FAR[id].lighthouse&&(save.lit||[]).includes(id);if(save.mode==='far')return !homeward(save)||id!=='atrium';const [n,of]=lightOf(save,id);return n===of;}
/** What the journey is about now, for the pause panel: what is asked, never where it is (v4.5, the user: "어디에 뭐가 있고는
 *  사용자가 직접 느껴야돼"). The places are told by the world: the beacon, the stones, what can be seen and not yet reached. */
export function objective(save,named=false){
  if(save.mode==='far'){
    const left=FAR_COURTS.length-save.lit.length,here=WORLD[save.room];
    if(save.ended)return '고향과 세 등대가 다시 탑니다';
    if(homeward(save))return here.way?'어둠보다 먼저 고향으로':save.room==='atrium'?'고향 봉화에 불씨를 돌려주세요':'고향의 불이 꺼져 갑니다 · 뿌리 길이 고향으로 이어집니다';
    if(!here.lighthouse)return `꺼진 먼 등대 ${left}곳`;
    return save.lit.includes(save.room)?'등대가 탑니다':'불씨를 지켜 등대까지';
  }
  if(save.mode==='night'){
    const lit=homeLamps(save);
    if(save.ended)return '긴 밤이 끝났습니다';
    if(lit>=LAMP_TOTAL&&save.duelWon)return (named?'이안이':'그가')+' 답을 기다립니다';   // (v3.4: won, not yet answered)
    if(lit>=LAMP_TOTAL)return '등불 열다섯이 탑니다 · 장미창 아래에서 그가 기다립니다';
    return `등대가 깨기까지 등불 ${LAMP_TOTAL-lit}개`;
  }
  if(save.seals.length===2)return '두 인장이 모였습니다 · 등대가 기다립니다';
  return save.seals.length?'인장 하나가 아직 돌아오지 않았습니다':'잎과 물결, 두 인장이 등대를 떠났습니다';
}
