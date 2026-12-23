# 위험 목록

평가는 판단이지 잰 값이 아닙니다. 번호는 바꾸지도 다시 쓰지도 않습니다.

```
R1  연타만으로도 대결을 이긴다
System:        전투 (0009, 0010)
Likelihood:    medium   Impact: high   Evidence: 두 봇의 의견이 갈림 (게임 기획봇: 방향을 고정한 연타는 2겹에서 막힘 / 밸런스봇: 돌아서며 연타하면 우연히 완주)
Mitigation:    M2는 방향, M3는 자리를 묻게 하고, 공전 중의 경직은 한 움직임에 한 번만
Cheapest test: 신호 봇, 돌아서며 연타하는 봇, 방향을 고정한 연타 봇, 피하기만 하는 봇을 연타 시작 위상을 바꿔 가며 돌림
Stop/go:       방향을 고정한 연타 봇은 M2 뒤쪽 돌진에 대한 받아치기 0회, 돌아서며 연타하는 봇은 신호 봇보다 기회를 더 씀. 아니면 M2·M3 수치부터 다시 맞춤
Status:        open
```

```
R2  긴 밤을 다 하고 대결에서 막힌다
System:        전투 / 진행 (0006)
Likelihood:    medium   Impact: high   Evidence: needs validation
Mitigation:    부드러운 밤 수치, 세 번 지면 부드러운 밤을 권함, 다시 할 때 대사 없음
Cheapest test: 부드러운 밤의 신호 봇과 수동 봇, 세 번 지는 봇(권하는 창이 나오는지)
Stop/go:       부드러운 밤에서 완주하지 못하면 계속하지 않음
Status:        open
```

```
R3  보통 밤에 다 받아치면 약 32초로, 40~60초 목표보다 짧다
System:        전투 (0010)
Likelihood:    high   Impact: low   Evidence: 밸런스봇의 추정
Mitigation:    2~5번 놓친 처음 플레이가 40~60초이면 그대로 둠
Cheapest test: 봇 시간을 겹별로 기록
Status:        open
```

```
R4  480×270 화면에서 망토, 봉화를 노리는 신호, 사람의 모습이 읽히지 않는다
System:        그림 / 연출
Likelihood:    medium   Impact: medium   Evidence: needs validation
Mitigation:    pixelcore·pixelfx로 겹마다 실루엣을 바꿈, 봉화 불꽃이 떨림
Cheapest test: 실제 화면 캡처를 아트 총괄봇과 Gemini가 봄
Stop/go:       읽히지 않는다고 하면 그림을 고친 뒤 다음으로 감
Status:        open
```

```
R5  예전 저장이 깨진다 (이미 답한 저장, 밤을 마쳤지만 답하지 않은 저장, 밤 도중의 저장)
System:        저장
Likelihood:    medium   Impact: high   Evidence: verified · story.sanitizeStory, world.sanitize
Mitigation:    이미 답한 저장은 그 답을 지킴. 밤을 마쳤지만 답하지 않은 저장은 봉화에서 대결이 열림
Cheapest test: tests/world.test.mjs와 story 테스트에 저장 형태별 경우를 더함
Status:        open
```

```
R6  먼 길 '창을 연 쪽'이 너무 가혹하다
System:        먼 길 밸런스 (0008)
Likelihood:    medium   Impact: medium   Evidence: 밸런스봇 제안값, 재 보지 않음
Mitigation:    수치를 한 군데(EMBER의 열린 쪽 값)에 모음
Cheapest test: 두 갈래를 같은 출발 조건에서 수동 봇과 눈 감은 봇으로 돌림
Stop/go:       수동 봇이 열린 쪽 세 정원을 모두 마쳐야 함
Status:        open
```

## 구현 뒤 확인 (v3.4 · 2026-12-14)

모두 봇 초입니다(사람의 시간이 아님). 실제 게임 안에서, 실제 입력과 고정 프레임으로 잰 값입니다(scripts/qa-duel.js, scripts/qa-duel-edges.js).

