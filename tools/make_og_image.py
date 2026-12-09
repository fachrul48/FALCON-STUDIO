"""Generate og-image.png (1200x630) untuk Falcon Studio.

Tema: ink #0d0d0d + aksen lime #bff549, tipografi Montserrat/JetBrains Mono.
Jalankan: py tools/make_og_image.py   (dari root proyek)
"""
from PIL import Image, ImageDraw, ImageFont
import os
import math

W, H = 1200, 630
INK = (13, 13, 13)
PAPER = (242, 244, 240)
LIME = (191, 245, 73)
GREY = (142, 146, 150)
SOFT = (180, 184, 188)
LINE = (255, 255, 255, 30)

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")          # Montserrat/JetBrains dari fontsource
SYS = r"C:\Windows\Fonts"


def font(files, size, sys_fallback=("arialbd", "arial")):
    for n in files:
        for base in (FONTS, SYS):
            for ext in (".ttf", ".TTF", ".otf"):
                p = os.path.join(base, n + ext)
                if os.path.exists(p):
                    try:
                        return ImageFont.truetype(p, size)
                    except Exception:
                        pass
    for n in sys_fallback:
        p = os.path.join(SYS, n + ".ttf")
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)


f_h1 = font(["Montserrat-800", "Montserrat-700"], 68)
f_sub = font(["Montserrat-500", "Montserrat-700"], 28)
f_mono = font(["JetBrainsMono-700"], 20, ("consolab", "consola"))
f_brand = font(["Montserrat-700"], 28)

img = Image.new("RGB", (W, H), INK)
d = ImageDraw.Draw(img, "RGBA")

# ── glow radial lime di kanan atas (approximasi dengan lingkaran berlapis)
cx, cy = 1010, 90
for r in range(560, 0, -10):
    a = int(46 * (1 - r / 560) ** 2)
    if a <= 0:
        continue
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=LIME + (a,))

# ── grid halus
for x in range(0, W, 60):
    d.line([(x, 0), (x, H)], fill=(255, 255, 255, 8))
for y in range(0, H, 60):
    d.line([(0, y), (W, y)], fill=(255, 255, 255, 8))

M = 76  # margin

# ── logo mark (segitiga/falcon) + wordmark
mx, my, ms = M, 62, 46
d.rounded_rectangle([mx, my, mx + ms, my + ms], radius=13, fill=LIME)
# bentuk falcon: segitiga dengan takik
d.polygon([(mx + ms / 2, my + 11), (mx + ms - 11, my + ms - 10), (mx + ms / 2 + 5, my + ms - 19),
           (mx + ms / 2, my + ms - 10), (mx + ms / 2 - 5, my + ms - 19), (mx + 11, my + ms - 10)],
          fill=INK)
d.text((mx + ms + 16, my + 4), "Falcon Studio", font=f_brand, fill=PAPER)

# ── eyebrow
ey = 196
d.line([(M, ey + 9), (M + 26, ey + 9)], fill=LIME, width=3)
d.text((M + 40, ey - 4), "WEB  ·  SISTEM  ·  INFRASTRUKTUR", font=f_mono, fill=SOFT)

# ── headline (2 baris)
h1_y = 246
d.text((M, h1_y), "Digital assets yang", font=f_h1, fill=PAPER)
d.text((M, h1_y + 88), "bekerja.", font=f_h1, fill=GREY)
# blok lime penanda setelah kata terakhir
bw = d.textlength("bekerja.", font=f_h1)
d.rectangle([M + bw + 14, h1_y + 96, M + bw + 14 + 30, h1_y + 152], fill=LIME)

# ── subline
d.text((M, 470), "Website, sistem, arsitektur & infrastruktur — dibangun presisi.", font=f_sub, fill=SOFT)

# ── footer bar
d.line([(M, 540), (W - M, 540)], fill=(255, 255, 255, 34), width=1)
d.text((M, 562), "falconstudio.id", font=f_mono, fill=LIME)
d.text((W - M - d.textlength("Kendari, Sulawesi Tenggara", font=f_mono), 562),
       "Kendari, Sulawesi Tenggara", font=f_mono, fill=GREY)

# ── self-check: pastikan tidak ada teks yang melampaui margin kanan
def check(text, fnt, x, limit=W - 60):
    w = d.textlength(text, font=fnt)
    assert x + w <= limit, f"OVERFLOW {text!r}: {x + w:.0f} > {limit}"
    return w


check("Falcon Studio", f_brand, mx + ms + 16)
check("WEB  ·  SISTEM  ·  INFRASTRUKTUR", f_mono, M + 40, W - M)
check("Digital assets yang", f_h1, M, W - M)
check("bekerja.", f_h1, M, W - M - 60)
check("Website, sistem, arsitektur & infrastruktur — dibangun presisi.", f_sub, M, W - M)

out = os.path.join(os.path.dirname(HERE), "og-image.png")
img.save(out, "PNG", optimize=True)
print("wrote", out, os.path.getsize(out), "bytes")
