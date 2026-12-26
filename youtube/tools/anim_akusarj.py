#!/usr/bin/env python3
"""anim_akusarj.py - Shorts 17 (Motosiklet aküsünü şarj ederken 3 hata) animasyonu.

    python3 youtube/tools/anim_akusarj.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook, 1 yanlış cihaz (akü tipi), 2 maşa sırası, 3 havadar yer, şişme/ısınma, akım-süre kılavuzda, kapanış.
Sayı yok: akım ve süre akü etiketine / cihaz kılavuzuna bırakıldı. Yalnızca motosiklet (voice.md KESİN KURAL).
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, battery)
from anim_mars import STEEL, DARK
import anim_buji

BLK = (35, 35, 40)

def charger(d, cx, cy, on):
    d.rounded_rectangle([cx - 110, cy - 80, cx + 110, cy + 80], 20, fill=CARD, outline=WHT, width=5)
    d.rounded_rectangle([cx - 80, cy - 55, cx + 80, cy - 5], 10, fill=GRN if on else (60, 70, 100))
    ctext(d, cy + 20, "ŞARJ", font(28), WHT, x=cx)

def clamp(d, x, y, col):
    d.polygon([(x - 28, y - 70), (x + 28, y - 70), (x + 14, y), (x - 14, y)], fill=col)
    d.rectangle([x - 6, y - 110, x + 6, y - 70], fill=col)

def socket(d, cx, cy, plugged):
    d.rounded_rectangle([cx - 60, cy - 60, cx + 60, cy + 60], 16, fill=WHT)
    for dx in (-18, 18): d.ellipse([cx + dx - 8, cy - 8, cx + dx + 8, cy + 8], fill=DARK)
    if plugged: d.rounded_rectangle([cx - 44, cy - 44, cx + 44, cy + 44], 12, fill=BLK)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["AKÜ ŞARJI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Yanlış şarj", "zarar verir"], 150, font(64), WHT)
        battery(d, W // 2, 660, 360, 200, 0.4 + 0.2 * math.sin(ts * 3), RED if ts > 2 else YEL)
        if ts > S[1] - 2.0: pill(d, W // 2, 900, "3 HATAYI YAPMA", YEL, NAVY1, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # 1 YANLIŞ CİHAZ
        header(fr, a, 0, "HATA 1", ["Yanlış cihaz"], "1", ["Akünün tipi üstünde yazar.", "Cihaz o tipi desteklemeli."])
        battery(d, W // 2 - 150, 700, 220, 150, 0.6, GRN)
        d.rounded_rectangle([W // 2 - 230, 790, W // 2 - 70, 840], 10, fill=WHT)
        ctext(d, 798, "TİP", font(28, "Black"), DARK, x=W // 2 - 150)
        charger(d, W // 2 + 170, 700, False)
        if a > 1.5:
            check(d, W // 2 + 10, 700, 30, a < 6.4)
        if a > 6.4: pill(d, W // 2, 910, "LİTYUMA HER CİHAZ UYMAZ", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 SIRA
        header(fr, a, 0, "HATA 2", ["Yanlış sıra"], "2", ["Kırmızı +, siyah −, en son priz.", "Sökerken tam tersi."])
        bx, by = W // 2 - 90, 800
        battery(d, bx, by, 300, 170, 0.6, GRN)
        x0, y0 = bx - 150, by - 85
        px, mx = int(x0 + 300 * 0.22), int(x0 + 300 * 0.78)
        rp = min(1.0, max(0.0, (a - 1.8) / 1.3)); bp = min(1.0, max(0.0, (a - 4.0) / 1.2))
        clamp(d, px, int(y0 - 30 - 110 * (1 - rp)), RED)
        clamp(d, mx, int(y0 - 30 - 110 * (1 - bp)), BLK if bp > 0 else BLK)
        on = a > 6.8
        socket(d, W - 130, by, on)
        for i, (lab, x, done) in enumerate((("1", px, rp >= 1), ("2", mx, bp >= 1), ("3", W - 130, on))):
            y = by + 130
            d.ellipse([x - 26, y - 26, x + 26, y + 26], fill=YEL if done else CARD)
            ctext(d, y - 18, lab, font(30, "Black"), NAVY1 if done else WHT, x=x)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 HAVADAR
        header(fr, a, 0, "HATA 3", ["Kapalı yerde şarj"], "3", ["Gaz çıkabilir. Havadar yerde,", "kıvılcım ve ateşten uzak."])
        d.rounded_rectangle([W // 2 - 260, 560, W // 2 - 40, 800], 12, fill=(40, 60, 100), outline=WHT, width=6)
        d.line([(W // 2 - 150, 560), (W // 2 - 150, 800)], fill=WHT, width=5)
        for i in range(3):
            ph = (a * 0.8 + i / 3) % 1.0
            y = 610 + i * 70; x = W // 2 - 220 + ph * 260
            d.line([(x, y), (x + 70, y)], fill=BLUE, width=6)
        fx, fy = W // 2 + 170, 680
        d.polygon([(fx, fy - 80), (fx + 50, fy + 10), (fx + 30, fy + 60), (fx - 30, fy + 60), (fx - 50, fy + 10)], fill=(240, 120, 40))
        if a > 1.5:
            d.ellipse([fx - 95, fy - 95, fx + 95, fy + 95], outline=RED, width=12)
            d.line([(fx - 67, fy - 67), (fx + 67, fy + 67)], fill=RED, width=12)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # ŞİŞME / ISINMA
        header(fr, a, 0, "HEMEN KES", ["Şişti ya da ısındı mı?"], None, ["Şarjı kes, ustaya göster."])
        b = min(1.0, a / 1.5) * 30
        x0, y0, x1, y1 = W // 2 - 180, 560, W // 2 + 180, 800
        d.rounded_rectangle([x0, y0, x1, y1], 26, outline=RED, width=10)
        d.chord([x0 - b, y0 + 20, x0 + b, y1 - 20], 90, 270, outline=RED, width=10)
        d.chord([x1 - b, y0 + 20, x1 + b, y1 - 20], 270, 90, outline=RED, width=10)
        for i in range(3):
            x = W // 2 - 80 + i * 80; y = 520 - (a * 50 + i * 20) % 60
            d.arc([x - 20, y - 30, x + 20, y + 10], 200, 340, fill=RED, width=6)
        if a > 1.8: pill(d, W // 2, 900, "ŞARJI KES", RED, f=font(40))
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # AKIM / SÜRE
        header(fr, a, 0, "AKIM VE SÜRE", ["Etikette ve", "kılavuzda yazar"], None, None)
        d.rounded_rectangle([W // 2 - 220, 560, W // 2 + 220, 820], 20, fill=WHT)
        for i, s in enumerate(("TİP", "AKIM", "SÜRE")):
            y = 590 + i * 76
            d.text((W // 2 - 190, y), s, font=font(32, "Black"), fill=DARK)
            d.rounded_rectangle([W // 2 - 20, y + 8, W // 2 + 190, y + 34], 8, fill=GRY)
        r = 60; mx = W // 2 + 130; my = 820
        d.ellipse([mx - r, my - r, mx + r, my + r], outline=YEL, width=12)
        d.line([(mx + 42, my + 42), (mx + 110, my + 110)], fill=YEL, width=16)
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ŞARJA TAKMADAN ÖNCE", ["Etikete bak"], None, None)
        for i, s in enumerate(["Uygun cihaz", "Kırmızı +, siyah −, priz", "Havadar yer"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([140, y, W - 140, y + 70], 20, fill=CARD)
                d.text((180, y + 16), s, font=font(32), fill=WHT); check(d, W - 185, y + 35, 22, True)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
