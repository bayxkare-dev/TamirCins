#!/usr/bin/env python3
"""anim_yaglama.py - Shorts 26 (Zincir yağlarken 3 hata) animasyonu.

    python3 youtube/tools/anim_yaglama.py ses.mp3 cikti.mp4 S0,...,S4,SON

Sahneler: hook, 1 viteste çalışırken yağlamak, 2 dışa sıkmak, 3 fazlayı silmemek,
kapanış (lastiğe ve diske yağ değmesin, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok; değerler kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK, gear_display
from anim_zincir import drive
from anim_yikama import spray_can
import anim_buji

OIL = (245, 197, 24)
DIRT = (70, 55, 40)

def mist(d, x0, y0, x1, y1, t, col=OIL):
    """Spreyden hedefe giden yağ zerrecikleri."""
    for i in range(14):
        k = (t * 1.8 + i / 14) % 1.0
        x = x0 + (x1 - x0) * k + 10 * math.sin(i * 2.3)
        y = y0 + (y1 - y0) * k + 14 * math.sin(i * 1.7) * k
        r = 4 + 4 * k
        d.ellipse([x - r, y - r, x + r, y + r], fill=col + (int(230 * (1 - k * .5)),))

def big_x(d, cx, cy, r, col=RED):
    for s in (1, -1):
        d.line([(cx - r, cy - s * r), (cx + r, cy + s * r)], fill=col, width=18)

def cloth(d, cx, cy):
    d.rounded_rectangle([cx - 70, cy - 45, cx + 70, cy + 45], 18, fill=(120, 180, 240))
    for i in range(3):
        d.line([(cx - 55, cy - 25 + i * 25), (cx + 55, cy - 25 + i * 25)], fill=(90, 150, 210), width=4)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["ZİNCİR YAĞLAMA"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Zinciri yağlarken", "bu 3 hatayı yapma"], 150, font(56), WHT)
        drive(d, ts, 30, y=720, spin=0.4)
        spray_can(d, 610, 560, "YAĞ")
        if ts > 3.0: pill(d, W // 2, 900, "İKİNCİSİNİ HERKES YAPIYOR", RED, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 VİTESTE ÇALIŞIRKEN
        off = a > 4.7
        header(fr, a, 0, "HATA 1", ["Motor viteste", "çalışırken yağlamak"], "1",
               ["Parmağın dişliye kaçabilir."] if not off else ["Motoru kapat, tekerleği elle çevir."])
        drive(d, ts if not off else ts * .25, 30, y=760, spin=2.2 if not off else 0.5)
        gear_display(d, 600, 640, "1" if not off else "N")
        if not off and a > 1.0: big_x(d, 360, 760, 70)
        if off:
            d.arc([420, 660, 620, 860], 200, 340, fill=GRN, width=10)
            d.polygon([(612, 720), (640, 690), (600, 690)], fill=GRN)
            pill(d, W // 2, 920, "MOTORU KAPAT, ELLE ÇEVİR", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 DIŞA SIKMAK
        inner = a > 2.3
        header(fr, a, 0, "HATA 2", ["Yağı zincirin", "dışına sıkmak"], "2",
               ["Yağ iç tarafa, baklaların arasına."])
        mid = drive(d, ts * .4, 30, y=720, spin=0.6)
        mx, my = mid
        if not inner:
            spray_can(d, 620, 940, "YAĞ")
            mist(d, 600, 820, mx + 40, my + 30, ts)
            big_x(d, mx + 40, my + 40, 40)
            ctext(d, my + 90, "DIŞ", font(30), RED, x=int(mx) + 40)
        else:
            spray_can(d, 620, 870, "YAĞ")
            mist(d, 590, 760, mx, my - 20, ts)
            check(d, 150, 590, 26, True)
            d.text((185, 572), "İÇ TARAF", font=font(30), fill=GRN)
            pill(d, W // 2, 920, "İÇ TARAFA, BAKLA ARASINA", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 FAZLAYI SİLMEMEK
        header(fr, a, 0, "HATA 3", ["Fazlasını", "silmemek"], "3",
               ["Fazla yağ toz çeker, kir pastasına döner."])
        mid = drive(d, ts * .2, 30, y=720, spin=0.3)
        mx, my = mid
        wipe = max(0.0, min(1.0, (a - 4.6) / 1.2))       # "Bezle sil"
        cx = 210 + wipe * 300
        for i in range(9):
            x = 220 + i * 34
            if x > cx + 70 or wipe == 0:
                yy = my + 6 * math.sin(i) + 8
                d.ellipse([x - 14, yy - 10, x + 14, yy + 14], fill=DIRT)
                if i % 2 == 0: d.ellipse([x - 6, yy + 10, x + 6, yy + 28], fill=OIL)
        if wipe > 0:
            cloth(d, cx, my + 10)
            pill(d, W // 2, 920, "FAZLASINI BEZLE SİL", GRN, NAVY1, f=font(30))
        elif a > 1.6:
            pill(d, W // 2, 920, "KİR PASTASI", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "LASTİĞE VE DİSKE YAĞ DEĞMESİN", ["3 hata"], None,
               ["Değerse hemen temizle."])
        for i, s in enumerate(["Viteste yağlamak", "Dışa sıkmak", "Fazlayı silmemek"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.2)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
