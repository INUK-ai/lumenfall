# Third-party notices

LUMENFALL is MIT-licensed (see `LICENSE`). These parts come from elsewhere and keep their own licences.

## pixelcore — `engine/`

The WebGL2 pixel-art engine the game is drawn with, version 0.1.0, with changes made for this game
(`engine/anim/body.js`, `engine/core/input.js`, `engine/gfx/passes/composite.js` and others differ from the original).
Its package states `license: MIT` and names no copyright holder. The MIT terms, as they apply to it:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
> documentation files (the "Software"), to deal in the Software without restriction, including without limitation
> the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright
> notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
> WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
> OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## pixelfx — `pixelfx/`

Pixel-art effects, version 0.3.1 (https://github.com/patch-gg/pixelfx), MIT License, Copyright (c) 2026 Patch and
Copyright (c) 2026 Hugo Duprez. Only `src/core` and the seven effects the game plays are included, unmodified. The full
licence is `pixelfx/LICENSE`; its notices (work adapted from Sprite Fusion by Hugo Duprez and from Hollow Crown by
rehan-remade, both MIT) are in `pixelfx/NOTICE.md`. The crescent in `cuts.js` is adapted from its sword slash, which is adapted
from Sprite Fusion's open-source slash (https://www.spritefusion.com/pixel-art-vfx/slash), MIT License, Copyright (c) 2026 Hugo Duprez.

## Fonts — `fonts/`

Both are reduced to the glyphs the game shows (`scripts/fonts.py`), under the SIL Open Font License 1.1.

- **Noto Sans KR** — Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'.
  Licence: `fonts/OFL-NotoSansKR.txt`.
- **Maru Buri** (마루 부리) Regular — © NAVER Corp. © NAVER Cultural Foundation Corp. Made by AG Typography Institute; https://hangeul.naver.com/font
  Licence: `fonts/OFL-MaruBuri.txt`.

## Sounds — `audio/`

The scores and the recipes are this game's own. They are played on recordings that are in the public domain (CC0 1.0):

- VSCO 2 Community Edition and the Versilian Community Sample Library, Versilian Studios: https://github.com/sgossner/VSCO-2-CE , https://github.com/sgossner/VCSL
- sound packs by rubberduck, artisticdude and Vehicle on OpenGameArt: https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx , https://opengameart.org/content/rpg-sound-pack , https://opengameart.org/content/100-cc0-sfx , https://opengameart.org/content/100-cc0-sfx-2 , https://opengameart.org/content/100-cc0-metal-and-wood-sfx

CC0 asks for no credit; with thanks all the same. `audio/CREDITS.md` lists each file and the recordings it is made of, and
`audio/proof/` holds the scripts. The remaining effects are synthesised at run time.
