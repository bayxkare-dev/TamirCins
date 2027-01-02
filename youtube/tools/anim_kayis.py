#!/usr/bin/env python3
"""anim_kayis.py - Shorts 28 (Scooter'da kayış kopmadan önce 3 işaret) animasyonu.

    python3 youtube/tools/anim_kayis.py ses.mp3 cikti.mp4 S0,...,S4,SON

Sahneler: hook, 1 kalkışta titreme, 2 hızlanırken cıyaklama, 3 son hız düştü / yokuşta zorlanıyor,
kapanış (değişim aralığı kılavuzda, ustaya yaptır, kaydet, maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok; değerler kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK
from anim_pcx import scooter
from anim_scooter import belt
from anim_ses import waves
import anim_buji

def lines(d, x, y, n=3, col=GRY):
    for i in range(n):
        d.line([(x - 60 - i * 10, y - 30 + i * 30), (x - 20 - i * 10, y - 30 + i * 30)], fill=col, width=6)

def down_arrow(d, cx, top, h, col=RED):
    d.rectangle([cx - 12, top, cx + 12, top + h - 30], fill=col)
    d.polygon([(cx - 34, top + h - 34), (cx + 34, top + h - 34), (cx, top + h)], fill=col)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["SCOOTER KAYIŞI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Kopmadan önce", "bu 3 işareti verir"], 150, font(56), WHT)
        belt(d, ts, 0.0)
        if ts > 3.9: pill(d, W // 2, 900, "ÜÇÜNCÜSÜNÜ ÇOĞU KİŞİ FARK ETMEZ", RED, f=font(28))
        fr.put(lay)
    elif k == 1:                                       # 1 KALKIŞTA TİTREME
        header(fr, a, 0, "İŞARET 1", ["Kalkışta titreme", "ve sarsıntı"], "1",
               ["Kayış ya da kasnak aşınmış olabilir."])
        sh = 7 * math.sin(ts * 45) if (a % 2.0) < 1.0 else 0
        scooter(d, W // 2 + sh, 840 + abs(sh) * .4, 1.3)
        if sh: lines(d, W // 2 - 220, 740)
        if a > 5.0: pill(d, W // 2, 945, "KAYIŞ YA DA KASNAK AŞINMIŞ", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 CIYAKLAMA
        header(fr, a, 0, "İŞARET 2", ["Hızlanırken", "cıyaklama sesi"], "2",
               ["Güç tekerleğe tam gitmiyor."])
        belt(d, ts * 2.5, 0.3)
        waves(d, 600, 600, ts, YEL, 3, 30)
        ctext(d, 560, "CIYK!", font(34, "Black"), YEL, x=150)
        if a > 2.8: pill(d, W // 2, 900, "KAYIŞ KAYIYOR", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 SON HIZ DÜŞTÜ
        header(fr, a, 0, "İŞARET 3", ["Son hız düştü,", "yokuşta zorlanıyor"], "3",
               ["Kayış incelmiş, eskisi gibi çekmiyor."])
        belt(d, ts * .6, min(1.0, a / 3.0))
        ctext(d, 560, "HIZ", font(30), RED, x=630)
        down_arrow(d, 630, 600, 110)
        if a > 3.4: pill(d, W // 2, 900, "KAYIŞ İNCELMİŞ", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "DEĞİŞİM ARALIĞI KILAVUZDA", ["Ustaya yaptır"], None,
               ["Yolda koparsa seni yolda bırakır."])
        for i, s in enumerate(["Kalkışta titreme", "Cıyaklama sesi", "Son hız düştü"]):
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
