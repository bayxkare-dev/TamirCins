#!/usr/bin/env python3
"""anim_isik.py - Shorts 22 (Gösterge ışıkları: kırmızı yanarsa dur) animasyonu.

    python3 youtube/tools/anim_isik.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook (panelde 4 lamba), 1 kırmızı yağ, 2 kırmızı termometre, 3 kırmızı akü,
4 sarı motor lambası, simgeler farklı → kılavuz, kapanış (renk kuralı, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok; simge anlamı kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, cta)
from anim_mars import DARK
from anim_pcx import book
import anim_buji

OFF = (70, 74, 90)

def oilcan(d, cx, cy, s, col):
    d.polygon([(cx - s * .7, cy - s * .1), (cx + s * .3, cy - s * .1), (cx + s * .45, cy + s * .45),
               (cx - s * .7, cy + s * .45)], fill=col)
    d.rectangle([cx - s * .35, cy - s * .35, cx - s * .1, cy - s * .1], fill=col)
    d.polygon([(cx + s * .25, cy - s * .05), (cx + s * .85, cy - s * .3), (cx + s * .85, cy - s * .18),
               (cx + s * .4, cy + s * .15)], fill=col)
    d.ellipse([cx + s * .75, cy + s * .05, cx + s * .95, cy + s * .3], fill=col)

def thermo_icon(d, cx, cy, s, col):
    d.rounded_rectangle([cx - s * .12, cy - s * .7, cx + s * .12, cy + s * .2], int(s * .12), fill=col)
    d.ellipse([cx - s * .25, cy + s * .05, cx + s * .25, cy + s * .55], fill=col)
    for i in range(3):
        d.line([(cx + s * .22, cy - s * .55 + i * s * .22), (cx + s * .45, cy - s * .55 + i * s * .22)],
               fill=col, width=max(3, int(s * .07)))
    for k in (-1, 1):
        y = cy + s * .72
        d.arc([cx + k * s * .5 - s * .25, y - s * .1, cx + k * s * .5 + s * .25, y + s * .1], 180, 360,
              fill=col, width=max(3, int(s * .07)))

def battery_icon(d, cx, cy, s, col):
    d.rounded_rectangle([cx - s * .8, cy - s * .4, cx + s * .8, cy + s * .5], int(s * .1), fill=col)
    for k in (-1, 1):
        d.rectangle([cx + k * s * .5 - s * .14, cy - s * .58, cx + k * s * .5 + s * .14, cy - s * .4], fill=col)
    w = max(3, int(s * .09))
    d.line([(cx - s * .62, cy + s * .05), (cx - s * .3, cy + s * .05)], fill=DARK, width=w)
    d.line([(cx + s * .3, cy + s * .05), (cx + s * .62, cy + s * .05)], fill=DARK, width=w)
    d.line([(cx + s * .46, cy - s * .11), (cx + s * .46, cy + s * .21)], fill=DARK, width=w)

def engine_icon(d, cx, cy, s, col):
    d.polygon([(cx - s * .6, cy - s * .35), (cx + s * .35, cy - s * .35), (cx + s * .55, cy - s * .1),
               (cx + s * .85, cy - s * .1), (cx + s * .85, cy + s * .35), (cx + s * .55, cy + s * .35),
               (cx + s * .35, cy + s * .55), (cx - s * .6, cy + s * .55)], fill=col)
    d.rectangle([cx - s * .3, cy - s * .6, cx + s * .1, cy - s * .35], fill=col)
    d.rectangle([cx - s * .9, cy - s * .05, cx - s * .6, cy + s * .25], fill=col)

ICONS = [(oilcan, RED), (thermo_icon, RED), (battery_icon, RED), (engine_icon, YEL)]

def lamp(d, cx, cy, s, i, on, t):
    fn, col = ICONS[i]
    d.rounded_rectangle([cx - s, cy - s, cx + s, cy + s], int(s * .25), fill=(18, 22, 34), outline=DARK, width=4)
    if on:
        g = 0.75 + 0.25 * math.sin(t * 9)
        glow = tuple(int(c * g) for c in col)
        d.rounded_rectangle([cx - s - 6, cy - s - 6, cx + s + 6, cy + s + 6], int(s * .3), outline=glow, width=6)
        fn(d, cx, cy, s * .75, glow)
    else:
        fn(d, cx, cy, s * .75, OFF)

def big(fr, d, a, ts, i, top, title, sub, act, actcol, num):
    header(fr, a, 0, top, title, num, sub)
    lamp(d, W // 2, 690, 140, i, a > 0.5, ts)
    if a > 1.6: pill(d, W // 2, 900, act, actcol, NAVY1 if actcol == YEL else WHT, f=font(30))

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["GÖSTERGE IŞIKLARI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Bu ışık yanarsa", "hemen dur!"], 150, font(62), WHT)
        d.rounded_rectangle([60, 540, W - 60, 820], 60, fill=CARD, outline=WHT, width=6)
        for i in range(4):
            lamp(d, 150 + i * 140, 680, 56, i, ts > 0.6 + i * 0.5, ts)
        if ts > 3.0: pill(d, W // 2, 900, "RENK KURALINI BİL", RED, f=font(34))
        fr.put(lay)
    elif k == 1:
        big(fr, d, a, ts, 0, "KIRMIZI = DUR", ["Yağ lambası"], ["Yağ basıncı düştü."],
            "GÜVENLİ YERE ÇEK, KAPAT", RED, "1")
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:
        big(fr, d, a, ts, 1, "KIRMIZI = DUR", ["Hararet lambası"], ["Kapağı sıcakken açma."],
            "DUR, SOĞUMASINI BEKLE", RED, "2")
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:
        big(fr, d, a, ts, 2, "KIRMIZI = DUR", ["Akü lambası"], ["Şarj sistemi arızalı."],
            "AKÜ BİTMEDEN USTAYA", RED, "3")
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:
        big(fr, d, a, ts, 3, "SARI = YAKINDA BAKTIR", ["Motor lambası"], ["Hemen durman gerekmez."],
            "İLK FIRSATTA BAKTIR", YEL, None)
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # KILAVUZ
        header(fr, a, 0, "DİKKAT", ["Simgeler motora", "göre değişir"], None, ["Anlamı kılavuzda yazar."])
        book(d, W // 2, 680)
        ctext(d, 800, "KULLANIM KILAVUZU", font(30), YEL)
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "RENK KURALI", ["Bunu kaydet"], None, None)
        rows = [("Kırmızı: dur", RED), ("Sarı: yakında baktır", YEL), ("Simge: kılavuzda", GRY)]
        for i, (s, c) in enumerate(rows):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT)
                d.ellipse([W - 187, y + 13, W - 143, y + 57], fill=c)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