- **R1 · 대부분 닫힘.** 칼이 접기 동안 받아치던 것을 돌진 동안에만 받아치게 바꿨다(연타가 M1을 모두 받아치던 문제).
  - 신호 봇: 순한 밤 14.8초 피격 0, 보통 밤 15.9~20.4초 피격 1, 거센 밤 14.1~17.1초 피격 1.
  - 돌아서며 연타: 보통 밤 51~54초 피격 8(한 판은 짐), 거센 밤 25~35초 피격 2~4.
  - 방향을 고정한 연타는 세 밤 모두 짐. 피하기만 하면 세 밤 모두 0겹.
  - 거센 밤의 연타가 보통 밤보다 빨리 끝나지만 관측한 판 모두 피격 2 이상이라 기준을 지킨다. 밸런스봇 판단은 유지(같은 씨앗 8개 × 위상 8개의 첫 시도 승률로 다시 볼 것).
  - 순한 밤의 연타 한 판(23.9초, 피격 1)은 신호 봇의 1.61배라 허용한다. 순한 밤은 검사에 걸지 않고 보고만 한다.
  - Codex 검토로 M3의 사정거리를 걸어서 닿는 거리로 좁힌 뒤(0010, 순한 216.5 · 보통 181.5 · 거센 166.0 px) 다시 잼: 신호 봇 순한 20.5초 피격 0, 보통 19.4초 피격 1, 거센 25.6초 피격 1. 돌아서며 연타 보통 51.4초 피격 8(한 판 짐), **거센 28.8초 피격 2 — 기준(피격 2 이상)에 딱 걸림**. 방향 고정 연타는 순한 밤에서만 112.4초(두 판 짐)에 이기고 보통·거센 밤은 짐. 피하기만 하면 세 밤 모두 짐.
- **R2 · 닫힘.** 세 번째로 지면 '부드러운 밤을 켤 수 있어요'가 뜨고 ESC에 켜기가 있다. 대결 도중 켜면 그의 수가 끝날 때 바뀌고 봉화는 가진 칸을 지킨다. 부드러운 밤의 신호 봇은 완주한다(손가락 J 버튼으로도).
- **R3 · 그대로 둠.** 보통 밤 신호 봇이 겹을 연 때: 6.8초, 11.7초, 15.9초(대사 없이). 처음 플레이의 대사와 놓침을 더하면 목표 쪽으로 늘어난다. 사람 플레이로 다시 볼 것.
- **R4 · 그림을 고침.** 아트 총괄봇과 Gemini가 같은 캡처를 보고 같은 문제를 짚었다. 접기 때 몸 전체를 두른 밝은 테두리가 외곽선처럼 보였고, 망토 조각은 풀에 묻혔고, 사람 모습은 뻣뻣했다. 고친 것은 0013의 '구현 중 바뀐 것'에 적었다. 다시 찍은 캡처를 두 번째로 보았다. 아트 총괄봇은 모두 됐다고 보았고, Gemini는 다섯 가지(M1·M2 신호가 섞임, 일어선 뒤 숙임, 서리, 빛살 틈, 아침빛 아래 조끼)를 짚었다. 넷은 고치고 캡처로 확인했다. 조끼는 두 색을 시험해도 나아지지 않아 남은 문제로 둔다(0013).
- **R5 · 닫힘.** 품질 검증봇이 찾은 두 가지를 고쳤다.
  - 대결 중 다른 창이 저장을 앞지르면, 뒤처진 창의 답은 아무것도 끝내지 않는다(기록도 연대기도 그대로, 이유를 알림).
  - v3.3에서 밤을 마쳤지만 답하지 않은 저장은 다시 열려 대결을 기다린다. 답하면 밤이 끝나되 그 판은 두 번 세지 않는다(save.tallied).
  - v3.3의 밤 도중 저장(등불 7개 이상, 맞섬 기록 없음)은 다음 어두운 방에서 한 번 맞선다.
