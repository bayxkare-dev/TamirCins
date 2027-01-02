#!/usr/bin/env python3
"""anim_yoldakaldi.py - Shorts 41 (Yolda kaldın: motor durdu, 3 kontrol).

    python3 youtube/tools/anim_yoldakaldi.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (yol kenarında motosiklet, "güvenli yere çekil"), 1 yakıt (depo neredeyse boş, gösterge yanılabilir),
2 stop düğmesi + yan sehpa, 3 akü + sigorta, kapanış (depoya motor kapalıyken bak, sigara yok, gece görünür ol;
TAKİP ET; maskot + zil). Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, bolum, tank, battery)
from anim_ikinciel import moto
from anim_mars import rocker, side_stand
from anim_elektrik import fuse
import anim_buji

NO = 41

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["MOTOR YOLDA DURDU"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Sebep çoğu zaman", "basittir"], 150, font(60), WHT)
        d.rectangle([0, 790, W, 830], fill=(60, 64, 76))
        for x in range(-40, W, 140):
            d.rectangle([x + (ts * 0 % 140), 806, x + 70, 814], fill=WHT)
        moto(d, W // 2, 700)
        if ts > 1.2: pill(d, W // 2, 900, "GÜVENLİ YERE ÇEKİL", GRN, f=font(32))
        if ts > S[1] - 1.8: pill(d, W // 2, 1000, "3 KONTROL", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 YAKIT
        header(fr, a, 0, "KONTROL 1", ["Yakıt"], "1", ["Gösterge yanılabilir."])
        tank(d, W // 2, 720, max(0.05, 0.35 - a * 0.08), False, ts)
        if a > 1.6: pill(d, W // 2, 930, "DEPOYA BAK", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 STOP DÜĞMESİ + YAN SEHPA
        header(fr, a, 0, "KONTROL 2", ["Stop düğmesi", "ve yan sehpa"], "2", None)
        on = a > 2.6
        rocker(d, W // 2, 650, on)
        side_stand(d, W // 2, 840, min(1.0, max(0.0, (a - 3.2) / 1.0)))
        if a > 4.4: pill(d, W // 2, 1010, "DÜĞME ÇALIŞ, SEHPA KALKIK", GRN, f=font(28))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 AKÜ + SİGORTA
        header(fr, a, 0, "KONTROL 3", ["Akü ve sigorta"], "3", ["Marş hiç basmıyorsa."])
        battery(d, W // 2 - 150, 760, 230, 150, 0.4, YEL)
        fuse(d, W // 2 + 180, 690, a < 2.4, (60, 140, 230))
        if a > 2.4: pill(d, W // 2, 960, "KUTUP BAŞI + SİGORTA", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "DEPOYA MOTOR KAPALIYKEN BAK", ["Yakında sigara yok"], None, None)
        for i, s in enumerate(["Gece görünür ol", "Yolun dışında bekle"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 8.68
S_CTA = 6.56   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
