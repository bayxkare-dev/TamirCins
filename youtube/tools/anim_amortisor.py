#!/usr/bin/env python3
"""anim_amortisor.py - Shorts 33 (Ön amortisör bitti mi? 3 işaret) animasyonu.

    python3 youtube/tools/anim_amortisor.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (çatal sertçe çöküyor), 1 boruda yağ izi (keçe), 2 çukurdan sonra zıplama,
3 sert frende dibe vurma, kapanış (diske yağ bulaştıysa sürme; kaydet; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire)
from anim_mars import STEEL, DARK, drop
import anim_buji

OIL = (200, 150, 40)

def fork(d, cx, top, comp, leak=False, t=0.0):
    """Ön çatal (yan görünüş, tek boru): üst boru + alt gövde; comp 0..1 sıkışma. Alt ucu döndürür."""
    travel = 150 * comp
    tube_bot = top + 330
    body_top = tube_bot - 120 - travel
    d.rounded_rectangle([cx - 22, top, cx + 22, tube_bot], 10, fill=STEEL)
    d.rounded_rectangle([cx - 38, body_top, cx + 38, body_top + 200], 16, fill=DARK, outline=WHT, width=4)
    d.rectangle([cx - 40, body_top - 10, cx + 40, body_top + 6], fill=(30, 30, 30))   # keçe
    if leak:
        for i in range(3):
            y = body_top - 70 + i * 22
            d.ellipse([cx - 18 + i * 8, y, cx - 2 + i * 8, y + 26], fill=OIL)
        yy = body_top + 20 + ((t * 120) % 150)
        drop(d, cx + 30, yy, 12, OIL)
    return body_top + 200

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["ÖN AMORTİSÖR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Bittiyse bu", "3 işareti verir"], 150, font(56), WHT)
        comp = abs(math.sin(ts * 3.5))
        bot = fork(d, W // 2, 380, comp)
        tire(d, W // 2, bot + 40, 110, 0)
        if ts > 3.0: pill(d, W // 2, 1020 - 120, "SONUNCUSU FRENDE HAYATİ", RED, f=font(28))
        fr.put(lay)
    elif k == 1:                                       # 1 YAĞ İZİ
        header(fr, a, 0, "İŞARET 1", ["Boruda", "yağ izi"], "1",
               ["Keçe sızdırıyorsa yağ", "boruya ve frene kaçar."])
        fork(d, W // 2, 500, .2, leak=a > 1.0, t=ts)
        if a > 1.6:
            d.line([(W // 2 + 60, 640), (W // 2 + 170, 600)], fill=RED, width=6)
            d.text((W // 2 + 178, 580), "KEÇE", font=font(30), fill=RED)
        if a > 5.0: pill(d, W // 2, 925, "KEÇEYİ DEĞİŞTİR", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ZIPLAMA
        header(fr, a, 0, "İŞARET 2", ["Çukurdan sonra", "zıplıyor"], "2",
               ["Sönümlemiyorsa ön teker", "yerle temasını kaybeder."])
        hop = abs(math.sin(ts * 5)) * 60 * math.exp(-((a % 2.0)) * .3)
        road = 900
        d.line([(60, road), (W - 60, road)], fill=GRY, width=6)
        d.arc([W // 2 - 220, road - 40, W // 2 - 100, road + 40], 0, 180, fill=GRY, width=6)
        tire(d, W // 2, road - 100 - hop, 100, 0)
        if hop > 25: ctext(d, road + 30, "HAVADA!", font(32, "Black"), RED)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 DİBE VURMA
        header(fr, a, 0, "İŞARET 3", ["Sert frende", "dibe vuruyor"], "3",
               ["Yağ ya da yay", "yorulmuştur."])
        comp = min(1.0, a / 1.5) if a < 4 else 1.0
        bot = fork(d, W // 2, 500, comp)
        tire(d, W // 2, bot + 30, 70, 0)
        if comp >= .99:
            ctext(d, 560, "DİBE VURDU", font(34, "Black"), RED, x=W // 2 + 170)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "DİSKE YAĞ BULAŞTIYSA SÜRME", ["Ustaya göster"], None, None)
        for i, s in enumerate(["Boruda yağ izi", "Çukurda zıplıyor", "Frende dibe vuruyor"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
