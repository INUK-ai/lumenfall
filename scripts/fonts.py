"""Make the two web fonts the game ships with, holding only the glyphs the game shows.

    python scripts/fonts.py <folder with the source fonts>

Sources (SIL Open Font License 1.1, from https://github.com/google/fonts):
  ofl/notosanskr/NotoSansKR[wght].ttf, ofl/cormorantgaramond/CormorantGaramond[wght].ttf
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
    ('cormorantgaramond-CormorantGaramond[wght].ttf', 'cormorant-garamond.woff2', set(chr(c) for c in range(0x20, 0x7f)) | set('“”‘’—–…·')),
]
(root / 'fonts').mkdir(exist_ok=True)
for name, out, only in fonts:
    font = TTFont(src / name, lazy=False)
    opts = subset.Options(); opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
    sub = subset.Subsetter(opts); sub.populate(text=''.join(sorted(only if only else chars))); sub.subset(font)
    font = instancer.instantiateVariableFont(font, {'wght': (400, 600)})        # the page uses 400, 500 and 600
    font.flavor = 'woff2'; font.save(root / 'fonts' / out)
    print(out, (root / 'fonts' / out).stat().st_size // 1024, 'KB', len(font.getGlyphOrder()), 'glyphs')
