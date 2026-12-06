#!/usr/bin/env python3
"""anim_hidrolik.py - Shorts 15 (Fren hidroliği azalmasa da eskir: 3 işaret) animasyonu.

    python3 youtube/tools/anim_hidrolik.py ses.mp3 cikti.mp4 S0,...,S7,SON

Sahneler: hook (nem çeker), kaynama/sünger kol, 1 renk, 2 yumuşak kol, 3 süre, ekleme (kapaktaki tip), usta, kapanış.
Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK
import anim_buji

FRESH, OLD = (236, 200, 120), (90, 52, 22)

def mix(c1, c2, k):
    k = max(0.0, min(1.0, k)); return tuple(int(c1[i] + (c2[i] - c1[i]) * k) for i in range(3))

def reservoir(d, cx, cy, age, lvl=0.7):
    """Gidondaki hidrolik haznesi + gözetleme camı; age 0 taze, 1 eski."""
    d.rounded_rectangle([cx - 130, cy - 110, cx + 130, cy + 110], 24, fill=DARK, outline=STEEL, width=6)
    d.rectangle([cx - 140, cy - 140, cx + 140, cy - 108], fill=STEEL)          # kapak
    d.ellipse([cx - 62, cy - 52, cx + 62, cy + 72], fill=(40, 48, 66), outline=WHT, width=5)
    top = cy + 66 - 112 * lvl
    d.chord([cx - 57, cy - 47, cx + 57, cy + 67], 0, 180, fill=mix(FRESH, OLD, age))
    d.rectangle([cx - 52, top, cx + 52, cy + 10], fill=mix(FRESH, OLD, age))
    d.line([(cx - 40, cy - 10), (cx + 40, cy - 10)], fill=WHT, width=3)

def lever(d, cx, cy, pull, soft):
    """Sağ el fren kolu; pull 0..1 ne kadar çekildi; soft ise gidona kadar gelir."""
    d.rounded_rectangle([cx - 260, cy - 24, cx + 40, cy + 24], 20, fill=STEEL)        # gidon
    d.rounded_rectangle([cx - 230, cy - 34, cx - 120, cy + 34], 14, fill=(35, 35, 40))  # elcik
    ang = math.radians(-14 + 14 * pull * (1.0 if soft else 0.55))
    x0, y0 = cx + 10, cy + 30
    x1, y1 = x0 - math.cos(ang) * 260, y0 + 70 + math.sin(ang) * 260 * -1
    d.line([(x0, y0), (x1, y1)], fill=(200, 206, 220), width=22)
    d.ellipse([x0 - 22, y0 - 22, x0 + 22, y0 + 22], fill=STEEL)

def drops(d, cx, cy, t):
    for i in range(6):
        ph = (t * 0.6 + i / 6) % 1.0
        x = cx - 200 + i * 80; y = cy - 260 + ph * 220
        d.ellipse([x - 10, y - 14, x + 10, y + 10], fill=BLUE)

def thermo(d, cx, cy, k):
    d.rounded_rectangle([cx - 22, cy - 170, cx + 22, cy + 120], 22, fill=CARD, outline=WHT, width=4)
    d.ellipse([cx - 40, cy + 100, cx + 40, cy + 180], fill=RED)
    d.rectangle([cx - 10, cy + 110 - 260 * k, cx + 10, cy + 120], fill=RED)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["FREN HİDROLİĞİ"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Azalmasa da", "eskir"], 150, font(64), WHT)
        drops(d, W // 2, 760, ts)
        reservoir(d, W // 2, 720, min(1.0, ts / 4))
        if ts > 2.2: pill(d, W // 2, 900, "NEMİ ÇEKER", (90, 170, 255), NAVY1, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # KAYNAR / SÜNGER
        header(fr, a, 0, "NEDEN ÖNEMLİ?", ["Nemli hidrolik", "erken kaynar"], None, ["Uzun inişte kol süngerleşebilir."])
        thermo(d, 170, 640, min(0.95, a / 3))
        lever(d, 470, 600, min(1.0, max(0.0, (a - 2) / 1.2)), True)
        if ts > S[2] - 1.8: pill(d, W // 2, 900, "ESKİDİĞİNİ ANLA: 3 İŞARET", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3))
    elif k == 2:                                       # 1 RENK
        header(fr, a, 0, "İŞARET 1", ["Rengi koyulaştı"], "1", ["Hazne camına bak:", "taze açık, eski koyu."])
        for i, (lab, age) in enumerate((("TAZE", 0.0), ("ESKİ", 1.0))):
            x = W // 2 - 160 + i * 320
            reservoir(d, x, 720, age if i == 0 else min(1.0, a / 2.5))
            ctext(d, 860, lab, font(32), GRN if i == 0 else RED, x=x)
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 3:                                       # 2 YUMUŞAK KOL
        header(fr, a, 0, "İŞARET 2", ["Kol yumuşadı"], "2", ["Eskisi gibi sert değil."])
        p = 0.5 - 0.5 * math.cos(a * 2.4)
        lever(d, 470, 700, p, True)
        if a > 1.2: pill(d, W // 2, 900, "SÜNGER GİBİ = DİKKAT", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 4:                                       # 3 SÜRE
        header(fr, a, 0, "İŞARET 3", ["Değişim zamanı geçti"], "3", ["Kullanmasan da eskir.", "Süresi kullanım kılavuzunda."])
        d.rounded_rectangle([W // 2 - 140, 580, W // 2 + 140, 860], 24, fill=CARD)
        d.rectangle([W // 2 - 140, 580, W // 2 + 140, 650], fill=RED)
        for i in range(12):
            x = W // 2 - 110 + (i % 4) * 74; y = 680 + (i // 4) * 58
            on = i < int(a * 3)
            d.rounded_rectangle([x - 22, y - 18, x + 22, y + 18], 8, fill=YEL if on else (60, 70, 100))
        ctext(d, 596, "TAKVİM", font(30), WHT)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 5:                                       # EKLEME: KAPAKTAKİ TİP
        header(fr, a, 0, "EKLERKEN", ["Kapakta yazan tip"], None, ["Başka tip hidrolik koyma."])
        d.ellipse([W // 2 - 170, 460, W // 2 + 170, 700], fill=STEEL, outline=WHT, width=6)
        ctext(d, 530, "KAPAKTA", font(34), DARK)
        ctext(d, 580, "YAZAN TİP", font(42, "Black"), DARK)
        if a > 1.0:
            d.rounded_rectangle([W // 2 - 220, 760, W // 2 - 20, 880], 20, fill=CARD)
            ctext(d, 795, "AYNI", font(36), GRN, x=W // 2 - 120)
            d.rounded_rectangle([W // 2 + 20, 760, W // 2 + 220, 880], 20, fill=CARD)
            ctext(d, 795, "BAŞKA", font(36), RED, x=W // 2 + 120)
            check(d, W // 2 - 120, 940, 28, True); check(d, W // 2 + 120, 940, 28, False)
        fr.put(lay, ramp(a, .3))
    elif k == 6:                                       # USTA
        header(fr, a, 0, "FREN HAYATİ", ["Değişim ve hava alma", "usta işi"], None, None)
        reservoir(d, W // 2, 640, 0.0)
        check(d, W // 2 + 190, 520, 40, True)
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BUGÜN", ["Hazne camına bak"], None, None)
        for i, s in enumerate(["Renk", "Kol sertliği", "Değişim süresi"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([140, y, W - 140, y + 70], 20, fill=CARD)
                d.text((180, y + 16), s, font=font(32), fill=WHT); check(d, W - 185, y + 35, 22, True)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
