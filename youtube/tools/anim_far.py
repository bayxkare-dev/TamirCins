#!/usr/bin/env python3
"""anim_far.py - Shorts 42 (Far sönük / ışıklar titriyor: 3 sebep).

    python3 youtube/tools/anim_far.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (gece yolunda titreyen far), 1 şarj zayıf (gazla parlayıp sönen far + akü),
2 gevşek/oksitli soket ve şase, 3 ampul ya da mat far camı, kapanış (elektriğe motor ve kontak
kapalıyken dokun, far zayıfken gece çıkma; TAKİP ET; maskot + zil). Yalnızca motosiklet. Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, bolum, battery)
from anim_mars import STEEL, DARK
import anim_buji

NO = 42
OX = (90, 170, 120)

def headlight(d, cx, cy, b, matte=False):
    """Yuvarlak far (sağa bakar) + ışık huzmesi; b 0..1 parlaklık."""
    al = int(40 + 170 * b)
    d.polygon([(cx + 40, cy - 60), (W + 40, cy - 230), (W + 40, cy + 230), (cx + 40, cy + 60)],
              fill=(255, 240, 170, al // 2))
    d.ellipse([cx - 90, cy - 90, cx + 90, cy + 90], fill=STEEL, outline=DARK, width=6)
    g = int(120 + 135 * b)
    d.ellipse([cx - 66, cy - 66, cx + 66, cy + 66], fill=(g, g, int(g * .8)))
    if matte:
        d.ellipse([cx - 66, cy - 66, cx + 66, cy + 66], fill=(150, 150, 150, 170))
        for i in range(5):
            d.line([(cx - 50 + i * 22, cy - 40), (cx - 30 + i * 22, cy + 40)], fill=(120, 120, 120, 200), width=4)

def connector(d, cx, cy, gap, oxide):
    d.rounded_rectangle([cx - 200, cy - 50, cx - 20 - gap, cy + 50], 12, fill=(30, 30, 35), outline=WHT, width=4)
    d.rounded_rectangle([cx + 20 + gap, cy - 50, cx + 200, cy + 50], 12, fill=(240, 240, 245))
    for i in range(3):
        y = cy - 26 + i * 26
        d.rectangle([cx - 20 - gap, y - 5, cx + 20 + gap, y + 5], fill=(200, 170, 80))
    for x in (cx - 220, cx + 220):
        d.line([(x, cy), (x + (-80 if x < cx else 80), cy + 40)], fill=RED if x < cx else (40, 40, 40), width=12)
    if oxide:
        for dx, dy in ((-10, -20), (15, 8), (-5, 25)):
            d.ellipse([cx + dx - 12, cy + dy - 10, cx + dx + 12, cy + dy + 10], fill=OX)

def bulb(d, cx, cy, ok):
    col = (255, 240, 170) if ok else (130, 120, 90)
    d.ellipse([cx - 70, cy - 110, cx + 70, cy + 30], fill=col, outline=WHT, width=5)
    d.rectangle([cx - 36, cy + 20, cx + 36, cy + 90], fill=STEEL)
    for i in range(3):
        d.line([(cx - 36, cy + 36 + i * 18), (cx + 36, cy + 42 + i * 18)], fill=DARK, width=4)
    d.line([(cx - 20, cy - 20), (cx - 8, cy - 60), (cx + 8, cy - 20), (cx + 20, cy - 60)], fill=(90, 70, 40), width=5)
    if not ok:
        d.ellipse([cx - 40, cy - 90, cx + 10, cy - 50], fill=(70, 60, 50))

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["FAR SÖNÜK, IŞIK TİTRİYOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Gece seni", "göremezler"], 150, font(60), WHT)
        d.rectangle([0, 860, W, 900], fill=(60, 64, 76))
        b = 0.55 + 0.45 * math.sin(ts * 13) * math.sin(ts * 3.1)
        headlight(d, 170, 680, max(0.05, b))
        if ts > S[1] - 2.0: pill(d, W // 2, 1000, "3 SEBEBE BAK", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 ŞARJ ZAYIF
        header(fr, a, 0, "SEBEP 1", ["Şarj zayıf"], "1", ["Işık gazla parlayıp sönüyorsa."])
        b = 0.5 + 0.45 * math.sin(a * 3.2)
        headlight(d, 170, 640, b)
        battery(d, W // 2 + 40, 800, 220, 120, 0.3, RED)
        if a > 2.8: pill(d, W // 2, 930, "ŞARJ SİSTEMİNE BAKTIR", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 GEVŞEK SOKET
        header(fr, a, 0, "SEBEP 2", ["Gevşek soket"], "2", ["Soket ve şase bağlantısına bak."])
        gap = int(14 + 10 * math.sin(a * 9)) if a < 3.0 else 0
        connector(d, W // 2, 700, gap, a < 3.4)
        if a > 3.4: pill(d, W // 2, 880, "OKSİDİ TEMİZLE", GRN, f=font(32))
        elif a > 1.0: pill(d, W // 2, 880, "GEVŞEK + OKSİT", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 AMPUL / CAM
        header(fr, a, 0, "SEBEP 3", ["Ampul ya da far camı"], "3", ["Ampul tipi kılavuzda yazar."])
        bulb(d, W // 2 - 150, 720, False)
        headlight(d, W // 2 + 120, 700, 0.4, matte=True)
        if a > 2.6: pill(d, W // 2, 930, "YORGUN AMPUL, MAT CAM", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ELEKTRİĞE KONTAK KAPALIYKEN DOKUN", ["Far zayıfsa gece çıkma"], None, None)
        for i, s in enumerate(["Motor kapalı", "Kontak kapalı"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 7.44
S_CTA = 5.32   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
