#!/usr/bin/env python3
"""anim_disli.py - Shorts 44 (Dişli seti bitti mi? 3 işaret).

    python3 youtube/tools/anim_disli.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (zincir yeni, ses gitmiyor; dönen set), 1 sivri/eğik dişler (köpek balığı dişi),
2 zincir arka dişliden kalkıyor, 3 ayar tutmuyor (zincir tekrar sarkıyor), kapanış (zincir ve
dişliler birlikte değişir, ölçüler kılavuzda; bitmiş setle yola çıkma; TAKİP ET; maskot + zil).
Yalnızca motosiklet. Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, text_block, header, dots, pill, check, cta, bolum)
from anim_mars import STEEL, DARK
from anim_zincir import sprocket, drive, ruler
import anim_buji

NO = 44

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["ZİNCİR YENİ, SES GİTMİYOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Sorun dişlide", "olabilir"], 150, font(60), WHT)
        drive(d, ts, 16, worn=True, y=680)
        if ts > S[1] - 2.0: pill(d, W // 2, 1000, "3 İŞARETE BAK", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 SİVRİ DİŞ
        header(fr, a, 0, "İŞARET 1", ["Sivri dişler"], "1", ["Köpek balığı dişi gibiyse bitmiş."])
        worn = a > 2.0
        sprocket(d, W // 2, 700, 150, 30, a * 0.4, worn=worn)
        if worn: pill(d, W // 2, 930, "SİVRİ VE EĞİK DİŞ", RED, f=font(32))
        else: pill(d, W // 2, 930, "SAĞLAM DİŞ", GRN, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ZİNCİR KALKIYOR
        header(fr, a, 0, "İŞARET 2", ["Zincir dişliden", "kalkıyor"], "2", ["Arkadan çek, dişten ayrılıyor mu?"])
        cx, cy, r = W // 2 - 60, 720, 140
        sprocket(d, cx, cy, r, 30, 0.0)
        pull = min(1.0, max(0.0, (a - 1.5) / 2.0))
        gx = cx + r + 6 + int(46 * pull)
        for i in range(-3, 4):                         # arka taraftaki baklalar
            ang = i * 0.13
            x = cx + math.cos(ang) * (r + 6) if i else gx
            y = cy + math.sin(ang) * (r + 6)
            d.rounded_rectangle([x - 10, y - 14, x + 10, y + 14], 5, fill=WHT, outline=DARK, width=3)
        if pull > 0:
            d.line([(gx + 20, cy), (gx + 110, cy)], fill=YEL, width=10)
            d.polygon([(gx + 120, cy), (gx + 96, cy - 18), (gx + 96, cy + 18)], fill=YEL)
        if a > 3.6: pill(d, W // 2, 930, "DİŞTEN AYRILIYOR = YORGUN SET", RED, f=font(28))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 AYAR TUTMUYOR
        header(fr, a, 0, "İŞARET 3", ["Ayar tutmuyor"], "3", ["Gerdin ama yine gevşiyorsa."])
        sag = 8 if a < 2.2 else min(30, 8 + (a - 2.2) * 9)
        mid = drive(d, a, sag, y=690)
        ruler(d, mid, sag, None, YEL if a < 2.2 else RED)
        if a > 4.0: pill(d, W // 2, 930, "SETE BAKTIR", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ZİNCİR VE DİŞLİLER BİRLİKTE DEĞİŞİR", ["Bitmiş setle yola çıkma"], None, None)
        for i, s in enumerate(["Ön dişli", "Arka dişli", "Zincir"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 10.48
S_CTA = 8.48   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