- **R6 · 숫자를 고침.** 창을 연 쪽 첫눈 20은 먼 길 봇이 눈 마당을 못 건넜다. 18에서는 건넜지만 가장 낮은 불씨가 4였다. 밸런스봇 권고로 17로 정했고, 같은 경로에서 최소 잔량 10 전후를 목표로 다시 잰다. 수동 봇을 창을 연 쪽에서도 돌린다(play-far-open-passive).
  - 17로 다시 잰 값(봇): 창을 연 쪽 먼 길 봇과 수동 봇 모두 눈 마당 23초, 가장 낮은 불씨 **20**(목표 10 전후보다 조금 순함). 18에서 4였으니 한 단계에 크게 흔들린다. 17을 유지하고 사람 플레이로 다시 본다. 수동 봇은 박하 언덕에서 불씨가 한 번 꺼졌다(나방을 겨누지 않는 봇이라 예상한 일).

## 구현 뒤 확인 (v3.4.1 · 2026-12-15)

- **R1 · 봇으로는 닫힘, 사람 플레이는 아직.** 여러 판을 돌려 보니 남은 빈틈은 봉화 곁에서 돌아서며 연타하는 것이었다(보통 밤 첫 시도 48%). 잇단 헛칼이 무거워지고 그의 쉼이 ±15% 흔들리게 한 뒤(0014) 손 박자의 연타는 두 밤 모두 3~10%, 고른 박자의 연타도 15% 이하다(합격선 20%). 배우는 봇의 승률은 그대로다.
- **R4 · 조끼까지 풀림.** 원인은 색이 아니라 옷의 구조였다(0013의 '조끼').
- **R3에 덧붙임 · 시간이 운에 흔들린다.** 겹을 여는 수를 받아쳐야만 다음 겹으로 가고, 어떤 수가 나올지는 뽑기다. 다 받아치는 봇도 순한 밤에서 가운데값 17.7초, 가장 길면 48.7초(한 판에 수 열 번)가 걸린다. v3.4.0도 같았다. 사람이 "다 받아쳤는데 왜 안 끝나지"라고 느끼면, 여는 수가 몇 번 안에는 꼭 나오게 하는 것을 다음 버전에서 본다.

## 공개 준비 (v3.5 · 2026-12-22)

```
R7  공개본에 개인 정보가 섞인다
System:        공개 (0019)
Likelihood:    low   Impact: high   Evidence: verified · 추적 파일 312개 중 흔적은 scripts/archive.mjs 하나, 커밋 기록에 개인 주소
Mitigation:    허용 목록 내보내기, 새 기록과 가린 주소, 자동 검사, 올리기 전 사람이 목록을 봄
Cheapest test: 내보낸 폴더에 검사를 돌리고, 일부러 넣은 가짜 주소를 검사가 잡는지 봄
Stop/go:       검사에 하나라도 걸리면 올리지 않음
Status:        open
```

```
R8  시트의 응답이나 오류 화면에 계정 이메일이 보인다 (판정)
System:        기록 받기 (0022)
Likelihood:    medium   Impact: high   Evidence: needs validation
Mitigation:    사전 시험에서 응답 원문과 오류 화면을 봄
Cheapest test: 가짜 기록 50개, 잘못된 요청, 없는 주소
Stop/go:       보이면 Q16을 다시 엶
Status:        open
```

```
R9  가짜 기록이 쌓인다
System:        기록 받기 (0022)
Likelihood:    medium   Impact: medium   Evidence: inferred · 공개 코드라 보내는 형식이 보임
Mitigation:    형식·범위 검사, 같은 번호의 연속 전송 제한, 하루 상한, 페이지에 "보낸 기록 기준" 표시
Cheapest test: 사전 시험에서 범위 밖 값과 연속 전송을 보냄
Stop/go:       막히지 않으면 통계에서 빼는 규칙을 더함
Status:        open
```

```
R10  Apps Script가 느리거나 하루 한도에 걸린다
System:        기록 받기 (0022)
Likelihood:    medium   Impact: low   Evidence: assumed · 한도는 Google 문서로 확인할 것
Mitigation:    모아서 보내고 통계를 잠시 저장, 실패하면 모두의 기록만 빔
Cheapest test: 사전 시험에서 걸린 시간을 잼
Stop/go:       게임이 기다리게 되면 보내기를 줄임
Status:        open
```

