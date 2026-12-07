#!/usr/bin/env python3
"""anim_yikama.py - Shorts 19 (Motoru yıkarken bu 3 hatayı yapma) animasyonu.

    python3 youtube/tools/anim_yikama.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook, 1 basınçlı su, 2 sıcak motor, 3 fren diskine cila, zincir kurula+yağla, frenleri dene, kapanış.
Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK, drop
from anim_pcx import scooter, lever
from anim_uzunyol import disc
from anim_hidrolik import thermo
from anim_zincir import drive
from anim_duman import exhaust
import anim_buji

WATER = (120, 190, 255)

def nozzle(d, x, y, t, dist):
    """Basınçlı yıkama tabancası (solda), sağa doğru su jeti; dist: tabanca ile hedef arası."""
    d.rounded_rectangle([x - 150, y - 26, x + 10, y + 26], 14, fill=(240, 200, 40))
    d.rounded_rectangle([x - 120, y + 10, x - 80, y + 110], 12, fill=(240, 200, 40))
    d.rectangle([x + 10, y - 8, x + 60, y + 8], fill=STEEL)
    for i in range(14):
        k = (t * 3 + i / 14) % 1.0
        px = x + 60 + k * dist
        d.line([(px, y - 3 - k * 18 * (i % 3 - 1)), (px + 22, y - 3 - k * 18 * (i % 3 - 1))], fill=WATER, width=6)

def socket(d, cx, cy):
    d.rounded_rectangle([cx - 70, cy - 60, cx + 70, cy + 60], 14, fill=DARK, outline=WHT, width=5)
    for i in range(3):
        d.rectangle([cx - 40 + i * 30, cy - 20, cx - 28 + i * 30, cy + 30], fill=(200, 160, 60))
    ctext(d, cy + 70, "SOKET", font(24), GRY, x=cx)

def heat(d, x, y, t):
    for i in range(3):
        pts = [(x + i * 60 + math.sin(j * 0.8 + t * 5 + i) * 10, y - j * 14) for j in range(9)]
        d.line(pts, fill=(255, 140, 60), width=6)

def spray_can(d, cx, cy, lab):
    d.rounded_rectangle([cx - 50, cy - 110, cx + 50, cy + 110], 20, fill=(180, 120, 220))
    d.rectangle([cx - 18, cy - 140, cx + 18, cy - 110], fill=WHT)
    d.rounded_rectangle([cx - 44, cy - 20, cx + 44, cy + 20], 8, fill=WHT)
    ctext(d, cy - 14, lab, font(24, "Black"), DARK, x=cx)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["MOTOR YIKAMA"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Yıkarken 3 hata,", "arıza olarak döner"], 150, font(58), WHT)
        scooter(d, W // 2 + 60, 780, 1.4)
        for i in range(10):
            k2 = (ts * 1.5 + i / 10) % 1.0
            drop(d, 160 + i * 47, 450 + k2 * 260, 12, WATER)
        if ts > 2.6: pill(d, W // 2, 920, "3 HATA", RED, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # 1 BASINÇLI SU
        header(fr, a, 0, "HATA 1", ["Basınçlı suyu", "yakından tutmak"], "1", ["Soket, rulman, gösterge:",
                                                                              "su içeri kaçar."])
        far = a > 4.6
        dist = 400 if far else 200
        tx = 200 + 60 + dist + 90
        nozzle(d, 200, 720, ts, dist)
        socket(d, min(tx, W - 90), 720)
        if a > 2.5 and not far: check(d, W // 2, 900, 34, False)
        if far: pill(d, W // 2, 880, "UZAKTAN TUT", GRN, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 SICAK MOTOR
        header(fr, a, 0, "HATA 2", ["Sıcak motoru yıkamak"], "2", ["Elin yanar, lekeler kalır.",
                                                                   "Önce soğumasını bekle."])
        cool = max(0.0, min(1.0, (a - 3.5) / 2.5))
        exhaust(d, 300, 760)
        if cool < 0.9: heat(d, 300, 690, ts)
        thermo(d, 600, 680, 0.9 - 0.7 * cool)
        if cool > 0.95: pill(d, W // 2, 900, "SOĞUDU, ŞİMDİ YIKA", GRN, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 FREN DİSKİNE CİLA
        header(fr, a, 0, "HATA 3", ["Fren diskine cila"], "3", ["Cila diske ve balataya değmesin.",
                                                                "Fren tutmaz."])
        disc(d, 290, 720, 170, ts * 0.6)
        spray_can(d, 590, 720, "CİLA")
        if a > 1.6: check(d, 590, 900, 34, False)
        if a > 4.0: pill(d, W // 2, 940, "FREN TUTMAZ", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # ZİNCİR
        header(fr, a, 0, "YIKADIKTAN SONRA", ["Zinciri kurula", "ve yağla"], None, ["Yoksa paslanır."])
        drive(d, ts, 0.3, y=700)
        if a > 1.5:
            for i in range(4):
                k2 = (ts * 1.2 + i / 4) % 1.0
                drop(d, 330 + i * 30, 470 + k2 * 160, 12, (214, 150, 40))
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # FRENLERİ DENE
        header(fr, a, 0, "İLK ÇIKIŞTA", ["Frenleri", "yavaşça dene"], None, None)
        pulled = int(a * 2) % 2 == 1
        lever(d, W // 2 + 40, 420, pulled)
        disc(d, W // 2, 760, 150, ts * (0.5 if pulled else 3))
        if a > 1.2: check(d, W // 2, 990, 40, True)
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BİR SONRAKİ YIKAMADA", ["Hatırla"], None, None)
        for i, s in enumerate(["Basınçlı su: uzaktan", "Önce soğumasını bekle", "Diske cila yok"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
