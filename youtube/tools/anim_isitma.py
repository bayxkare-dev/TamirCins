#!/usr/bin/env python3
"""anim_isitma.py - Shorts 23 (Kışın motoru ısıtırken 3 hata) animasyonu.

    python3 youtube/tools/anim_isitma.py ses.mp3 cikti.mp4 S0,...,S5,SON

Sahneler: hook, 1 dakikalarca rölanti, 2 soğuk motora yüksek devir, 3 soğuk lastik,
jikle, kapanış (buzlanma varsa çıkma, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Süre/sıcaklık sayısı yok; kılavuz.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta,
                          gauge, tire, snow)
from anim_mars import STEEL, DARK, drop
from anim_hidrolik import thermo
import anim_buji

def clock(d, cx, cy, r, t):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=CARD, outline=WHT, width=8)
    for i in range(12):
        a = math.radians(i * 30)
        d.line([(cx + math.cos(a) * r * .8, cy + math.sin(a) * r * .8),
                (cx + math.cos(a) * r * .9, cy + math.sin(a) * r * .9)], fill=GRY, width=4)
    a = math.radians(t * 240 - 90)
    d.line([(cx, cy), (cx + math.cos(a) * r * .7, cy + math.sin(a) * r * .7)], fill=YEL, width=8)
    a2 = math.radians(t * 20 - 90)
    d.line([(cx, cy), (cx + math.cos(a2) * r * .45, cy + math.sin(a2) * r * .45)], fill=WHT, width=10)
    d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=YEL)

def flake(d, cx, cy, r, col=(200, 225, 255)):
    for i in range(3):
        a = math.radians(i * 60)
        dx, dy = math.cos(a) * r, math.sin(a) * r
        d.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=col, width=6)

def choke(d, cx, cy, k):
    """Jikle sürgüsü: k 0 = AÇIK (üst), 1 = KAPALI (alt)."""
    d.rounded_rectangle([cx - 40, cy - 170, cx + 40, cy + 170], 30, fill=CARD, outline=WHT, width=5)
    y = cy - 110 + 220 * k
    d.rounded_rectangle([cx - 70, y - 35, cx + 70, y + 35], 18, fill=STEEL, outline=DARK, width=5)
    d.text((cx + 100, cy - 135), "AÇIK", font=font(32), fill=RED if k < 0.5 else GRY)
    d.text((cx + 100, cy + 95), "KAPALI", font=font(32), fill=GRN if k >= 0.5 else GRY)
    ctext(d, cy + 200, "JİKLE", font(30), YEL, x=cx)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    snow(fr, ts, 0.5)
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["KIŞ SABAHI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motoru ısıtırken", "bu 3 hatayı yapma"], 150, font(58), WHT)
        thermo(d, 250, 640, 0.15 + 0.1 * math.sin(ts * 2))
        flake(d, 250, 420, 40)
        gauge(d, 500, 650, 130, 0.12)
        ctext(d, 795, "RÖLANTİ", font(26), GRY, x=500)
        if ts > 2.0: pill(d, W // 2, 900, "3 HATA", RED, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # 1 UZUN RÖLANTİ
        header(fr, a, 0, "HATA 1", ["Dakikalarca", "rölantide beklemek"], "1", ["Kılavuz ne diyorsa ona uy."])
        clock(d, 220, 700, 140, a)
        gauge(d, 520, 700, 120, 0.12 + 0.02 * math.sin(ts * 8))
        ctext(d, 835, "RÖLANTİ", font(26), GRY, x=520)
        if a > 1.2: check(d, 340, 580, 34, False)
        if a > 4.6: pill(d, W // 2, 950, "KISA BEKLE, SAKİN SÜR", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 SOĞUKKEN YÜKSEK DEVİR
        header(fr, a, 0, "HATA 2", ["Soğuk motora", "yüksek devir"], "2", ["Yağ henüz her yere ulaşmadı."])
        rev = min(1.0, max(0.0, (a - 0.4) / 1.2))
        gauge(d, 250, 700, 150, 0.15 + 0.8 * rev)
        ctext(d, 870, "DEVİR", font(26), GRY, x=250)
        for i in range(3):
            k2 = (ts * 0.6 + i / 3) % 1.0
            drop(d, 540, 590 + k2 * 120, 18, (200, 150, 40))
        ctext(d, 760, "YAĞ", font(26), GRY, x=540)
        if a > 4.4: pill(d, W // 2, 950, "GAZI SONUNA KADAR AÇMA", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 SOĞUK LASTİK
        header(fr, a, 0, "HATA 3", ["Lastiği", "unutmak"], "3", ["Soğuk lastik az tutar."])
        tire(d, 260, 700, 150, 0)
        flake(d, 260, 700, 34)
        thermo(d, 560, 680, 0.15)
        if a > 2.8: pill(d, W // 2, 950, "İLK VİRAJLARA YAVAŞ GİR", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # JİKLE
        header(fr, a, 0, "KARBÜRATÖRLÜ MOTOR", ["Jikleyi açık", "unutma"], None, ["Isınınca kapat."])
        choke(d, W // 2 - 60, 660, min(1.0, max(0.0, (a - 0.8) / 0.8)))
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BUZLANMA VARSA ÇIKMA", ["3 hata"], None, None)
        for i, s in enumerate(["Uzun rölanti", "Soğukken yüksek devir", "Soğuk lastikle viraj"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.25:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
