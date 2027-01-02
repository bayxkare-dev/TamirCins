#!/usr/bin/env python3
"""anim_bekleyen.py - Shorts 34 (Uzun süre bekleyen motoru çalıştırmadan önce 3 kontrol).

    python3 youtube/tools/anim_bekleyen.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (bekleyen motor: boş akü, inik lastik), 1 akü şarjı, 2 bayat benzin + yağ sızıntısı,
3 lastik basıncı + fren denemesi, kapanış (yakıt kokusu varsa çalıştırma; TAKİP ET; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok. Büyüme kuralları: BÖLÜM etiketi, TAKİP ET.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire,
                          battery, tank, bolum)
from anim_mars import drop
import anim_buji

OIL = (200, 150, 40)
NO = 34

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["AYLARCA BEKLEYEN MOTOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Hemen binersen", "yolda kalırsın"], 150, font(60), WHT)
        blink = (int(ts * 3) % 2 == 0)
        battery(d, W // 2 - 150, 640, 230, 150, .15, RED if blink else (90, 30, 30))
        tire(d, W // 2 + 170, 650, 100, min(1.0, ts / 2))
        if ts > 3.6: pill(d, W // 2, 880, "ÇALIŞTIRMADAN ÖNCE 3 KONTROL", YEL, NAVY1, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 AKÜ
        header(fr, a, 0, "KONTROL 1", ["Akü"], "1", ["Bekleyen akü boşalır.", "Önce şarj et."])
        lvl = min(1.0, .15 + a / 4)
        battery(d, W // 2, 690, 300, 170, lvl, GRN if lvl > .6 else YEL)
        d.line([(W // 2 - 60, 560), (W // 2 - 160, 520)], fill=YEL, width=8)
        ctext(d, 492, "ŞARJ", font(30, "Black"), YEL, x=W // 2 - 200)
        if a > 3.4: pill(d, W // 2, 900, "MARŞA UZUN BASMA", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 YAKIT VE YAĞ
        header(fr, a, 0, "KONTROL 2", ["Yakıt ve yağ"], "2", ["Benzin bayatlar.", "Altta sızıntıya bak."])
        tank(d, W // 2 - 150, 700, .45, True, ts)
        ctext(d, 870, "BAYAT BENZİN", font(26, "Black"), RED, x=W // 2 - 150)
        if a > 2.4:
            x = W // 2 + 160
            d.rounded_rectangle([x - 90, 560, x + 90, 640], 18, fill=CARD, outline=WHT, width=4)
            ctext(d, 582, "MOTOR", font(28, "Black"), WHT, x=x)
            drop(d, x, 660 + ((a * 140) % 160), 16, OIL)
            d.ellipse([x - 70, 840, x + 70, 870], fill=OIL)
            ctext(d, 885, "SIZINTI?", font(26, "Black"), OIL, x=x)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 LASTİK VE FREN
        header(fr, a, 0, "KONTROL 3", ["Lastik ve fren"], "3", ["Basınç soğukken,", "değeri kılavuzda."])
        flat = max(0.0, 1 - a / 2.5)
        tire(d, W // 2, 700, 130, flat)
        if flat == 0: ctext(d, 540, "KILAVUZ DEĞERİ", font(28, "Black"), GRN)
        if a > 4.6: pill(d, W // 2, 900, "FRENİ YAVAŞÇA DENE", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "YAKIT KOKUSU VARSA ÇALIŞTIRMA", ["Ustaya göster"], None, None)
        for i, s in enumerate(["Akü şarjı", "Yakıt ve yağ", "Lastik ve fren"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > 3.6: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
