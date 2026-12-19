#!/usr/bin/env python3
"""anim_yagyakma.py - Shorts 40 (Motor yağ yakıyor mu? 3 işaret).

    python3 youtube/tools/anim_yagyakma.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (egzozdan mavi duman), 1 mavi duman (gaz açınca artar), 2 yağ hızlı azalıyor
(gözetleme camında seviye düşer, altta damla yok), 3 buji yağlı, kapanış (yağ alt çizginin altındaysa
çalıştırma; TAKİP ET; maskot + zil). Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, bolum)
from anim_duman import exhaust, puffs, SBLUE
from anim_mars import STEEL, DARK
import anim_buji

NO = 40
OIL = (200, 140, 30)

def window(d, cx, cy, r, lvl):
    """Motor bloğu + yuvarlak yağ gözetleme camı; lvl 0..1, üst/alt çizgi."""
    d.rounded_rectangle([cx - 230, cy - 170, cx + 230, cy + 170], 40, fill=(70, 75, 90), outline=DARK, width=6)
    d.ellipse([cx - r - 14, cy - r - 14, cx + r + 14, cy + r + 14], fill=STEEL)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(225, 230, 240))
    fy = cy + r - 2 * r * lvl
    d.chord([cx - r, cy - r, cx + r, cy + r], 0, 180, fill=OIL) if lvl >= 0.5 else None
    for y in range(int(max(fy, cy - r)), int(cy + r)):
        dx = math.sqrt(max(0, r * r - (y - cy) ** 2))
        d.line([(cx - dx, y), (cx + dx, y)], fill=OIL)
    for yy, lab in ((cy - r * .45, "ÜST"), (cy + r * .45, "ALT")):
        d.line([(cx - r - 30, yy), (cx + r + 30, yy)], fill=WHT, width=5)
        d.text((cx + r + 40, yy - 18), lab, font=font(28, "Black"), fill=WHT)

def drop(d, cx, cy, s, col):
    d.polygon([(cx, cy - s * 1.6), (cx - s, cy), (cx + s, cy)], fill=col)
    d.ellipse([cx - s, cy - s, cx + s, cy + s], fill=col)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    EX, EY = 170, 860
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["EGZOZDAN MAVİ DUMAN"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motor yağ", "yakıyor olabilir"], 150, font(60), WHT)
        exhaust(d, EX, EY); puffs(d, EX + 330, EY - 10, ts, SBLUE, 1.1)
        if ts > S[1] - 2.0: pill(d, W // 2, 1000, "3 İŞARETE BAK", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 MAVİ DUMAN
        header(fr, a, 0, "İŞARET 1", ["Mavi duman"], "1", ["Özellikle gaz açınca."])
        thick = 0.7 if a < 2.0 else 1.4
        exhaust(d, EX, EY); puffs(d, EX + 330, EY - 10, ts, SBLUE, thick, n=9 if a < 2.0 else 13)
        if a > 2.0: pill(d, W // 2 - 60, 520, "GAZ AÇINCA ARTIYOR", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 YAĞ HIZLA AZALIYOR
        header(fr, a, 0, "İŞARET 2", ["Yağ hızlı azalıyor"], "2", ["Altta damla yok, seviye düşüyor."])
        lvl = max(0.18, 0.75 - a * 0.12)
        window(d, W // 2 - 40, 700, 110, lvl)
        d.line([(120, 950), (W - 120, 950)], fill=GRY, width=6)
        drop(d, W // 2 - 60, 915, 22, OIL)
        if a > 1.2:
            for sg in (1, -1):
                d.line([(W // 2 - 100, 915 - sg * 40), (W // 2 - 20, 915 + sg * 40)], fill=RED, width=10)
            d.text((W // 2 + 10, 893), "DAMLA YOK", font=font(32, "Black"), fill=WHT)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 BUJİ YAĞLI
        header(fr, a, 0, "İŞARET 3", ["Buji yağlı"], "3", ["Ucu yağlı ve kararmışsa bak."])
        anim_buji.plug(d, W // 2, 740, (45, 38, 30), wet=True, s=0.9)
        if a > 2.0: pill(d, W // 2, 960, "YAĞ YANMA ODASINDA", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "YAĞ ALT ÇİZGİNİN ALTINDAYSA", ["Motoru çalıştırma"], None, None)
        for i, s in enumerate(["Yağı tamamla", "Ustaya göster"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 8.16
S_CTA = 6.16   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
