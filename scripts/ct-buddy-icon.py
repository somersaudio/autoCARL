"""Make the GeoCities theme's header logo: the CT logo as a 1990s AIM buddy
icon. Nothing is redrawn: src/renderer/assets/logoCT.png is shrunk onto a
48x48 navy tile (the buddy icon size), its edges made hard like an old icon
mask, and every pixel snapped to the web-safe 216-colour palette of the GIF
era with Floyd-Steinberg dithering, which is what gives the gold its grain.
The navy is itself web-safe (#000099), so only the logo is dithered.

usage (from the repo root):  python3 scripts/ct-buddy-icon.py
writes src/renderer/assets/logoCT-buddy.png. Needs Pillow (pip3 install Pillow).
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'src/renderer/assets/logoCT.png')
OUT = os.path.join(ROOT, 'src/renderer/assets/logoCT-buddy.png')
N, PAD = 48, 3
NAVY = (0, 0, 153)

palette = [c for r in range(0, 256, 51) for g in range(0, 256, 51) for b in range(0, 256, 51) for c in (r, g, b)]
palette += [0, 0, 0] * (256 - 216)
web_safe = Image.new('P', (1, 1))
web_safe.putpalette(palette)

logo = Image.open(SRC).convert('RGBA')
scale = min((N - 2 * PAD) / logo.width, (N - 2 * PAD) / logo.height)
w, h = round(logo.width * scale), round(logo.height * scale)
small = logo.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
small.putalpha(small.getchannel('A').point(lambda v: 255 if v >= 110 else 0))

tile = Image.new('RGBA', (N, N), NAVY + (255,))
tile.alpha_composite(small, ((N - w) // 2, (N - h) // 2))
tile.convert('RGB').quantize(palette=web_safe, dither=Image.Dither.FLOYDSTEINBERG).save(OUT, optimize=True)
print('wrote', os.path.relpath(OUT, ROOT))
