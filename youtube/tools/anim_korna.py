#!/usr/bin/env python3
"""anim_korna.py - Shorts 47 (Korna çalmıyor: 3 kontrol).

    python3 youtube/tools/anim_korna.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (sessiz korna), 1 sigorta (yanık sigorta aynı değerdekiyle değişir; değer kapakta/kılavuzda),
2 korna arkasındaki soket (gevşek/paslı → temizle, sıkıca tak), 3 buton ve korna (basınca ses yok → ustaya
ölçtür), kapanış (elektriğe kontak kapalıyken dokun; tamir edilene kadar daha dikkatli sür; TAKİP ET;
maskot + zil). Yalnızca motosiklet. Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, text_block, header, dots, pill, check, cta, bolum)
from anim_mars import STEEL, DARK
from anim_elektrik import fuse
from anim_far import connector
from anim_ses import waves
import anim_buji

NO = 47

def horn(d, cx, cy, s=1.0):
    """Motosiklet disk kornası: bağlantı ayağı + yuvarlak gövde."""
    r = int(80 * s)
    d.rectangle([cx - 10 * s, cy - r - 40 * s, cx + 10 * s, cy - r + 10], fill=STEEL)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(40, 42, 50), outline=WHT, width=5)
    d.ellipse([cx - r * .62, cy - r * .62, cx + r * .62, cy + r * .62], fill=(70, 74, 86))
    d.ellipse([cx - r * .2, cy - r * .2, cx + r * .2, cy + r * .2], fill=STEEL)

def mute(d, cx, cy, r):
    d.line([(cx - r, cy - r), (cx + r, cy + r)], fill=RED, width=12)
    d.line([(cx - r, cy + r), (cx + r, cy - r)], fill=RED, width=12)

def button(d, cx, cy, pressed):
    d.rounded_rectangle([cx - 110, cy - 70, cx + 110, cy + 70], 26, fill=(40, 44, 56), outline=WHT, width=4)
    off = 8 if pressed else 0
    d.rounded_rectangle([cx - 60, cy - 30 + off, cx + 60, cy + 30 + off], 16, fill=(220, 224, 235))
    d.arc([cx - 28, cy - 18 + off, cx + 4, cy + 14 + off], 300, 60, fill=DARK, width=5)
    d.polygon([(cx - 40, cy - 10 + off), (cx - 22, cy - 10 + off), (cx - 22, cy + 8 + off), (cx - 40, cy + 8 + off)], fill=DARK)
    d.line([(cx - 200, cy), (cx - 110, cy)], fill=WHT, width=18)   # gidon borusu

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["KORNA ÇALMIYOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Tehlikede", "kimseyi uyaramazsın"], 150, font(58), WHT)
        horn(d, W // 2, 740, 1.3)
        if ts > 1.4: mute(d, W // 2, 740, 120)
        if ts > S[1] - 2.0: pill(d, W // 2, 1000, "3 KONTROL", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 SİGORTA
        header(fr, a, 0, "KONTROL 1", ["Sigorta"], "1", ["Değer kapakta ya da kılavuzda."])
        fuse(d, W // 2 - 150, 690, a >= 3.0, BLUE)
        fuse(d, W // 2 + 150, 690, True, BLUE)
        d.text((W // 2 - 190 if a < 3.0 else W // 2 - 180, 872), "YANIK" if a < 3.0 else "YENİ", font=font(26), fill=RED if a < 3.0 else GRN)
        d.text((W // 2 + 100, 872), "SAĞLAM", font=font(26), fill=GRN)
        if a > 4.0: pill(d, W // 2, 930, "AYNI DEĞERDEKİYLE DEĞİŞTİR", YEL, NAVY1, f=font(28))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 KABLO VE SOKET
        header(fr, a, 0, "KONTROL 2", ["Kablo ve soket"], "2", ["Paslıysa temizle."])
        horn(d, W // 2, 650, 0.9)
        fixed = a > 4.2
        gap = 0 if fixed else int(14 + 6 * math.sin(a * 6))
        connector(d, W // 2, 820, gap, not fixed)
        if fixed: waves(d, W // 2 + 90, 650, a, YEL)
        if a > 4.2: pill(d, W // 2, 930, "TEMİZLE + SIKICA TAK", GRN, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 BUTON VE KORNA
        header(fr, a, 0, "KONTROL 3", ["Buton ve korna"], "3", ["Basınca hiç ses yoksa."])
        button(d, W // 2 - 120, 700, (a * 1.5) % 1 < 0.4)
        horn(d, W // 2 + 200, 720, 0.8)
        if a > 2.0: mute(d, W // 2 + 200, 720, 70)
        if a > 5.0: pill(d, W // 2, 935, "USTAYA ÖLÇTÜR", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ELEKTRİĞE KONTAK KAPALIYKEN DOKUN", ["Korna yoksa", "daha dikkatli sür"], None, None)
        for i, s in enumerate(["Kontak kapalı", "Hemen tamir ettir"]):
            y = 340 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 7.76
S_CTA = 5.72   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
