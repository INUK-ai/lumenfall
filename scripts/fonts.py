"""Make the web fonts the game ships with, holding only the glyphs the game shows.

    python scripts/fonts.py <folder with the source fonts>

Sources (SIL Open Font License 1.1):
  Galmuri9.ttf, Galmuri11.ttf, Galmuri14.ttf from https://www.npmjs.com/package/galmuri: the game itself, whose letters are px of the
  picture (v6.6, docs/decisions/0067). They are drawn on 10, 12 and 15 px to the em, and are only ever shown at whole multiples of that.
  ofl/notosanskr/NotoSansKR[wght].ttf from https://github.com/google/fonts: the records page, and a glyph Galmuri lacks.
Run it again after any text changes: a glyph the game shows but the font lacks falls back to a system font.
Needs fontTools and brotli (pip install fonttools brotli); the game itself has no dependencies.
"""
import pathlib, re, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / 'shots' / 'fontsrc')
text_files = [p for p in root.iterdir() if p.suffix in ('.js', '.html', '.css')] + list(root.glob('text/*.js'))
chars = set(chr(c) for c in range(0x20, 0x7f))
chars |= set('“”‘’—–…·•×÷→←↑↓⇢✦✺◌❂☼○★☆⌖✕↗')
for p in text_files:
    for ch in p.read_text(encoding='utf8'):
        if ord(ch) >= 0x20 and not 0xD800 <= ord(ch) <= 0xDFFF: chars.add(ch)
fonts = [
    ('notosanskr-NotoSansKR[wght].ttf', 'noto-sans-kr.woff2', None),
    ('Galmuri9.ttf', 'galmuri9.woff2', None), ('Galmuri11.ttf', 'galmuri11.woff2', None), ('Galmuri14.ttf', 'galmuri14.woff2', None),
]
(root / 'fonts').mkdir(exist_ok=True)
for name, out, only in fonts:
    font = TTFont(src / name, lazy=False)
    if name.startswith('Galmuri'):
        lack = sorted(c for c in chars if ord(c) not in font.getBestCmap() and not c.isspace())
        if lack: print(name, 'lacks', ' '.join(lack))
    opts = subset.Options(); opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
    sub = subset.Subsetter(opts); sub.populate(text=''.join(sorted(only if only else chars))); sub.subset(font)
    if 'fvar' in font: font = instancer.instantiateVariableFont(font, {'wght': (400, 600)})        # the page uses 400, 500 and 600
    font.flavor = 'woff2'; font.save(root / 'fonts' / out)
    print(out, (root / 'fonts' / out).stat().st_size // 1024, 'KB', len(font.getGlyphOrder()), 'glyphs')
