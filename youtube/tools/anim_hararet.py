#!/usr/bin/env python3
"""anim_hararet.py - Shorts 30 (Motor hararet yapıyorsa 3 sebep) animasyonu.

    python3 youtube/tools/anim_hararet.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (sıcaklık göstergesi kırmızıya), 1 soğutma suyu eksik, 2 radyatör tıkalı,
3 fan çalışmıyor, kapanış (ışık yanarsa dur, kapat, bekle; kaydet; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK
import anim_buji

def thermo(d, cx, cy, k):
    """Dikey termometre; k 0..1 doluluk, yukarıda kırmızı bölge."""
    top, bot = cy - 190, cy + 120
    d.rounded_rectangle([cx - 34, top, cx + 34, bot], 34, fill=CARD, outline=WHT, width=6)
    d.ellipse([cx - 64, bot - 30, cx + 64, bot + 98], fill=CARD, outline=WHT, width=6)
    col = RED if k > .75 else (YEL if k > .45 else GRN)
    d.ellipse([cx - 46, bot - 12, cx + 46, bot + 80], fill=col)
    lvl = bot - (bot - top - 30) * k
    d.rounded_rectangle([cx - 16, lvl, cx + 16, bot + 10], 14, fill=col)
    d.rectangle([cx + 50, top + 20, cx + 90, top + 70], fill=RED)       # kırmızı bölge işareti
    for i in range(5):
        y = top + 40 + i * 55; d.line([(cx - 70, y), (cx - 44, y)], fill=GRY, width=5)

def reservoir(d, cx, cy, lvl):
    """Yedek su deposu: MAX / MIN çizgisi, lvl 0..1."""
    x0, x1, y0, y1 = cx - 120, cx + 120, cy - 170, cy + 150
    d.rounded_rectangle([x0, y0, x1, y1], 28, fill=(20, 30, 58), outline=WHT, width=6)
    d.rounded_rectangle([cx - 40, y0 - 50, cx + 40, y0 + 4], 10, fill=STEEL)   # kapak
    ly = y1 - 10 - (y1 - y0 - 20) * lvl
    d.rounded_rectangle([x0 + 10, ly, x1 - 10, y1 - 10], 20, fill=GRN)
    for lab, yy in (("MAX", y0 + 70), ("MIN", y1 - 90)):
        d.line([(x1 + 6, yy), (x1 + 50, yy)], fill=YEL, width=6)
        d.text((x1 + 60, yy - 20), lab, font=font(30), fill=YEL)

def radiator(d, cx, cy, dirt, t):
    x0, x1, y0, y1 = cx - 200, cx + 200, cy - 150, cy + 150
    d.rounded_rectangle([x0 - 16, y0 - 16, x1 + 16, y1 + 16], 18, fill=DARK, outline=WHT, width=6)
    for i in range(14):
        x = x0 + 14 + i * 28; d.line([(x, y0), (x, y1)], fill=STEEL, width=6)
    rnd = [(0.13, .2), (.7, .3), (.4, .55), (.85, .75), (.2, .8), (.55, .15), (.3, .35), (.75, .55), (.1, .55), (.6, .85)]
    for i, (px, py) in enumerate(rnd):
        if dirt * len(rnd) > i:
            x, y = x0 + px * 400, y0 + py * 300
            d.ellipse([x - 30, y - 22, x + 30, y + 22], fill=(110, 80, 50))
    # hava okları: tıkalıysa radyatöre çarpıp duruyor
    for j in range(3):
        y = y0 + 60 + j * 90; ph = (t * 1.6 + j * .3) % 1
        xa = 40 + ph * (x0 - 60 - 40)
        d.line([(xa, y), (xa + 40, y)], fill=BLUE, width=8)
        d.polygon([(xa + 40, y - 12), (xa + 58, y), (xa + 40, y + 12)], fill=BLUE)

def fan(d, cx, cy, r, ang, on):
    d.ellipse([cx - r - 14, cy - r - 14, cx + r + 14, cy + r + 14], fill=DARK, outline=WHT, width=6)
    for i in range(5):
        a = ang + i * 2 * math.pi / 5
        pts = [(cx, cy), (cx + math.cos(a - .28) * r, cy + math.sin(a - .28) * r),
               (cx + math.cos(a + .28) * r, cy + math.sin(a + .28) * r)]
        d.polygon(pts, fill=STEEL if on else (110, 116, 132))
    d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=WHT)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["DİKKAT"], 90, font(30), RED)
        text_block(fr, ts, 0.1, ["Motor hararet yapıyorsa", "bu 3 sebebe bak"], 150, font(52), WHT)
        thermo(d, W // 2, 640, min(1.0, .2 + ts * .3))
        if ts > 3.4: pill(d, W // 2, 930, "GÖRMEZDEN GELME", RED, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 SU EKSİK
        header(fr, a, 0, "SEBEP 1", ["Soğutma suyu", "eksik"], "1",
               ["Motor soğukken depoya bak,", "çizginin altındaysa tamamla."])
        reservoir(d, W // 2 - 40, 750, .12)
        if a > 2.5:
            d.line([(W // 2 - 190, 810), (W // 2 + 110, 810)], fill=RED, width=6)
        if a > 6.8:
            pill(d, W // 2, 925, "SICAKKEN KAPAĞI AÇMA", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 RADYATÖR
        header(fr, a, 0, "SEBEP 2", ["Radyatör çamur ve", "böcekle tıkalı"], "2",
               ["Hava geçmezse motor soğumaz.", "Yumuşak suyla temizle."])
        radiator(d, W // 2 + 60, 720, min(1.0, a / 2.5), ts)
        if a > 5.6: pill(d, W // 2, 925, "YUMUŞAK SUYLA TEMİZLE", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 FAN
        header(fr, a, 0, "SEBEP 3", ["Fan", "çalışmıyor"], "3",
               ["Gösterge yükselirken fan dönmüyorsa", "sigortaya ve fana baktır."])
        fan(d, W // 2 - 110, 720, 130, 0.3, False)
        thermo(d, W // 2 + 190, 700, min(1.0, .45 + a * .1))
        if a > 1.2:
            d.line([(W // 2 - 200, 610), (W // 2 - 20, 830)], fill=RED, width=12)
        if a > 5.3: pill(d, W // 2, 925, "SİGORTA + FAN KONTROL", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "HARARET IŞIĞI YANARSA", ["Dur, kapat, soğusun"], None, None)
        for i, s in enumerate(["Soğutma suyu eksik", "Radyatör tıkalı", "Fan çalışmıyor"]):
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
