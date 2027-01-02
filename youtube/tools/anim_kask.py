#!/usr/bin/env python3
"""anim_kask.py - Shorts 27 (Kaskı değiştirmen gerektiğini gösteren 3 işaret) animasyonu.

    python3 youtube/tools/anim_kask.py ses.mp3 cikti.mp4 S0,...,S4,SON

Sahneler: hook, 1 darbe aldı (köpük ezik), 2 başında oynuyor, 3 toka/kayış yıprandı,
kapanış (ömrü kaskın kılavuzunda, sertifikalı kask al, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok; değerler kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK
import anim_buji

SHELL = (220, 60, 50)
FOAM = (235, 225, 200)
SKIN = (230, 180, 140)
VISOR = (40, 60, 90)

def arcpts(cx, cy, r, a0, a1, n=40):
    return [(cx + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r,
             cy + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r) for i in range(n + 1)]

def helmet(d, cx, cy, r, cut=False, dent=0.0, head=False, strap=None):
    """Yandan kask (ön yüz sağda). cut: iç köpük kesiti; dent: köpük ezikliği 0..1;
    head: içinde kafa; strap: None/'ok'/'worn' çene kayışı."""
    if head:
        d.ellipse([cx - r * .62, cy - r * .62, cx + r * .62, cy + r * .66], fill=SKIN)
    outer = arcpts(cx, cy, r, 150, 400)
    d.polygon(outer + [(cx + r * .55, cy + r * .78), (cx - r * .8, cy + r * .78)], fill=SHELL)
    if cut:
        inner = arcpts(cx, cy, r * .82, 160, 390)
        d.polygon(inner + [(cx - r * .7, cy + r * .6)], fill=FOAM)
        if head:
            d.ellipse([cx - r * .62, cy - r * .62, cx + r * .62, cy + r * .66], fill=SKIN)
        if dent > 0:
            dx, dy = cx - r * .45, cy - r * .55
            rr = r * .32 * dent
            d.ellipse([dx - rr, dy - rr * .6, dx + rr, dy + rr * .6], fill=(150, 120, 90))
            for i in range(4):
                a = math.radians(200 + i * 25)
                d.line([(dx, dy), (dx + math.cos(a) * rr * 1.3, dy + math.sin(a) * rr * 1.3)], fill=RED, width=4)
    # vizör
    vis = arcpts(cx, cy, r * 1.02, 325, 385, 12)
    d.polygon([(cx + r * .2, cy - r * .3), (cx + r * .25, cy + r * .25)] + vis[::-1], fill=VISOR)
    d.line(arcpts(cx, cy, r, 150, 400), fill=(160, 40, 35), width=6)
    if strap:
        col = GRY if strap == "ok" else (200, 150, 110)
        d.line([(cx - r * .25, cy + r * .6), (cx + r * .05, cy + r * 1.3), (cx + r * .3, cy + r * .6)],
               fill=col, width=14)
        bx, by = cx + r * .05, cy + r * 1.3
        d.rounded_rectangle([bx - 26, by - 18, bx + 26, by + 18], 6, fill=STEEL, outline=WHT, width=3)
        if strap == "worn":
            for i in range(7):
                x0 = cx - r * .18 + i * 7; y0 = cy + r * .85 + i * 8
                d.line([(x0, y0), (x0 - 14 + (i % 3) * 8, y0 + 18)], fill=RED, width=3)
            d.line([(bx + 8, by - 10), (bx - 8, by + 10)], fill=RED, width=5)

def ground(d, y):
    d.line([(80, y), (W - 80, y)], fill=GRY, width=6)

def star(d, cx, cy, r, col=YEL):
    pts = []
    for i in range(16):
        rr = r if i % 2 == 0 else r * .45
        a = i * math.pi / 8
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    d.polygon(pts, fill=col)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["KASK"], 90, font(30), RED)
        text_block(fr, ts, 0.1, ["Kaskın seni", "korumayabilir"], 150, font(60), WHT)
        helmet(d, W // 2, 660, 170)
        if ts > 1.0:
            d.ellipse([500, 470, 580, 550], fill=RED); ctext(d, 476, "!", font(56, "Black"), WHT, x=540)
        if ts > 3.6: pill(d, W // 2, 900, "DEĞİŞTİRMEN GEREKTİĞİNİ GÖSTEREN 3 İŞARET", YEL, NAVY1, f=font(26))
        fr.put(lay)
    elif k == 1:                                       # 1 DARBE
        header(fr, a, 0, "İŞARET 1", ["Düştü ya da", "darbe aldı"], "1",
               ["Dışı sağlam görünse de", "içindeki köpük ezilmiş olabilir."])
        fall = min(1.0, a / 1.0)
        cy = 560 + 200 * fall * fall
        if a > 1.0: cy -= 30 * abs(math.sin((a - 1.0) * 8)) * max(0, 1 - (a - 1.0) * 2)
        cut = a > 3.0
        helmet(d, W // 2, cy, 130, cut=cut, dent=min(1.0, (a - 3.0) / 1.0) if cut else 0)
        ground(d, 860)
        if 0.95 < a < 1.6: star(d, W // 2 - 60, 860, 50)
        if a > 5.0: pill(d, W // 2, 900, "DARBE ALDIYSA GÜVENME", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 OYNUYOR
        header(fr, a, 0, "İŞARET 2", ["Kask başında", "oynuyor"], "2",
               ["İç süngerler gevşedi,", "kask tam oturmuyor."])
        wob = 22 * math.sin(ts * 7)
        d.ellipse([W // 2 - 80, 660, W // 2 + 80, 840], fill=SKIN)       # kafa/boyun
        d.rectangle([W // 2 - 40, 800, W // 2 + 40, 880], fill=SKIN)
        helmet(d, W // 2 + wob, 700, 140, cut=True, head=False)
        d.ellipse([W // 2 - 85 + wob * .3, 620, W // 2 + 85 + wob * .3, 800], fill=SKIN)
        for s in (-1, 1):
            x = W // 2 + s * 230
            d.line([(x - 30, 700), (x + 30, 700)], fill=YEL, width=8)
            d.polygon([(x + 30 * s + 12 * s, 700), (x + 30 * s - 6 * s, 686), (x + 30 * s - 6 * s, 714)], fill=YEL)
        if a > 3.8: pill(d, W // 2, 910, "TAM OTURMALI", GRN, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 KAYIŞ
        header(fr, a, 0, "İŞARET 3", ["Toka ve kayış", "yıprandı"], "3",
               ["Kazada kaskı başında", "tutan şey o kayış."])
        helmet(d, W // 2, 640, 130, strap="worn" if a > 0.8 else "ok")
        if a > 1.6:
            d.text((90, 860), "YIPRANMIŞ", font=font(28), fill=RED)
            d.line([(250, 875), (W // 2 - 30, 840)], fill=RED, width=5)
        if a > 3.4: pill(d, W // 2, 920, "KAYIŞ SAĞLAM OLMALI", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ÖMRÜ KASKIN KILAVUZUNDA", ["Sertifikalı kask al"], None, None)
        for i, s in enumerate(["Darbe aldı", "Başında oynuyor", "Kayış yıprandı"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.0)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