```
R11  영어 글이 판이나 대사 칸을 넘친다
System:        글 (0018)
Likelihood:    medium   Impact: medium   Evidence: needs validation
Mitigation:    화면 검사를 두 언어로, 아트 총괄봇과 Gemini가 봄
Cheapest test: frame·story 검사를 ?lang=en으로
Stop/go:       넘치면 글을 줄이거나 칸을 늘림
Status:        open
```

```
R12  pixelcore의 저작권자 이름이 없다
System:        라이선스 (0019)
Likelihood:    low   Impact: low   Evidence: verified · SKILL.md에 license: MIT만 있음
Mitigation:    받은 그대로 MIT로 고지하고 이름이 없음을 적음
Cheapest test: —
Stop/go:       —
Status:        open
```

```
R13  동의를 묻는 줄이 첫인상을 해친다
System:        첫 화면 (0023)
Likelihood:    medium   Impact: low   Evidence: needs validation
Mitigation:    한 줄, 고르기 전에도 게임을 시작할 수 있음(그동안은 보내지 않음), 게임 기획봇이 봄
Cheapest test: 처음 화면 캡처
Stop/go:       가리면 자리를 옮김
Status:        open

R14  쫓아오는 몬스터가 첫 3분을 어렵게 만든다
System:        전투 (0024)
Likelihood:    medium   Impact: high   Evidence: 봇은 끝까지 가지만 처음 하는 사람은 재지 못함
Mitigation:    보고 멈칫하고 웅크린 뒤에 덮침, 덮칠 때만 다침, 쉬는 등불과 방 입구에는 오지 않음
Cheapest test: 처음 하는 사람에게 첫 세 방을 시켜 잃은 하트를 셈
Stop/go:       세 방에서 두 번 넘게 쓰러지면 발견 거리부터 줄임
Status:        open

R15  끝으로 걸어가다 원치 않게 방을 옮긴다
System:        이동 (0024)
Likelihood:    low      Impact: medium   Evidence: 누른 채 넘어가도 되돌아오지 않음은 검사로 확인
Mitigation:    끝에 가까우면 이어진 방의 이름이 보임, 돌아서면 바로 되돌아감
Cheapest test: 첫 플레이에서 넘자마자 되돌아간 횟수
Stop/go:       방마다 한 번 넘게 나오면 넘어가는 자리를 끝에서 더 바깥으로 옮김
Status:        open
```

## R16 · 등껍질을 앞에서만 치다 지친다 (v3.7)

```
Failure:       돌등벌레의 앞을 계속 베며 하트를 잃고, 내려찍기를 떠올리지 못함
Evidence:      마구 치는 봇이 깊은 돌수로에서 하트 5개를 잃음 (규칙을 아는 봇은 0개)
Impact:        medium
Mitigation:    처음 들켰을 때의 안내, 칼이 튕기는 소리와 뒤로 밀림, 방 입구의 쉬는 등불
Cheapest test: 첫 플레이에서 깊은 돌수로에 머문 시간과 쓰러진 횟수
Stop/go:       두 번 넘게 쓰러지는 사람이 셋 중 하나를 넘으면 앞에서 칠 때의 밀림을 키움
Status:        open
```

## R17 · 귀향길에서 어둠이 무섭기보다 답답하다 (v3.9)

```
Failure:       벽 뒤에서 바람을 기다리는 동안 어둠에 거듭 먹혀 달리는 맛이 사라짐
Evidence:      벽마다 머뭇거리는 봇이 4~6번 다시 시작함 (다른 두 봇은 80판 가운데 2판에서만 한 번 꺼짐). 사람은 재지 못함
Impact:        high
Mitigation:    돌풍 동안 어둠도 느려짐, 같은 방에서 꺼질 때마다 8% 느려짐, 세 번 꺼지면 부드러운 길 안내
Cheapest test: 처음 하는 사람의 귀향길 시간과 불씨가 꺼진 횟수
Stop/go:       네 번 넘게 꺼지는 사람이 셋 중 하나를 넘으면 어둠의 빠르기부터 낮춤
Status:        open
```
