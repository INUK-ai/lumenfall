# LUMENFALL — where every sound comes from

Every sound that ships must have a row here before it is added to `manifest.json`. Only two kinds are accepted
(the sound bot's rule): made for this game, or CC0. No NC or SA licences; CC-BY is avoided.

Since v6.4 the music and the keeper's own sounds are made of recordings: real instruments playing this game's scores, and cloth,
boots, stone and metal laid together by this game's recipes. What each file is made of stands below.

## What code still plays

| sound | how it is made | licence |
|---|---|---|
| the effects of `audio.js` that have no file, and any that has one until it is here | synthesised at run time: Web Audio oscillators, seeded filtered noise, a generated reverb and echo | the project's own |
| the music while its files are on their way (`music.js`) | synthesised at run time from a score written as data (D Dorian, 76 BPM, 8 bars), composed for this game with Gemini; voices from the vendored pixelcore engine (`engine/audio/synth.js`) | the project's own; the engine is vendored with the project |

<!-- files: written by audio/proof/credits.py -->
## Files

Everything recorded is **CC0 1.0** (public domain): nobody has to be named, and here they are all the same.

- VSCO 2 CE (Versilian Studios, Chamber Orchestra 2 Community Edition): https://github.com/sgossner/VSCO-2-CE
- VCSL (Versilian Community Sample Library): https://github.com/sgossner/VCSL
- fantasy-sound-effects-tinysized-sfx: https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx
- rpg-sound-pack: https://opengameart.org/content/rpg-sound-pack
- 100-cc0-sfx: https://opengameart.org/content/100-cc0-sfx
- 100-cc0-sfx-2: https://opengameart.org/content/100-cc0-sfx-2
- 100-cc0-metal-and-wood-sfx: https://opengameart.org/content/100-cc0-metal-and-wood-sfx

The scores are this game's own (`audio/proof/scores.py`). The libraries are not in the repository; `audio/proof/library.py` says which
folders are used, `render.py` plays the scores on them, `foley.py` lays the effects together, `pack.py` encodes (FFmpeg, AAC-LC).

| file | what it is | recordings it is made of |
|---|---|---|
| `audio/sfx/foot-1.m4a` | effect `foot` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), footstep_01 (100-cc0-sfx-2) |
| `audio/sfx/foot-2.m4a` | effect `foot` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), footstep_02 (100-cc0-sfx-2) |
| `audio/sfx/foot-3.m4a` | effect `foot` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), footstep_01 (100-cc0-sfx-2) |
| `audio/sfx/foot-4.m4a` | effect `foot` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), footstep_02 (100-cc0-sfx-2) |
| `audio/sfx/foot-wet-1.m4a` | effect `foot-wet` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), footstep_wet_01 (100-cc0-sfx-2) |
| `audio/sfx/foot-wet-2.m4a` | effect `foot-wet` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), footstep_wet_02 (100-cc0-sfx-2) |
| `audio/sfx/foot-wet-3.m4a` | effect `foot-wet` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), footstep_wet_03 (100-cc0-sfx-2) |
| `audio/sfx/foot-earth-1.m4a` | effect `foot-earth` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), soil-steps-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/foot-earth-2.m4a` | effect `foot-earth` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), soil-steps-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/foot-earth-3.m4a` | effect `foot-earth` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), soil-steps-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/scuff-1.m4a` | effect `scuff` | soil-steps-01 (fantasy-sound-effects-tinysized-sfx), stones_02 (100-cc0-sfx-2), boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/scuff-2.m4a` | effect `scuff` | soil-steps-01 (fantasy-sound-effects-tinysized-sfx), stones_02 (100-cc0-sfx-2), boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/scuff-3.m4a` | effect `scuff` | soil-steps-01 (fantasy-sound-effects-tinysized-sfx), stones_02 (100-cc0-sfx-2), boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/blade-stone-1.m4a` | effect `blade-stone` | metal-hammer-hit-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_08 (100-cc0-metal-and-wood-sfx), stones_02 (100-cc0-sfx-2) |
| `audio/sfx/blade-stone-2.m4a` | effect `blade-stone` | metal-hammer-hit-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_08 (100-cc0-metal-and-wood-sfx), stones_02 (100-cc0-sfx-2) |
| `audio/sfx/step.m4a` | effect `step` | wood_hit_05 (100-cc0-metal-and-wood-sfx) |
| `audio/sfx/jump-1.m4a` | effect `jump` | cloth (rpg-sound-pack), air_01 (100-cc0-sfx-2), boots-leather-jump-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/jump-2.m4a` | effect `jump` | cloth-pouch-shake-02 (fantasy-sound-effects-tinysized-sfx), air_01 (100-cc0-sfx-2), boots-leather-jump-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/jump-3.m4a` | effect `jump` | cloth (rpg-sound-pack), air_01 (100-cc0-sfx-2), boots-leather-jump-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/double-1.m4a` | effect `double` | air_01 (100-cc0-sfx-2), cloth-pouch-shake-01 (fantasy-sound-effects-tinysized-sfx), harp (VCSL) |
| `audio/sfx/double-2.m4a` | effect `double` | air_01 (100-cc0-sfx-2), cloth-pouch-shake-01 (fantasy-sound-effects-tinysized-sfx), harp (VCSL) |
| `audio/sfx/land-1.m4a` | effect `land` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), cloth-heavy (rpg-sound-pack) |
| `audio/sfx/land-2.m4a` | effect `land` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), cloth (rpg-sound-pack) |
| `audio/sfx/land-3.m4a` | effect `land` | boots-leather-step-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx), cloth-pouch-shake-02 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/dash-1.m4a` | effect `dash` | air_01 (100-cc0-sfx-2), cloth-heavy (rpg-sound-pack), cloth-pouch-shake-02 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/dash-2.m4a` | effect `dash` | air_01 (100-cc0-sfx-2), cloth-heavy (rpg-sound-pack), cloth-pouch-shake-02 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/dash-3.m4a` | effect `dash` | air_01 (100-cc0-sfx-2), cloth-heavy (rpg-sound-pack), cloth-pouch-shake-02 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/swing-1.m4a` | effect `swing` | air_01 (100-cc0-sfx-2), swing (rpg-sound-pack), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/swing-2.m4a` | effect `swing` | air_01 (100-cc0-sfx-2), swing2 (rpg-sound-pack), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/swing-3.m4a` | effect `swing` | air_01 (100-cc0-sfx-2), swing3 (rpg-sound-pack), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/swing-rise-1.m4a` | effect `swing-rise` | air_01 (100-cc0-sfx-2), swing2 (rpg-sound-pack), seax-unsheathe-02 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/swing-rise-2.m4a` | effect `swing-rise` | air_01 (100-cc0-sfx-2), swing3 (rpg-sound-pack), seax-unsheathe-02 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/swing-thrust-1.m4a` | effect `swing-thrust` | knife-unsheathe-02 (fantasy-sound-effects-tinysized-sfx), air_01 (100-cc0-sfx-2), swing3 (rpg-sound-pack) |
| `audio/sfx/swing-thrust-2.m4a` | effect `swing-thrust` | knife-unsheathe-02 (fantasy-sound-effects-tinysized-sfx), air_01 (100-cc0-sfx-2), swing3 (rpg-sound-pack) |
| `audio/sfx/swing-air-1.m4a` | effect `swing-air` | air_01 (100-cc0-sfx-2), cloth (rpg-sound-pack) |
| `audio/sfx/swing-air-2.m4a` | effect `swing-air` | air_01 (100-cc0-sfx-2), cloth (rpg-sound-pack) |
| `audio/sfx/hit-1.m4a` | effect `hit` | wood_hit_09 (100-cc0-metal-and-wood-sfx), apple-cut-01 (fantasy-sound-effects-tinysized-sfx), quiver-leather-squeeze-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_01 (100-cc0-metal-and-wood-sfx), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/hit-2.m4a` | effect `hit` | wood_hit_09 (100-cc0-metal-and-wood-sfx), apple-cut-02 (fantasy-sound-effects-tinysized-sfx), quiver-leather-squeeze-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_06 (100-cc0-metal-and-wood-sfx), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/hit-3.m4a` | effect `hit` | wood_hit_09 (100-cc0-metal-and-wood-sfx), apple-cut-03 (fantasy-sound-effects-tinysized-sfx), quiver-leather-squeeze-01 (fantasy-sound-effects-tinysized-sfx), wood_cracking_03 (100-cc0-metal-and-wood-sfx), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/hit-4.m4a` | effect `hit` | wood_hit_09 (100-cc0-metal-and-wood-sfx), apple-cut-01 (fantasy-sound-effects-tinysized-sfx), quiver-leather-squeeze-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_03 (100-cc0-metal-and-wood-sfx), seax-unsheathe-01 (fantasy-sound-effects-tinysized-sfx) |
| `audio/sfx/clink-1.m4a` | effect `clink` | sword-clash-01 (fantasy-sound-effects-tinysized-sfx), metal-hammer-hit-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx) |
| `audio/sfx/clink-2.m4a` | effect `clink` | sword-clash-04 (fantasy-sound-effects-tinysized-sfx), metal-hammer-hit-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx) |
| `audio/sfx/clink-3.m4a` | effect `clink` | sword-clash-02 (fantasy-sound-effects-tinysized-sfx), metal-hammer-hit-01 (fantasy-sound-effects-tinysized-sfx), wood_hit_09 (100-cc0-metal-and-wood-sfx) |
| `audio/sfx/hurt-1.m4a` | effect `hurt` | slam_02 (100-cc0-sfx), cover-paper-tear-01 (fantasy-sound-effects-tinysized-sfx), cloth-heavy (rpg-sound-pack), cellotrem (VSCO 2 CE) |
| `audio/sfx/hurt-2.m4a` | effect `hurt` | slam_02 (100-cc0-sfx), cover-paper-tear-01 (fantasy-sound-effects-tinysized-sfx), cloth-heavy (rpg-sound-pack), cellotrem (VSCO 2 CE) |
| `audio/sfx/kindle.m4a` | effect `kindle` | match-light-01 (fantasy-sound-effects-tinysized-sfx), air_01 (100-cc0-sfx-2), harp (VCSL) |
| `audio/sfx/gloom-1.m4a` | effect `gloom` | cloth (rpg-sound-pack), air_01 (100-cc0-sfx-2), cellotrem (VSCO 2 CE) |
| `audio/sfx/gloom-2.m4a` | effect `gloom` | cloth (rpg-sound-pack), air_01 (100-cc0-sfx-2), cellotrem (VSCO 2 CE) |
| `audio/sfx/bell.m4a` | effect `bell` | tubular (VCSL), pedal (VCSL), brake (VCSL) |
| `audio/sfx/stomp-1.m4a` | effect `stomp` | bigdrum (VCSL), slam_03 (100-cc0-sfx), stones_01 (100-cc0-sfx-2), stones_03 (100-cc0-sfx-2) |
| `audio/sfx/stomp-2.m4a` | effect `stomp` | bigdrum (VCSL), slam_03 (100-cc0-sfx), stones_02 (100-cc0-sfx-2), stones_03 (100-cc0-sfx-2) |
| `audio/sfx/stomp-draw.m4a` | effect `stomp-draw` | cloth-heavy (rpg-sound-pack) |
| `audio/sfx/slab.m4a` | effect `slab` | slam_03 (100-cc0-sfx), wood_slam_04 (100-cc0-metal-and-wood-sfx), stones_01 (100-cc0-sfx-2), stones_02 (100-cc0-sfx-2), stones_03 (100-cc0-sfx-2) |
| `audio/sfx/slab-stir.m4a` | effect `slab-stir` | stones_02 (100-cc0-sfx-2), wood_hit_08 (100-cc0-metal-and-wood-sfx) |
| `audio/sfx/deny.m4a` | effect `deny` | wood_hit_08 (100-cc0-metal-and-wood-sfx) |
| `audio/sfx/note-bar-D4.m4a` | the tuned cues of `audio.js` | vibes (VCSL) |
| `audio/sfx/note-bar-A4.m4a` | the tuned cues of `audio.js` | vibes (VCSL) |
| `audio/sfx/note-bar-E5.m4a` | the tuned cues of `audio.js` | vibes (VCSL) |
| `audio/sfx/note-bar-C6.m4a` | the tuned cues of `audio.js` | vibes (VCSL) |
| `audio/sfx/note-string-D3.m4a` | the tuned cues of `audio.js` | harp (VCSL) |
| `audio/sfx/note-string-A3.m4a` | the tuned cues of `audio.js` | harp (VCSL) |
| `audio/sfx/note-string-E4.m4a` | the tuned cues of `audio.js` | harp (VCSL) |
| `audio/sfx/note-string-C5.m4a` | the tuned cues of `audio.js` | harp (VCSL) |
| `audio/music/home-bed.m4a` | the piece "home", part "bed" | cello (VSCO 2 CE), viola (VSCO 2 CE), harp (VCSL), basspizz (VSCO 2 CE) |
| `audio/music/home-sleep.m4a` | the piece "home", part "sleep" | cello (VSCO 2 CE), viola (VSCO 2 CE), vibesbow (VCSL), piano (VSCO 2 CE) |
| `audio/music/home-top.m4a` | the piece "home", part "top" | harp (VCSL), piano (VSCO 2 CE) |
| `audio/music/home-voice.m4a` | the piece "home", part "voice" | tenorrec (VCSL) |
| `audio/music/home-voice2.m4a` | the piece "home", part "voice2" | violin (VSCO 2 CE) |
| `audio/music/dawn-bed.m4a` | the piece "dawn", part "bed" | cello (VSCO 2 CE), viola (VSCO 2 CE), violins (VSCO 2 CE), harp (VCSL), basspizz (VSCO 2 CE), glock (VCSL) |
| `audio/music/dawn-voice.m4a` | the piece "dawn", part "voice" | flute (VSCO 2 CE) |
| `audio/music/water-bed.m4a` | the piece "water", part "bed" | cello (VSCO 2 CE), viola (VSCO 2 CE), bigharp (VCSL), cellopizz (VSCO 2 CE), marimba (VCSL), vibes (VCSL) |
| `audio/music/water-voice.m4a` | the piece "water", part "voice" | altorec (VCSL) |
| `audio/music/bell-bed.m4a` | the piece "bell", part "bed" | organ (VCSL), pedal (VCSL), tubular (VCSL), chimes (VCSL), harp (VCSL) |
| `audio/music/bell-voice.m4a` | the piece "bell", part "voice" | cello (VSCO 2 CE) |
| `audio/music/root-bed.m4a` | the piece "root", part "bed" | cello (VSCO 2 CE), bass (VSCO 2 CE), frame (VCSL), marimba (VCSL), kalimba (VCSL) |
| `audio/music/root-voice.m4a` | the piece "root", part "voice" | bassrec (VCSL) |
| `audio/music/glass-bed.m4a` | the piece "glass", part "bed" | wine (VCSL), viola (VSCO 2 CE), kalimba (VCSL), bigharp (VCSL), vibes (VCSL) |
| `audio/music/glass-voice.m4a` | the piece "glass", part "voice" | ocarina (VCSL) |
| `audio/music/salt-bed.m4a` | the piece "salt", part "bed" | cello (VSCO 2 CE), viola (VSCO 2 CE), basspizz (VSCO 2 CE), strum (VCSL), frame (VCSL) |
| `audio/music/salt-voice.m4a` | the piece "salt", part "voice" | oboe (VSCO 2 CE) |
| `audio/music/snow-bed.m4a` | the piece "snow", part "bed" | viola (VSCO 2 CE), piano (VSCO 2 CE), harp (VCSL), vibesbow (VCSL) |
| `audio/music/snow-voice.m4a` | the piece "snow", part "voice" | glock (VCSL) |
| `audio/music/mint-bed.m4a` | the piece "mint", part "bed" | cello (VSCO 2 CE), viola (VSCO 2 CE), basspizz (VSCO 2 CE), strum (VCSL), framelet (VCSL), shaker (VCSL) |
| `audio/music/mint-voice.m4a` | the piece "mint", part "voice" | violin (VSCO 2 CE) |
| `audio/music/ian-one.m4a` | the piece "ian", part "one" | cello (VSCO 2 CE), viola (VSCO 2 CE), bass (VSCO 2 CE), timpani (VCSL) |
| `audio/music/ian-three.m4a` | the piece "ian", part "three" | darbuka (VCSL), bigdrum (VCSL), horn (VSCO 2 CE) |
| `audio/music/ian-two.m4a` | the piece "ian", part "two" | cellospic (VSCO 2 CE), violaspic (VSCO 2 CE) |
| `audio/music/toll-one.m4a` | the piece "toll", part "one" | cellotrem (VSCO 2 CE), bass (VSCO 2 CE), bigdrum (VCSL), tubular (VCSL) |
| `audio/music/toll-three.m4a` | the piece "toll", part "three" | timpani (VCSL), brake (VCSL), trombone (VSCO 2 CE), violaspic (VSCO 2 CE) |
| `audio/music/toll-two.m4a` | the piece "toll", part "two" | cellospic (VSCO 2 CE), frame (VCSL) |
| `audio/music/silver-bed.m4a` | the piece "silver", part "bed" | viola (VSCO 2 CE), wine (VCSL), bigharp (VCSL), cellopizz (VSCO 2 CE), vibesbow (VCSL), glock (VCSL) |
| `audio/music/silver-voice.m4a` | the piece "silver", part "voice" | altorec (VCSL) |
