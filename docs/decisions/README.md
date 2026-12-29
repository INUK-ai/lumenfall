# 결정 기록

LUMENFALL의 설계 결정과 위험 목록입니다. 각 결정은 한 파일에 담겨 있고, 파일 번호는 바꾸지도 다시 쓰지도 않습니다.

## 이야기 개편 (2026-12-14, 사용자 승인)

- 계기: "이야기가 납득이 잘 안 되고, 지킴이들을 만나 진상을 아는 데 큰 위기가 없다"는 사용자의 지적
- 범위: 청사진의 세 단계(장미창 대결, 대결 전 등장과 이름, 먼 길의 갈래)를 나누지 않고 **한 버전(3.4.0)으로 완성합니다**(사용자 선택)
- 진행 방식: 구현 전과 후에 Codex·Gemini·Orca 봇의 검토를 받고, 확인을 마치면 Drive에 보관합니다. 커밋은 사용자가 요청할 때만 합니다.

| ID | 결정 | 파일 |
|---|---|---|
| Q1 | 이름 있는 적과 대결 | [0001](0001-named-antagonist-duel.md) |
| Q2 | 틀은 유지하고 이야기와 결말을 교체 | [0002](0002-keep-frame-replace-story.md) |
| Q3 | 깨움과 빌림을 가름 | [0003](0003-waking-vs-borrowing.md) |
| Q4 | 대결 안에서 양쪽을 듣고 곧바로 선택 | [0004](0004-both-sides-in-the-duel.md) |
| Q5 | 한 줄 + 짧은 맞섬 + 대결 | [0005](0005-line-meeting-duel.md) |
| Q6 | 지면 처음부터, 다시 할 때는 대사 없이 | [0006](0006-lose-restart-without-lines.md) |
| Q7 | 기억 21개를 다 모으면 이름을 불러 줌 | [0007](0007-memories-give-his-name.md) |
| Q8 | 먼 길은 답에 따라 글과 놀이가 갈림 | [0008](0008-far-road-splits-by-answer.md) |
| D1 | 받아치기 창 = 접기 + 돌진 | [0009](0009-parry-window.md) |
| D2 | 움직임 셋과 공격표 | [0010](0010-three-moves.md) |
| D3 | 대결 중에는 빛이 지켜 주지 않음 | [0011](0011-light-does-not-protect.md) |
| D4 | 맞섬은 등불 7개 뒤 처음 들어가는 어두운 방에서 | [0012](0012-meeting-after-seven-lamps.md) |
| D5 | 그의 이름은 이안, 그리고 대사 | [0013](0013-ian-and-lines.md) |
| D6 | 서두른 칼은 무거워지고, 그의 쉼은 고르지 않다 (v3.4.1) | [0014](0014-haste-weighs.md) |
| D7 | 그림이 창을 가득 채운다 (v3.4.2) | [0015](0015-fill-the-window.md) |

## 공개 준비 (v3.5 · 2026-12-21~22, 사용자 승인)

- 계기: "커밋하고 공개 준비를 하자". game-plan으로 정함(Q14는 쓰지 않은 번호)
- 순서: v3.5.0 공개 바탕(내보내기와 개인 정보 검사, 라이선스, 크레딧, 글꼴, 동의, 내 기록) → v3.5.1 영어 → v3.5.2 모두의 기록(사전 시험 뒤) → 올리기 전에 다시 묻기

| ID | 결정 | 파일 |
|---|---|---|
| Q9 | GitHub Pages에 올린다 | [0016](0016-github-pages.md) |
| Q10 | 내 기록과 다른 사람의 기록을 보는 페이지 | [0017](0017-records-page.md) |
| Q11 | 영어를 더한다 | [0018](0018-english.md) |
| Q12 | 소스를 MIT로 공개하고, 개인 정보는 공개하지 않는다 | [0019](0019-open-source-no-personal-info.md) |
| Q13 | 언어는 브라우저 언어로 정하고 바꿀 수 있다 | [0020](0020-language-choice.md) |
| Q15 | 만든 이는 INUK-ai로만 적는다 | [0021](0021-credit-name.md) |
| Q16 | 다른 사람의 기록은 Google 스프레드시트로 받는다 (조건부) | [0022](0022-records-in-google-sheet.md) |
| Q17 | 기록 보내기는 처음 한 번 묻고, 언제든 끈다 | [0023](0023-ask-once.md) |
| Q18 | 답하지 않고 시작했으면 ESC 판과 첫 엔딩에도 조용히 둔다 | [0023](0023-ask-once.md) |
| Q19 | 조작 방식과 키를 바꿨는지 두 칸을 보낸다 | [0023](0023-ask-once.md) |

