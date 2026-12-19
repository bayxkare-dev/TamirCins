#!/usr/bin/env python3
"""anim_basinc.py - Shorts 21 (Lastik basıncı ölçerken 3 hata) animasyonu.

    python3 youtube/tools/anim_basinc.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook, 1 sıcak lastikte ölçmek, 2 ön/arka aynı sanmak, 3 göz kararı,
sibop kapağı, viraj tutuşu (güvenlik), kapanış (uzun yol, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Basınç değeri verilmez: kılavuz / etiket.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, ease, Frame, ctext, text_block, header, dots, pill, check, cta,
                          gauge, tire)
from anim_mars import STEEL, DARK
from anim_hidrolik import thermo
from anim_pcx import book
import anim_buji

def valve(d, cx, cy, cap_k):
    """Jant kesiti + sibop; cap_k 0: kapak yukarıda, 1: takılı."""
    d.rounded_rectangle([cx - 260, cy + 120, cx + 260, cy + 200], 30, fill=STEEL, outline=DARK, width=6)
    d.rounded_rectangle([cx - 28, cy - 60, cx + 28, cy + 130], 10, fill=(60, 60, 68))
    for i in range(5):
        y = cy - 50 + i * 14
        d.line([(cx - 26, y), (cx + 26, y + 6)], fill=(150, 150, 160), width=3)
    yc = (cy - 330) + (cy - 90 - (cy - 330)) * ease(cap_k)
    d.rounded_rectangle([cx - 42, yc, cx + 42, yc + 90], 14, fill=(25, 25, 30), outline=GRY, width=4)
    for i in range(4):
        x = cx - 30 + i * 20
        d.line([(x, yc + 12), (x, yc + 78)], fill=(70, 70, 80), width=4)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["LASTİK BASINCI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Ölçerken bu", "3 hatayı yapma"], 150, font(62), WHT)
        tire(d, 250, 640, 150, 0)
        gauge(d, 540, 640, 115, 0.5 + 0.35 * math.sin(ts * 3))
        ctext(d, 775, "MANOMETRE", font(26), GRY, x=540)
        if ts > 2.0: pill(d, W // 2, 880, "3 HATA", RED, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # 1 SICAK LASTİKTE ÖLÇMEK
        header(fr, a, 0, "HATA 1", ["Sıcak lastikte", "ölçmek"], "1", ["Sürüşten sonra yüksek çıkar."])
        heat = min(1.0, max(0.0, (a - 0.4) / 2.5))
        thermo(d, 200, 690, 0.25 + 0.65 * heat)
        ctext(d, 885, "SICAK", font(26), RED, x=200)
        gauge(d, 480, 700, 140, 0.4 + 0.5 * heat)
        if a > 4.6: pill(d, W // 2, 960, "SOĞUKKEN ÖLÇ", GRN, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ÖN / ARKA AYNI SANMAK
        header(fr, a, 0, "HATA 2", ["Ön ve arka", "aynı sanmak"], "2", ["Kılavuzda ya da etikette yazar."])
        tire(d, 190, 630, 100, 0); ctext(d, 745, "ÖN", font(30), WHT, x=190)
        tire(d, 530, 630, 100, 0); ctext(d, 745, "ARKA", font(30), WHT, x=530)
        if a > 1.2: ctext(d, 600, "≠", font(80, "Black"), YEL, x=W // 2)
        if a > 3.0:
            book(d, W // 2, 885)
            ctext(d, 985, "KILAVUZ / ETİKET", font(24), YEL)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 GÖZ KARARI
        header(fr, a, 0, "HATA 3", ["Göz kararı", "bakmak"], "3", ["Dolu görünse de eksik olabilir."])
        tire(d, 210, 700, 135, 0)
        drop_k = min(1.0, max(0.0, (a - 1.6) / 1.5))
        gauge(d, 510, 700, 130, 0.75 - 0.5 * drop_k)
        ctext(d, 850, "MANOMETRE", font(26), GRY, x=510)
        if a > 3.6: pill(d, W // 2, 950, "MANOMETRE KULLAN", GRN, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # SİBOP KAPAĞI
        header(fr, a, 0, "SON ADIM", ["Sibop kapağını", "geri tak"], None, ["Ölçtükten sonra unutma."])
        valve(d, W // 2, 680, min(1.0, max(0.0, (a - 0.5) / 1.2)))
        if a > 1.9: check(d, W // 2 + 170, 560, 34, True)
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # GÜVENLİK: VİRAJ TUTUŞU
        header(fr, a, 0, "GÜVENLİK", ["Eksik basınç", "tutuşu düşürür"], None, ["Virajda risk artar."])
        tire(d, W // 2, 650, 160, min(1.0, a / 1.0))
        if a > 1.0: pill(d, W // 2, 860, "VİRAJDA TUTUŞ DÜŞER", RED, f=font(32))
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "UZUN YOLDAN ÖNCE KONTROL ET", ["3 hata"], None, None)
        for i, s in enumerate(["Sıcakken ölçmek", "Ön = arka sanmak", "Göz kararı bakmak"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
