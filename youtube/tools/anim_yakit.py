#!/usr/bin/env python3
"""anim_yakit.py - Shorts 32 (Motor fazla yakıyorsa 3 sebep) animasyonu.

    python3 youtube/tools/anim_yakit.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (depo hızla boşalıyor), 1 hava filtresi tıkalı, 2 lastik basıncı düşük,
3 zincir kuru ve gergin, kapanış (yakıt kokusu/damlama varsa çalıştırma; kaydet; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tank, tire)
from anim_mars import STEEL, DARK, drop
from anim_tekleme import filt
from anim_zincir import drive
import anim_buji

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["YAKIT"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motor fazla", "yakıyorsa 3 sebep"], 150, font(56), WHT)
        tank(d, W // 2, 660, max(0.08, 0.9 - ts * 0.22), False, ts)
        for i in range(3):
            y = 820 + ((ts * 160 + i * 40) % 90)
            drop(d, W // 2, y, 16, FUEL)
        if ts > 3.0: pill(d, W // 2, 900, "ÜÇÜNCÜSÜNÜ KİMSE DÜŞÜNMÜYOR", RED, f=font(28))
        fr.put(lay)
    elif k == 1:                                       # 1 FİLTRE
        header(fr, a, 0, "SEBEP 1", ["Hava filtresi", "tıkalı"], "1",
               ["Motor nefes alamayınca", "daha çok yakıt harcar."])
        filt(d, W // 2, 720, min(0.9, 0.2 + a * 0.2))
        if a > 4.5: pill(d, W // 2, 900, "KİRLİYSE DEĞİŞTİR", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 LASTİK
        header(fr, a, 0, "SEBEP 2", ["Lastik basıncı", "düşük"], "2",
               ["Soğukken ölç,", "doğru değer kılavuzda."])
        tire(d, W // 2, 720, 160, min(1.0, a / 2.0))
        if a > 1.5: ctext(d, 520, "YOLA YAPIŞIR, MOTOR ZORLANIR", font(28), YEL)
        if a > 4.5: pill(d, W // 2, 910, "SOĞUKKEN ÖLÇ", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 ZİNCİR
        header(fr, a, 0, "SEBEP 3", ["Zincir kuru", "ve gergin"], "3",
               ["Temizle, yağla, gerginliği", "kılavuza göre ayarla."])
        drive(d, ts, 0, worn=True, y=740, spin=.5)
        if a > 2.0: ctext(d, 560, "GÜÇ BOŞA GİDER", font(30), RED)
        if a > 5.5: pill(d, W // 2, 900, "TEMİZLE + YAĞLA", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "YAKIT KOKUSU VARSA ÇALIŞTIRMA", ["Ustaya göster"], None, None)
        for i, s in enumerate(["Hava filtresi tıkalı", "Lastik basıncı düşük", "Zincir kuru, gergin"]):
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
