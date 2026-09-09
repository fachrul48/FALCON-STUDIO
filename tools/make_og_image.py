"""Generate og-image.png (1200x630) for Falcon Studio — black/white premium theme.
Logo geometry mirrors the inline favicon SVG in index.html (viewBox 0 0 32 32)."""
from PIL import Image, ImageDraw, ImageFont
import os

W, H = 1200, 630
BG = (10, 10, 10)      # #0a0a0a
FG = (250, 250, 250)   # #fafafa
GR = (90, 90, 90)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

FONTS = r"C:\Windows\Fonts"

def font(names, size):
    for n in names:
        for ext in (".ttf", ".TTF"):
            p = os.path.join(FONTS, n + ext)
            if os.path.exists(p):
                try:
                    return ImageFont.truetype(p, size)
                except Exception:
                    pass
    return ImageFont.load_default(size)

f_title = font(["ariblk", "arialbd", "arial"], 66)
f_tag   = font(["arial", "calibri"], 30)
f_dom   = font(["arial", "calibri"], 22)

def spaced(text):
    return " ".join(text)

def draw_centered(text, fnt, y, tracking=0):
    if tracking == 0:
        w = d.textlength(text, font=fnt)
        d.text(((W - w) / 2, y), text, font=fnt, fill=FG)
        return
    widths = [d.textlength(ch, font=fnt) + tracking for ch in text]
    total = sum(widths) - tracking
    x = (W - total) / 2
    for ch, wd in zip(text, widths):
        d.text((x, y), ch, font=fnt, fill=FG)
        x += wd

# ── Logo (falcon triangle, same paths as favicon) ─────────────────────────
# favicon: rect 32x32 rx7 bg #0a0a0a (skip, bg already), outer stroke triangle
# M16 5 L26 26 H5 Z (stroke #fafafa w=2), inner fill M16 14 L21 24 H12 Z
S = 7.2          # scale
LY = 132         # logo center-ish anchor (matches pt() offset y-15.5)
def pt(x, y):
    return (W / 2 + (x - 16) * S, LY + (y - 15.5) * S)

outer = [pt(16, 5), pt(26, 26), pt(5, 26)]
d.line(outer + [outer[0]], fill=FG, width=max(2, int(2 * S)))
# round-ish joints: draw small circles at vertices
for (x, y) in outer:
    r = int(1 * S)
    d.ellipse([x - r, y - r, x + r, y + r], fill=FG)
inner = [pt(16, 14), pt(21, 24), pt(12, 24)]
d.polygon(inner, fill=FG)

# ── Title ──────────────────────────────────────────────────────────────────
TY = 292
draw_centered(spaced("FALCON STUDIO"), f_title, TY, tracking=4)

# ── Separator ─────────────────────────────────────────────────────────────
SY = 412
d.line([(W / 2 - 90, SY), (W / 2 + 90, SY)], fill=GR, width=2)

# ── Tagline ───────────────────────────────────────────────────────────────
draw_centered("Web  ·  Sistem  ·  Arsitektur  ·  Server", f_tag, SY + 26, tracking=1)

# ── Domain footer ─────────────────────────────────────────────────────────
draw_centered(spaced("falconstudio.id"), f_dom, 546, tracking=2)

img.save("og-image.png", optimize=True)
print("saved og-image.png", img.size)
