"""Uzun video 01 kapağı (1280x720): SERVİSE GİTMEDEN 16 KONTROL.
Kullanım: python3 kapak_uzun01.py çıktı.jpg"""
import sys, os, math
from PIL import Image, ImageDraw, ImageFont
from anim_kislama import YEL, GRN, RED, WHT, GRY, CARD, NAVY1, NAVY2, tire
from anim_mars import STEEL, DARK
from anim_isik import oilcan, battery_icon, engine_icon

W, H = 1280, 720
F = "/usr/share/fonts/opentype/inter/"
def font(sz, w="Black"): return ImageFont.truetype(F + f"Inter-{w}.otf", sz)

im = Image.new("RGB", (W, H))
d = ImageDraw.Draw(im)
for y in range(H):
    k = y / H
    d.line([(0, y), (W, y)], fill=tuple(int(NAVY1[i] + (NAVY2[i] - NAVY1[i]) * (1 - abs(k - 0.5) * 2)) for i in range(3)))

def text(x, y, s, f, fill, stroke=0, anchor="la"):
    d.text((x, y), s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=NAVY1)

# --- sol: başlık ---
d.rounded_rectangle([48, 52, 560, 132], 40, fill=RED)
text(304, 92, "SERVİSE GİTMEDEN", font(44), WHT, anchor="mm")
text(40, 120, "16", font(330), YEL, stroke=6)
text(56, 470, "KONTROL", font(118), WHT, stroke=4)
text(60, 618, "Akü · Fren · Lastik · Zincir · Yağ", font(34, "Bold"), GRY)

# --- sağ: 2x3 ikon kartları ---
def disc(cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=STEEL)
    d.ellipse([cx - r * .3, cy - r * .3, cx + r * .3, cy + r * .3], fill=DARK)
    for i in range(10):
        a = i * math.pi / 5
        x, y = cx + math.cos(a) * r * .65, cy + math.sin(a) * r * .65
        d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=DARK)
    d.rounded_rectangle([cx + r - 18, cy - 38, cx + r + 18, cy + 38], 10, fill=RED)

def chain_icon(cx, cy, s):
    for i in range(4):
        x = cx - s * .9 + i * s * .6
        d.rounded_rectangle([x - s * .35, cy - s * .22, x + s * .35, cy + s * .22], int(s * .22), outline=WHT, width=9)
    for i in range(4):
        x = cx - s * .9 + i * s * .6
        d.ellipse([x - 7, cy - 7, x + 7, cy + 7], fill=GRY)

cards = [("AKÜ", lambda cx, cy: battery_icon(d, cx, cy, 56, GRN)),
         ("FREN", lambda cx, cy: disc(cx - 8, cy, 52)),
         ("LASTİK", lambda cx, cy: tire(d, cx, cy, 58, 0)),
         ("YAĞ", lambda cx, cy: oilcan(d, cx - 10, cy, 70, YEL)),
         ("ZİNCİR", lambda cx, cy: chain_icon(cx, cy, 62)),
         ("MOTOR", lambda cx, cy: engine_icon(d, cx - 6, cy, 60, YEL))]
x0, y0, cw, ch, g = 650, 52, 182, 190, 16
for i, (lab, fn) in enumerate(cards):
    c, r = i % 3, i // 3
    x, y = x0 + c * (cw + g), y0 + r * (ch + g)
    d.rounded_rectangle([x, y, x + cw, y + ch], 26, fill=CARD, outline=(60, 78, 125), width=3)
    fn(x + cw // 2, y + 80)
    text(x + cw // 2, y + 160, lab, font(30), WHT, anchor="mm")
    # onay rozeti
    bx, by = x + cw - 22, y + 22
    d.ellipse([bx - 18, by - 18, bx + 18, by + 18], fill=GRN)
    d.line([(bx - 8, by), (bx - 2, by + 7), (bx + 9, by - 7)], fill=WHT, width=5)

# --- maskot + konuşma balonu ---
m = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "marka", "maskot-yuz-240.png")).convert("RGBA")
mx, my = 1130, 580
d.ellipse([mx - 118, my - 118, mx + 118, my + 118], fill=YEL)
m = m.resize((220, 220), Image.LANCZOS)
im.paste(m, (mx - 110, my - 110), m)
d.rounded_rectangle([660, 500, 990, 620], 30, fill=WHT)
d.polygon([(985, 540), (1020, 565), (985, 585)], fill=WHT)
text(825, 538, "Para vermeden", font(32, "ExtraBold"), NAVY1, anchor="mm")
text(825, 582, "önce bak!", font(38), RED, anchor="mm")

out = sys.argv[1] if len(sys.argv) > 1 else "kapak.jpg"
im.save(out, quality=92)
print(out, os.path.getsize(out))
