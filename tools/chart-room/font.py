"""Build 'HWM Tile', a webfont of the game's own 5x7 tile lettering.

The glyph table is read from game/05-paint.js, so the font follows Astra's
lettering. A few extra glyphs for the chart room's labels are drawn in the
same grid below. Needs fontTools (pip install fonttools). The built font
ships in site/fonts, so run this only when the game's lettering changes:

    python3 tools/chart-room/font.py [REPO]
"""
import os
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gamescan  # noqa: E402

REPO = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.abspath(os.path.join(HERE, '..', '..'))
GAME, _ = gamescan.read_lettering(os.path.join(REPO, 'game'))
if len(GAME) < 30:
    raise SystemExit('Could not read the glyph table from game/05-paint.js under ' + REPO)
# Extra glyphs drawn in the same 5x7 grid for the chart room's labels.
EXTRA = {',':'00000000060204',';':'00060600060204','(':'02040808080402',')':'08040202020408',
 '&':'0c12140812150d','"':'0a0a0000000000','*':'00150e1f0e1500','#':'0a0a1f0a1f0a0a','_':'0000000000001f',
 '$':'040f140e051e04','→':'0004021f020400','×':'00110a040a1100','…':'00000000000015','@':'0e11171517100e'}
GLY = {**GAME, **EXTRA}
PX = 100  # one tile pixel in font units; 1000 upm -> crisp at multiples of 10px

def name_for(ch):
    return {'·':'periodcentered','→':'arrowright','×':'multiply','…':'ellipsis'}.get(ch, 'u%04X' % ord(ch))

order = ['.notdef', 'space']
cmap = {32: 'space', 160: 'space'}
glyphs, metrics = {}, {}

def draw(bits):
    pen = TTGlyphPen(None)
    for j in range(7):
        row = int(bits[j*2:j*2+2], 16)
        n = 0
        while n < 5:
            if row & (16 >> n):
                m = n
                while m + 1 < 5 and row & (16 >> (m + 1)):
                    m += 1
                x0, x1 = n * PX, (m + 1) * PX
                y1 = (7 - j) * PX
                y0 = (6 - j) * PX - (2 if j < 6 else 0)  # tiny overlap hides seams between rows
                pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
                n = m + 1
            else:
                n += 1
    return pen.glyph()

empty = TTGlyphPen(None).glyph()
glyphs['.notdef'] = draw('1f11111111111f'); metrics['.notdef'] = (600, 0)
glyphs['space'] = empty; metrics['space'] = (500, 0)
for ch, bits in GLY.items():
    gname = name_for(ch)
    order.append(gname)
    glyphs[gname] = draw(bits)
    metrics[gname] = (600, 0)
    cmap[ord(ch)] = gname
    if ch.isalpha():
        cmap[ord(ch.lower())] = gname
# Typographic stand-ins map onto existing tiles
for alias, target in {'’': "'", '‘': "'", '“': '"', '”': '"', '—': '-', '–': '-'}.items():
    cmap[ord(alias)] = name_for(target)

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (w, glyphs[g].xMin if hasattr(glyphs[g], 'xMin') and glyphs[g].numberOfContours else 0) for g, (w, _) in metrics.items()})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'HWM Tile', 'styleName': 'Regular', 'uniqueFontIdentifier': 'HWM Tile 1.0',
                   'fullName': 'HWM Tile', 'psName': 'HWMTile-Regular', 'version': 'Version 1.0'})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0, usWinAscent=800, usWinDescent=200,
            sxHeight=700, sCapHeight=700, achVendID='HWM ')
fb.setupPost()
fb.font['head'].fontRevision = 1.0
out = os.path.join(HERE, 'site', 'fonts', 'hwm-tile')
os.makedirs(os.path.dirname(out), exist_ok=True)
fb.save(out + '.ttf')
f = TTFont(out + '.ttf'); f.flavor = 'woff'; f.save(out + '.woff')
os.remove(out + '.ttf')
print(f'HWM Tile: {len(order)} glyphs from {len(GAME)} game tiles -> site/fonts/hwm-tile.woff')
