# LUMENFALL — The Forgotten Garden

A small pixel-art metroidvania that runs in the browser. Nothing to install.

**Play:** https://inuk-ai.github.io/lumenfall/ · 한국어 (an English version is on the way)

In an underground garden whose sky was closed long ago, a keeper carries the last lantern through seven rooms,
and through the ones found above and below them.
It is one journey: by day, through **the long night** (light fifteen lamps in the dark, and meet the neighbour
who stayed behind), and out into the morning, to **the far gardens** and home again.

| | Keys (change them in *Keys*) | Touch |
|---|---|---|
| move | ← → or A D | ◀ ▶ |
| jump | Space, Z or K | ↑ |
| attack | J or X | J |
| dash | Shift, C or L | ⇢ |
| stomp (once found) | in the air: ↓ + attack | ▼ |
| glide (once found) | keep jump held after the second jump, or in a column of wind | keep ↑ held |
| look · next | E or Enter | E |
| drop through a ledge | ↓ or S | ▼ (with the stomp) |
| map · chronicle | M · N | icons |
| pause | Esc or P | Ⅱ |

## Your data

- Progress, settings and a log of your own runs (shown on the records page, `records.html`) stay in this browser
  (`localStorage`).
- Once, on the title, the game asks whether you want to add your play record, without your name, to the shared
  records (보태기 / 아니요). Until you say yes nothing is sent, and only runs played after that are. They would go to the
  author's Google Sheet through Google Apps Script; Google handles the connection (your IP address, for one), which
  neither the game nor the sheet records. The records page shows exactly what would be sent. Switching it off, on the
  records page or at the foot of the pause menu, stops sending and asks for what was sent to be deleted.
- Sending is not open yet in this version: nothing leaves the browser.
- The game loads no fonts, scripts or trackers from other sites.

## Run it yourself

Needs Node.js 22 or later, and nothing else.

```
node server.mjs          # http://localhost:5173
npm test                 # unit tests
npm run build            # copies the static site to dist/
```

The files under `scripts/*.json` are browser scenarios for the pixelcore harness, which is not included here.

## Credits

Made by **INUK-ai**, with AI tools: Claude (Anthropic), Codex (OpenAI) and Gemini (Google) wrote and reviewed much of
the code, the text, the art (drawn in code) and the sounds.
Engine: pixelcore. Effects: pixelfx by Patch and Hugo Duprez. Fonts: Galmuri by Lee Minseo, Noto Sans KR.
Sounds: this game's own scores and recipes, played on public-domain (CC0) recordings, chiefly by Versilian Studios. Details and licences: `THIRD_PARTY_NOTICES.md`.

## Licence

MIT (`LICENSE`) for the game: code, art and sounds. The parts in `THIRD_PARTY_NOTICES.md` keep their own licences.

---

# LUMENFALL · 잊힌 정원

브라우저에서 바로 하는 작은 픽셀 아트 메트로배니아입니다. 설치할 것이 없습니다.

**하기:** https://inuk-ai.github.io/lumenfall/ · 한국어(영어판을 준비하고 있습니다)

하늘이 닫힌 땅속 정원에서, 등지기가 마지막 등불을 들고 걷습니다. 여정은 하나로 이어집니다. 고향 뜰에서 시작해
뿌리 아래와 유리 천장을 지나고, 밤을 건너, 바깥의 먼 정원들까지 갔다가 돌아옵니다.

## 기록

- 진행과 설정, 그리고 기록 페이지(`records.html`)에 보이는 내 판의 기록은 이 브라우저 안(`localStorage`)에만 남습니다.
- 타이틀에서 한 번, 이름 없는 플레이 기록을 '모두의 기록'에 보탤지 묻습니다(보태기 / 아니요). 보태기를 누르기
  전에는 아무것도 보내지 않고, 누른 뒤에 한 판만 보냅니다. 받는 곳은 만든 이의 Google 스프레드시트(Google Apps
  Script)이고, 연결 정보(IP 주소 같은 것)는 Google이 다룰 뿐 게임과 시트는 적지 않습니다. 보낼 내용은 기록 페이지에
  그대로 보입니다. 기록 페이지나 잠시 쉬기 화면 아래에서 끄면 보내기를 멈추고 보낸 기록을 지워 달라고 보냅니다.
- 이 버전에서는 아직 보내기가 열리지 않았습니다. 브라우저 밖으로 나가는 것은 없습니다.
- 다른 사이트에서 글꼴, 스크립트, 추적기를 불러오지 않습니다.

## 만든 이

**INUK-ai**. 코드, 글, (코드로 그린) 그림, 소리의 많은 부분을 AI 도구 Claude(Anthropic), Codex(OpenAI),
Gemini(Google)가 쓰고 검토했습니다. 엔진 pixelcore, 효과 pixelfx(Patch, Hugo Duprez), 글꼴 Galmuri(Lee Minseo)·
Noto Sans KR. 음악과 소리는 이 게임의 악보를 공개 도메인(CC0) 녹음, 주로 Versilian Studios의 악기로 연주해 만들었습니다. 자세한 내용과 라이선스는 `THIRD_PARTY_NOTICES.md`.

## 라이선스

게임(코드, 그림, 소리)은 MIT(`LICENSE`). `THIRD_PARTY_NOTICES.md`의 부분은 각자의 라이선스를 따릅니다.
