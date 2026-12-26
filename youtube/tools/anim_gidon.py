#!/usr/bin/env python3
"""anim_gidon.py - Shorts 29 (Gidon titriyorsa 3 sebep) animasyonu.

    python3 youtube/tools/anim_gidon.py ses.mp3 cikti.mp4 S0,...,S4,SON

Sahneler: hook, 1 lastik balansı, 2 jant eğri / lastik şişkin, 3 gidon rulmanı gevşek,
kapanış (frende artıyorsa disk, ustaya göster, kaydet, maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire)
from anim_mars import STEEL, DARK
import anim_buji

def handlebar(d, cx, cy, ang=0.0, lever=False):
    """Önden gidon: ortada boğaz, iki yanda elcik; ang radyan eğim."""
    L = 230
    dx, dy = math.cos(ang) * L, math.sin(ang) * L
    d.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=STEEL, width=22)
    for s in (-1, 1):
        gx, gy = cx + s * dx * .92, cy + s * dy * .92
        d.line([(gx - s * math.cos(ang) * 50, gy - s * math.sin(ang) * 50), (gx + s * math.cos(ang) * 20, gy + s * math.sin(ang) * 20)],
               fill=DARK, width=36)
    if lever:
        d.line([(cx + dx * .7, cy + dy * .7 + 10), (cx + dx * .95, cy + dy * .95 + 40)], fill=YEL, width=10)
    d.rounded_rectangle([cx - 30, cy - 20, cx + 30, cy + 30], 8, fill=STEEL)

def fork(d, cx, top, bot):
    for s in (-1, 1):
        d.line([(cx + s * 50, top), (cx + s * 50, bot)], fill=STEEL, width=20)

def shake_lines(d, cx, cy, col=YEL):
    for s in (-1, 1):
        for i in range(3):
            x = cx + s * (280 + i * 18)
            d.line([(x, cy - 30 + i * 6), (x, cy + 30 - i * 6)], fill=col, width=6)

def weight(d, cx, cy, r, ang):
    x, y = cx + math.cos(ang) * r * .58, cy + math.sin(ang) * r * .58
    d.rounded_rectangle([x - 16, y - 10, x + 16, y + 10], 4, fill=YEL)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["DİKKAT"], 90, font(30), RED)
        text_block(fr, ts, 0.1, ["Gidon titriyorsa", "bu 3 sebebe bak"], 150, font(56), WHT)
        ang = 0.06 * math.sin(ts * 30)
        fork(d, W // 2, 660, 860)
        handlebar(d, W // 2, 640, ang)
        shake_lines(d, W // 2, 640)
        if ts > 2.9: pill(d, W // 2, 900, "SONUNCUSU EN TEHLİKELİSİ", RED, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 BALANS
        header(fr, a, 0, "SEBEP 1", ["Lastik balansı", "bozuk"], "1",
               ["Belli bir hızda başlar,", "hız değişince azalır."])
        wob = 8 * math.sin(ts * 25)
        ang = ts * 5
        tire(d, W // 2 + wob, 740, 170, 0)
        weight(d, W // 2 + wob, 740, 170, ang)
        if a > 2.5:
            ctext(d, 560, "BELLİ HIZDA TİTRER", font(28), YEL)
        if a > 6.0: pill(d, W // 2, 930, "BALANS YAPTIR", GRN, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 JANT / ŞİŞKİN
        header(fr, a, 0, "SEBEP 2", ["Jant eğri ya da", "lastik şişkin"], "2",
               ["Tekerleği yavaşça çevir,", "yalpalıyor mu bak."])
        cx, cy, r = W // 2, 740, 170
        tire(d, cx, cy, r, 0)
        bang = ts * 1.5
        bx, by = cx + math.cos(bang) * (r - 6), cy + math.sin(bang) * (r - 6)
        d.ellipse([bx - 34, by - 34, bx + 34, by + 34], fill=(35, 35, 40), outline=RED, width=6)
        d.arc([cx - r - 40, cy - r - 40, cx + r + 40, cy + r + 40], -60, 20, fill=GRN, width=8)
        if a > 3.6: pill(d, W // 2, 930, "YALPALIYOR MU BAK", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 RULMAN
        header(fr, a, 0, "SEBEP 3", ["Gidon rulmanı", "gevşek"], "3",
               ["Ön freni sık, motoru ileri geri it:", "tık tık hissedersin."])
        push = 18 * math.sin(ts * 6) if a > 2.4 else 0
        fork(d, W // 2 + push * .3, 620, 820)
        tire(d, W // 2 + push, 860, 90, 0)
        handlebar(d, W // 2, 600, 0, lever=a > 2.4)
        if a > 2.4 and abs(push) > 14:
            ctext(d, 650, "TIK!", font(40, "Black"), RED, x=150)
        if a > 4.6: pill(d, W // 2, 960, "USTAYA GÖSTER", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "FRENDE ARTIYORSA DİSKE BAKTIR", ["Böyle uzun yola çıkma"], None, None)
        for i, s in enumerate(["Balans bozuk", "Jant eğri, lastik şişkin", "Gidon rulmanı gevşek"]):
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
