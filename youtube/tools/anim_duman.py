#!/usr/bin/env python3
"""anim_duman.py - Shorts 18 (Egzoz dumanının rengi ne söyler?) animasyonu.

    python3 youtube/tools/anim_duman.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook, 1 mavi, 2 siyah (hava filtresi), 3 beyaz buhar (normal), kalın beyaz (dikkat), usta, kapanış.
Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK, engine
from anim_tekleme import filt
from anim_hidrolik import thermo
import anim_buji

SBLUE, SBLACK, SWHITE = (110, 150, 230), (25, 25, 28), (235, 238, 245)

def exhaust(d, x, y):
    """Susturucu (sol) + çıkış borusu (sağ uç: x+330, y-10)."""
    d.rounded_rectangle([x - 200, y - 55, x + 250, y + 55], 50, fill=STEEL, outline=DARK, width=6)
    d.rounded_rectangle([x - 260, y - 20, x - 190, y + 20], 8, fill=(120, 124, 134))
    d.rounded_rectangle([x + 240, y - 32, x + 330, y + 12], 10, fill=(120, 124, 134), outline=DARK, width=5)
    for i in range(3):
        d.line([(x - 120 + i * 110, y - 40), (x - 120 + i * 110, y + 40)], fill=(160, 166, 178), width=4)

def puffs(d, x, y, t, col, thick=1.0, n=9):
    for i in range(n):
        age = (t * 0.9 + i / n) % 1.0
        px = x + age * 110 + math.sin(age * 6 + i) * 18
        py = y - age * 300
        r = (16 + 70 * age) * thick
        al = int(235 * (1 - age) ** 0.8)
        ol = (150, 150, 160, al) if col == SBLACK else None
        d.ellipse([px - r, py - r, px + r, py + r], fill=col + (al,), outline=ol, width=3)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    EX, EY = 170, 900
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["EGZOZ DUMANI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Rengi,", "sorunu söyler"], 150, font(64), WHT)
        cols = [SBLUE, SBLACK, SWHITE]
        exhaust(d, EX, EY)
        puffs(d, EX + 330, EY - 10, ts, cols[int(ts / 1.3) % 3], 1.1)
        if ts > 3.9: pill(d, W // 2, 1010, "3 RENGE BAK", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # MAVİ
        header(fr, a, 0, "RENK 1", ["Mavi duman"], "1", ["Dört zamanlı motorda: yağ yakıyor.",
                                                         "Yağ seviyesini sık kontrol et."])
        exhaust(d, EX, EY); puffs(d, EX + 330, EY - 10, ts, SBLUE, 1.1)
        if a > 2.6: pill(d, W // 2 - 60, 520, "YAĞ YAKIYOR", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # SİYAH
        header(fr, a, 0, "RENK 2", ["Siyah duman"], "2", ["Fazla yakıt yanıyor.", "Önce hava filtresine bak."])
        if a < 3.4:
            exhaust(d, EX, EY); puffs(d, EX + 330, EY - 10, ts, SBLACK, 1.2)
            if a > 1.4: pill(d, W // 2 - 60, 520, "FAZLA YAKIT", RED, f=font(32))
        else:
            filt(d, W // 2, 760, 0.9)
            pill(d, W // 2, 560, "ÖNCE HAVA FİLTRESİ", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # BEYAZ BUHAR NORMAL
        header(fr, a, 0, "RENK 3", ["Beyaz buhar"], "3", ["Soğuk sabah ince buhar normal.", "Motor ısınınca kaybolur."])
        fade = 1.0 if a < 3.6 else max(0.0, 1 - (a - 3.6) / 1.5)
        exhaust(d, EX, EY)
        if fade > 0: puffs(d, EX + 330, EY - 10, ts, SWHITE, 0.55 * fade + 0.05, n=6)
        pill(d, W // 2 - 60, 520, "SOĞUK SABAH = NORMAL" if a < 3.6 else "ISINDI, KAYBOLDU", GRN, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # KALIN BEYAZ
        header(fr, a, 0, "DİKKAT", ["Isınınca da", "kalın beyaz duman"], None, ["Sıvı soğutmalı motorda:",
                                                                         "soğutma suyu yanıyor olabilir."])
        exhaust(d, EX, EY); puffs(d, EX + 330, EY - 10, ts, SWHITE, 1.5, n=12)
        thermo(d, 110, 560, 0.85)
        if a > 2.6: check(d, 220, 470, 36, False)
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # USTA
        header(fr, a, 0, "DUMAN SÜRÜYORSA", ["Usta baksın"], None, ["Motor içi iş tahminle yapılmaz."])
        engine(d, W // 2, 640, 170, ts * 2, False)
        ctext(d, 830, "MOTOR İÇİ", font(28), GRY)
        if a > 2.4: pill(d, W // 2, 900, "TAHMİNLE SÖKME", RED, f=font(34))
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "YARIN SABAH", ["Egzoza bir bak"], None, None)
        for i, (s, c) in enumerate([("Mavi: yağ yakıyor", SBLUE), ("Siyah: fazla yakıt", SBLACK),
                                    ("Kalın beyaz: usta baksın", SWHITE)]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([110, y, W - 110, y + 70], 20, fill=CARD)
                d.ellipse([140, y + 15, 180, y + 55], fill=c, outline=WHT, width=3)
                d.text((200, y + 16), s, font=font(32), fill=WHT)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