## 이어지는 정원 (v3.6 · 2026-12-23, 사용자 요청)

| ID | 결정 | 파일 |
|---|---|---|
| D8 | 문 대신 끝으로 걸어가고, 길과 장애물을 갈라 그리고, 몬스터는 쫓아온다 | [0024](0024-edges-ways-and-chasing.md) |

## 지하 모험 (v3.7 · 2026-12-23, 사용자 답)

| ID | 결정 | 파일 |
|---|---|---|
| D9 | 울림 내려찍기, 새 몬스터 둘, 인장으로 가는 길목의 보스 | [0025](0025-underground-and-stomp.md) |
| D10 | 보스 "금 간 종의 여운": 여는 법 셋, 재우는 법 하나 | [0026](0026-the-cracked-toll.md) |
| D11 | 먼 길의 위기: 어둠에 쫓기는 귀향 | [0027](0027-the-way-home.md) |
| D12 | 하늘 모험: 온실 지붕 위의 네 방과 잎새 활공 | [0028](0028-the-sky.md) |
| D13 | 보이는 몸: 자세는 이어지고, 규칙은 그대로다 | [0029](0029-one-body.md) |
| D14 | 안내는 처음 한 번, 그 뒤는 조용히 | [0030](0030-fewer-words.md) |
| D15 | 등지기의 앞은 가장 밝은 곳, 칼은 네 동작 | [0031](0031-front-and-four-cuts.md) |
| D16 | 등지기는 벽과 같은 방식으로 그린다 | [0032](0032-keeper-drawn-like-the-walls.md) |
| D17 | 사람 이안도 등지기와 같은 방식으로 그린다 | [0033](0033-ian-drawn-like-the-keeper.md) |
| D18 | 발판과 두 보스도 같은 알갱이로 그린다 | [0034](0034-ledges-and-bosses-in-the-same-grain.md) |
| D19 | 알려 주지 않고, 알아보게 한다(읽지 않은 것의 빛, 직접 표시하는 지도, 동작) | [0035](0035-the-player-finds-out.md) |
| D20 | 능력은 더 멀리 가는 발이 아니라 세상을 움직이는 손이다(바람개비, 물레, 뗏목: v4.6) | [0036](0036-wind-and-water.md) |
| D21 | 날갯짓은 새벽꽃을 깨우고, 종의 떨림은 그것을 다시 재운다(v4.7) | [0037](0037-wings-and-the-bell.md) |
| D22 | 내려찍기는 맑은 울림을 보내고, 울림은 종의 떨림에 답한다(v4.8) | [0038](0038-the-clean-ring.md) |
| D23 | 나간 쪽의 반대편에서 나온다(v4.9) | [0039](0039-out-by-the-opposite-side.md) |
| D24 | 달리기와 대시에 무게를 싣는다(v4.9) | [0040](0040-weight-in-the-run-and-the-dash.md) |
| D25 | 여정은 하나다: 낮, 밤, 아침, 귀향(v5.0) | [0041](0041-one-journey.md) |
| D26 | 작은 것들도 모두 같은 알갱이로 그린다(v5.0) | [0042](0042-small-things-in-the-same-grain.md) |
| D27 | 인물은 원화를 그대로 도트로 바꾼다(v5.1) | [0043](0043-people-out-of-the-concept-art.md) |
| D28 | 규칙은 단위로, 그림은 px로: 화면을 640×360으로 넓히고 세상을 등지기에 맞춘다(v5.2) | [0044](0044-units-and-px.md) |
| D29 | 글보다 그림이 먼저 말한다: 물건 위의 표시, 그림 도움말, 그림 목표와 타일 메뉴(v5.3) | [0045](0045-pictures-before-words.md) |
| D30 | 첫 시작은 글이 아니라 게임 안의 짧은 장면으로 말한다(v5.4) | [0046](0046-the-first-moments.md) |
| D31 | 밤, 아침, 두 큰 상대, 새 땅 다섯 곳도 게임 안의 짧은 장면으로 한 번씩 보인다(v5.5) | [0047](0047-the-other-scenes.md) |
| D32 | 다시 서기 전부터 누르고 있던 방향키는 걷되 구멍 턱을 넘지 않는다(v5.5.1) | [0048](0048-a-held-key-stops-at-the-lip.md) |
| D33 | 구역마다 짓는 법, 자라는 것, 빛, 공기가 다르다(v5.6) | [0049](0049-every-region-its-own-place.md) |
| D34 | 적마다 첫 대답이 다르고, 보스의 박자가 한 번씩 어긋난다(v5.7) | [0050](0050-each-creature-its-own-answer.md) |
| D35 | 지나가기만 하던 방 셋이 저마다 하나를 묻는다(v5.8) | [0051](0051-three-rooms-with-a-question.md) |
| D36 | 먼 땅마다 달아나던 것이 답이 된다(v5.9) | [0052](0052-each-far-land-asks-one-thing.md) |
| D37 | 하늘 방은 활공으로 묻는다(v5.10) | [0053](0053-the-sky-rooms-ask-for-the-wings.md) |
| D38 | 방마다 빛의 이야기가 있다(v5.10) | [0054](0054-every-room-has-a-story-of-its-light.md) |
| D39 | 방에는 큰 것이 하나 있고, 공중에 뜬 것은 없다(v5.11) | [0055](0055-every-room-has-one-great-thing-and-nothing-hangs-in-the-air.md) |
| D40 | 적과 소품은 빚어서 빛을 비춘다(v5.12) | [0056](0056-creatures-and-things-are-moulded-and-lit.md) |
| D41 | 발판은 어디인지, 장치는 어떤 상태인지 모양으로 말한다(v5.13) | [0057](0057-a-ledge-shows-where-it-is-and-works-show-how-they-stand.md) |
| D42 | 주어지는 것은 귀해 보인다(v5.14) | [0058](0058-what-is-given-looks-given.md) |
| D43 | 지도는 지도이고, 첫 화면은 정원이다(v5.15) | [0059](0059-the-map-is-a-map-and-the-title-is-the-garden.md) |
| D44 | 맞서는 상대는 볼 만해야 한다(v5.16) | [0060](0060-who-is-fought-is-worth-looking-at.md) |
| D45 | 넷을 이어 쓰는 마지막 길. 아무것도 주지 않고, 끝은 유리 안쪽이다(v6.0) | [0061](0061-a-last-way-over-the-glass.md) |
| D46 | 끝은 땅속의 긴 그림 한 장이고, 쉼은 종이 한 장이다(v6.1) | [0062](0062-the-end-is-one-long-picture-in-the-earth.md) |
| D47 | 책은 한 권이고, 노는 화면은 비어 있다(v6.2) | [0063](0063-one-book-and-a-quiet-picture.md) |
| D48 | 비어 있던 끝이 무엇을 묻는다(v6.3) | [0064](0064-the-empty-ends-ask-something.md) |
| D49 | 땅마다 제 노래가 있다(v6.4) | [0065](0065-every-land-has-its-own-song.md) |
| D50 | 몸이 하는 일이 그대로 보인다(v6.5) | [0066](0066-the-body-says-it.md) |
| D51 | 화면은 한 손으로 쓰고, 키는 한 번만 소개한다(v6.6) | [0067](0067-one-hand-and-each-key-once.md) |
| D52 | 은거울 길: 빛을 데리고 가는 지역(v6.7) | [0068](0068-the-light-that-is-led.md) |
| D53 | 내려놓은 빛: 등불을 두고 어둠을 걷는다(v6.8부터) | [0069](0069-the-light-that-is-laid-down.md) |
| D54 | 빈 등대: 불을 찾는 빛의 눈길을 이끈다, 남는 불씨(v6.9부터) | [0070](0070-the-empty-lighthouse.md) |
| D55 | 능력은 얻을 때 한 번 말하고, 그 뒤로는 찾아보는 사람에게만(v6.9부터) | [0071](0071-a-gift-says-it-once.md) |
| D56 | 틀을 없애고, 빛이 닿은 것만 보여 준다(v6.10부터) | [0072](0072-light-instead-of-frames.md) |
| D57 | 글은 매끈한 세리프 하나로, 키는 칸 없이(v6.11부터) | [0073](0073-keys-without-caps.md) |
| D58 | 말은 설명하지 않는다. 사실은 두 줄을 나란히 놓아야 나온다(v6.12부터) | [0074](0074-words-that-do-not-explain.md) |
| D59 | 아침은 넷이 함께 만들었다. 지금 보스는 기믹, 메인 보스는 지킴이(v7.0부터) | [0075](0075-the-four-made-the-morning.md) |

영어(처음 계획의 v3.5.1)와 모두의 기록(v3.5.2)은 이 버전 뒤로 미룹니다.

위험: [risks.md](risks.md) (R1~R20)
