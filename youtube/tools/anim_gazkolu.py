#!/usr/bin/env python3
"""anim_gazkolu.py - Shorts 43 (Gaz kolu boşluğu ve gaz teli: 3 işaret).

    python3 youtube/tools/anim_gazkolu.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (gaz bırakıldı ama devir yüksekte kaldı), 1 fazla boşluk, 2 kol geri dönmüyor,
3 gidonu çevirince devir artıyor, kapanış (gaz takılıyorsa yola çıkma, ustaya göster;
TAKİP ET; maskot + zil). Yalnızca motosiklet. Sayı yok; boşluk ayarı kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, bolum, gauge)
from anim_mars import throttle
from anim_gidon import handlebar
import anim_buji

NO = 43

def dial(d, cx, cy, r, ang, play=None):
    """Elcik dönüş göstergesi: ang radyan (0 = kapalı, yukarı). play = boşluk yayı (derece)."""
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=WHT, width=6)
    if play:
        d.pieslice([cx - r + 8, cy - r + 8, cx + r - 8, cy + r - 8], -90, -90 + play, fill=(220, 70, 60, 150))
    ex, ey = cx + math.sin(ang) * (r - 18), cy - math.cos(ang) * (r - 18)
    d.line([(cx, cy), (ex, ey)], fill=YEL, width=10)
    d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=YEL)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["GAZ KOLU TAKILIRSA"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Bıraksan da", "motor çeker"], 150, font(60), WHT)
        throttle(d, W // 2 - 60, 620)
        gauge(d, W // 2, 820, 110, min(0.85, ts / 2.0))
        if ts > 2.2: pill(d, W // 2, 470, "GAZ BIRAKILDI, DEVİR DÜŞMEDİ", RED, f=font(28))
        if ts > S[1] - 1.8: pill(d, W // 2, 1000, "3 İŞARETE BAK", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 FAZLA BOŞLUK
        header(fr, a, 0, "İŞARET 1", ["Fazla boşluk"], "1", ["Ayarı kılavuzdaki gibi yaptır."])
        throttle(d, W // 2 - 60, 560)
        ang = 0.9 * abs(math.sin(a * 1.6))
        dial(d, W // 2, 770, 130, ang, play=None if a > 4.0 else 75)
        if a > 4.0: pill(d, W // 2, 935, "AYAR KILAVUZDA", GRN, f=font(32))
        elif a > 1.2: pill(d, W // 2, 935, "BOŞTA ÇOK DÖNÜYOR", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 GERİ DÖNMÜYOR
        header(fr, a, 0, "İŞARET 2", ["Geri dönmüyor"], "2", ["Bırakınca kol hemen kapanmalı."])
        throttle(d, W // 2 - 60, 560)
        ph = a % 3.0
        if ph < 1.0: ang = ph * 1.4
        else: ang = 1.4 * math.exp(-(ph - 1.0) * (6.0 if a > 3.0 else 0.25))
        dial(d, W // 2, 770, 130, ang)
        ok = a > 3.0
        pill(d, W // 2, 935, "HEMEN KAPANIYOR" if ok else "YAVAŞ DÖNÜYOR", GRN if ok else RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 GİDON ÇEVİRİNCE DEVİR
        header(fr, a, 0, "İŞARET 3", ["Gidonu çevirince", "devir artıyor"], "3", None)
        sw = math.sin(a * 1.8) * 0.35
        handlebar(d, W // 2, 640, sw)
        gauge(d, W // 2, 860, 110, 0.15 + 0.5 * abs(sw) / 0.35)
        if a > 3.0: pill(d, W // 2, 1010, "GAZ TELİNİ KONTROL ETTİR", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "GAZ TAKILIYORSA", ["Yola çıkma"], None, None)
        for i, s in enumerate(["Ustaya göster"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 6.08
S_CTA = 4.08   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
