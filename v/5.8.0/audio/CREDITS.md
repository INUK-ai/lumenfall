# LUMENFALL — where every sound comes from

Every sound that ships must have a row here before it is added to `manifest.json`. Only two kinds are accepted
(the sound bot's rule): made for this game, or CC0. No NC or SA licences; CC-BY is avoided.

## What plays today (v2.5): nothing from outside

| sound | how it is made | source | licence |
|---|---|---|---|
| effects (16 ids in `audio.js`) | synthesised at run time: Web Audio oscillators, seeded filtered noise, a generated reverb and echo | written for this game | the project's own |
| music (`music.js`) | synthesised at run time from a score written as data (D Dorian, 76 BPM, 8 bars, four states) | score composed for this game with Gemini; voices from the vendored pixelcore engine (`engine/audio/synth.js`) | the project's own; the engine is vendored with the project |

No sample, loop or recording from a third party is in the repository: every audio file below was made for this game.

## Files added later (one row per file)

| file | replaces | made with / taken from | source URL | licence | proof kept at |
|---|---|---|---|---|---|
| `audio/sfx/dash.m4a` | `audio.js` `dash` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/swing.m4a` | `audio.js` `swing` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/hit.m4a` | `audio.js` `hit` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/hurt.m4a` | `audio.js` `hurt` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/land.m4a` | `audio.js` `land` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/kindle.m4a` | `audio.js` `kindle` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/gloom.m4a` | `audio.js` `gloom` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/clink.m4a` | `audio.js` `clink` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/sfx/bell.m4a` | `audio.js` `bell` synth | Python + NumPy DSP (`generate_sfx.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_sfx.py` |
| `audio/music/bed_dorian.m4a` | `music.js` `day`/`awake` pad+bass | Python + NumPy DSP (`generate_bgm.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_bgm.py` |
| `audio/music/top_dorian.m4a` | `music.js` `day`/`awake` arp+shaker | Python + NumPy DSP (`generate_bgm.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_bgm.py` |
| `audio/music/lead_dorian.m4a` | `music.js` `day`/`awake` lead | Python + NumPy DSP (`generate_bgm.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_bgm.py` |
| `audio/music/sleep.m4a` | `music.js` `sleep` state | Python + NumPy DSP (`generate_bgm.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_bgm.py` |
| `audio/music/dawn.m4a` | `music.js` `dawn` state | Python + NumPy DSP (`generate_bgm.py`) + FFmpeg AAC-LC | N/A (made for this game) | the project's own | `audio/proof/generate_bgm.py` |

For a file made in a DAW: keep the project file and the EULA of every instrument used under `audio/proof/`.
For a file taken from a library: keep the page URL, the licence text and a dated capture under `audio/proof/`.
For a generated file: keep the tool, its terms at the time, the prompt or settings and the date.
