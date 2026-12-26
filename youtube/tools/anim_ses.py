#!/usr/bin/env python3
"""anim_ses.py - Shorts 24 (Motordan bu sesi duyarsan dur: 3 ses) animasyonu.

    python3 youtube/tools/anim_ses.py ses.mp3 cikti.mp4 S0,...,S4,SON

Sahneler: hook, 1 frende metal sürtme, 2 zincirden şakırtı, 3 motordan metalik vuruntu,
kapanış (sebebini bulmadan uzun yola çıkma, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok; değerler kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK, engine
from anim_uzunyol import disc
from anim_balata import sparks
from anim_zincir import drive
from anim_isik import oilcan
import anim_buji

def waves(d, cx, cy, t, col=YEL, n=3, r0=40, side=1):
    """Ses dalgası: cx,cy çevresinde açılan yaylar (side 1 sağa, -1 sola)."""
    for i in range(n):
        k = (t * 1.4 + i / n) % 1.0
        r = r0 + k * 90
        a = int(255 * (1 - k))
        box = [cx - r, cy - r, cx + r, cy + r]
        start, end = (-40, 40) if side > 0 else (140, 220)
        d.arc(box, start, end, fill=col + (a,), width=8)

def speaker(d, cx, cy, s):
    d.rectangle([cx - s * .55, cy - s * .3, cx - s * .15, cy + s * .3], fill=WHT)
    d.polygon([(cx - s * .15, cy - s * .3), (cx + s * .3, cy - s * .7), (cx + s * .3, cy + s * .7),
               (cx - s * .15, cy + s * .3)], fill=WHT)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["DİKKAT"], 90, font(30), RED)
        text_block(fr, ts, 0.1, ["Motordan bu sesi", "duyarsan devam etme"], 150, font(56), WHT)
        speaker(d, 300, 640, 150)
        waves(d, 360, 640, ts, YEL, 3, 70)
        if ts > 2.6: pill(d, W // 2, 880, "3 SES · 3 ANLAM", RED, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # 1 FREN SÜRTME
        header(fr, a, 0, "SES 1", ["Frende metal", "sürtme sesi"], "1", ["Balata bitmiş olabilir, disk zarar görür."])
        disc(d, 290, 700, 140, ts * 2)
        sparks(d, 440, 700, ts)
        waves(d, 470, 620, ts, YEL, 3, 30)
        if a > 4.2: pill(d, W // 2, 940, "FRENİ USTAYA BAKTIR", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ZİNCİR ŞAKIRTI
        header(fr, a, 0, "SES 2", ["Zincirden", "şakırtı"], "2", ["Zincir gevşek ya da kuru.", "Doğru boşluk kılavuzda."])
        drive(d, ts, 34 + 6 * math.sin(ts * 9), y=720)
        waves(d, 360, 640, ts, YEL, 3, 30)
        if a > 4.0: pill(d, W // 2, 920, "BOŞLUĞU ÖLÇ, YAĞLA", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 METALİK VURUNTU
        header(fr, a, 0, "SES 3", ["Motordan metalik", "vuruntu"], "3", ["Ses sürüyorsa ustaya göster."])
        shake = 4 * math.sin(ts * 40)
        engine(d, 240 + shake, 690, 120, ts * 4, False)
        waves(d, 370, 690, ts, RED, 3, 30)
        if a > 2.6:
            oilcan(d, 560, 690, 80, YEL)
            ctext(d, 760, "YAĞ SEVİYESİ", font(26), YEL, x=560)
        if a > 4.4: pill(d, W // 2, 920, "MOTORU ZORLAMA", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "SEBEBİNİ BULMADAN UZUN YOLA ÇIKMA", ["3 ses"], None, None)
        for i, s in enumerate(["Frende sürtme", "Zincirde şakırtı", "Motorda vuruntu"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
