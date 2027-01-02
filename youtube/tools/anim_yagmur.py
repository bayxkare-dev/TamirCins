#!/usr/bin/env python3
"""anim_yagmur.py - Shorts 25 (Yağmurda motorla bu 3 yere basma) animasyonu.

    python3 youtube/tools/anim_yagmur.py ses.mp3 cikti.mp4 S0,...,S4,SON

Sahneler: hook, 1 beyaz çizgiler, 2 rögar kapağı / metal plaka, 3 gökkuşağı leke (mazot/yağ),
kapanış (ilk dakikalar en kaygan, frene yumuşak bas, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire)
from anim_mars import STEEL, DARK
import anim_buji

ROAD = (52, 56, 66)
random.seed(11)
RAIN = [(random.uniform(0, W), random.uniform(0, H), random.uniform(500, 900)) for _ in range(90)]
RAINBOW = [(231, 76, 60), (245, 160, 40), (245, 197, 24), (46, 204, 113), (90, 170, 255), (160, 100, 230)]

def rain(fr, t, a=0.6):
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    for x, y, v in RAIN:
        yy = (y + t * v) % H; xx = (x - t * v * 0.15) % W
        d.line([(xx, yy), (xx - 6, yy + 28)], fill=(170, 200, 255, 150), width=3)
    fr.put(lay, a)

def road(d, y0, y1):
    d.rounded_rectangle([60, y0, W - 60, y1], 30, fill=ROAD)

def stripes(d, y0, y1):
    for i in range(5):
        x = 110 + i * 105
        d.rectangle([x, y0 + 30, x + 60, y1 - 30], fill=(235, 235, 240))

def manhole(d, cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=STEEL, outline=DARK, width=8)
    for i in range(-3, 4):
        off = i * r * .25
        w = math.sqrt(max(0, (r * .85) ** 2 - off ** 2))
        d.line([(cx - w, cy + off), (cx + w, cy + off)], fill=DARK, width=5)

def slick(d, cx, cy, rx, ry, t):
    for i, c in enumerate(RAINBOW):
        k = 1 - i / len(RAINBOW)
        wob = 6 * math.sin(t * 2 + i)
        d.ellipse([cx - rx * k - wob, cy - ry * k, cx + rx * k + wob, cy + ry * k], outline=c, width=7)

def arrow(d, pts, col, w=10):
    d.line(pts, fill=col, width=w, joint="curve")
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    a = math.atan2(y1 - y0, x1 - x0)
    d.polygon([(x1 + math.cos(a) * 24, y1 + math.sin(a) * 24),
               (x1 + math.cos(a + 2.4) * 22, y1 + math.sin(a + 2.4) * 22),
               (x1 + math.cos(a - 2.4) * 22, y1 + math.sin(a - 2.4) * 22)], fill=col)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["YAĞMURLU YOL"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Yağmurda motorla", "bu 3 yere basma"], 150, font(58), WHT)
        road(d, 470, 860)
        d.rectangle([110, 640, 300, 690], fill=(235, 235, 240))
        manhole(d, 420, 560, 60)
        slick(d, 470, 770, 110, 45, ts)
        if ts > 2.6: pill(d, W // 2, 900, "ÜÇÜNCÜSÜNÜ ÇOĞU KİŞİ GÖRMEZ", RED, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 BEYAZ ÇİZGİ
        header(fr, a, 0, "YER 1", ["Yoldaki", "beyaz çizgiler"], "1", ["Islakken buz gibi kayar."])
        road(d, 560, 880)
        stripes(d, 560, 880)
        slide = 18 * math.sin(ts * 6) if a > 1.6 else 0
        tire(d, int(W // 2 + slide), 660, 80, 0)
        if a > 1.6: check(d, W // 2 + 120, 590, 30, False)
        if a > 3.8: pill(d, W // 2, 930, "FREN YAPMA, YATIRMA", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 RÖGAR / METAL PLAKA
        header(fr, a, 0, "YER 2", ["Rögar kapağı,", "metal plaka"], "2", ["Tekerleği düz tut."])
        road(d, 560, 880)
        manhole(d, W // 2, 720, 110)
        if a > 2.4: arrow(d, [(W // 2, 860), (W // 2, 590)], GRN, 12)
        if a > 3.0: pill(d, W // 2, 930, "DÜZ VE SABİT GAZLA GEÇ", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 GÖKKUŞAĞI LEKE
        header(fr, a, 0, "YER 3", ["Gökkuşağı gibi", "parlayan lekeler"], "3", ["Mazot ya da yağdır."])
        road(d, 560, 880)
        slick(d, W // 2, 720, 150, 70, ts)
        if a > 3.4:
            arrow(d, [(W // 2 - 60 - 200 * math.sin(math.pi * i / 12), 870 - 280 * i / 12) for i in range(13)], GRN, 12)
        if a > 3.8: pill(d, W // 2, 930, "ETRAFINDAN DOLAŞ", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "İLK DAKİKALAR EN KAYGAN", ["Frene yumuşak bas"], None, None)
        for i, s in enumerate(["Beyaz çizgi", "Rögar kapağı", "Parlayan leke"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.2)
    rain(fr, ts, 0.55)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
