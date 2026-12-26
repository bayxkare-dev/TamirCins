#!/usr/bin/env python3
"""anim_rulman.py - Shorts 38 (Teker rulmanı bitti mi? 3 işaret).

    python3 youtube/tools/anim_rulman.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (virajda yalpalayan motosiklet), 1 uğultu, 2 sehpada teker sallama (boşluk),
3 elle çevirince takılma/hırıltı, kapanış (şüphen varsa binme; TAKİP ET; maskot + zil).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok. Güvenlik notu: rulmandan şüphen varsa binme.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire, bolum)
from anim_mars import STEEL, DARK
from anim_ikinciel import moto
from anim_disk import waves
import anim_buji

NO = 38

def wheel(d, cx, cy, r, ang, dx=0, tilt=0.0):
    """Önden/yandan teker + jant kolları; dx yatay kayma (boşluk), ang dönme açısı."""
    cx += dx
    tire(d, cx, cy, r, 0)
    for i in range(5):
        a = ang + i * 2 * math.pi / 5
        d.line([(cx, cy), (cx + math.cos(a) * r * .52, cy + math.sin(a) * r * .52)], fill=DARK, width=8)
    d.ellipse([cx - r * .16, cy - r * .16, cx + r * .16, cy + r * .16], fill=STEEL, outline=DARK, width=4)

def stand(d, cx, y):
    d.rectangle([cx - 110, y, cx + 110, y + 18], fill=STEEL)
    d.line([(cx - 90, y + 18), (cx - 120, y + 110)], fill=STEEL, width=12)
    d.line([(cx + 90, y + 18), (cx + 120, y + 110)], fill=STEEL, width=12)

def hand(d, x, y, flip):
    d.rounded_rectangle([x - 34, y - 26, x + 34, y + 26], 16, fill=(255, 220, 190))
    x0, x1 = sorted((x + flip * 30, x + flip * 70))
    d.rounded_rectangle([x0, y - 16, x1, y + 16], 12, fill=(255, 220, 190))

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["TEKER RULMANI BİTMİŞSE"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motor virajda", "yalpalar"], 150, font(60), WHT)
        ml = fr.layer(); md = ImageDraw.Draw(ml)
        moto(md, W // 2, 700)
        ang = 6 * math.sin(ts * 5)
        ml = ml.rotate(ang, center=(W // 2, 760))
        fr.put(ml)
        for s in (-1, 1):
            d.arc([W // 2 - 330, 420, W // 2 + 330, 900], 200 if s < 0 else -20, 230 if s < 0 else 10, fill=RED, width=8)
        if ts > S[1] - 2.0: pill(d, W // 2, 930, "3 İŞARETE BAK", YEL, NAVY1, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 UĞULTU
        header(fr, a, 0, "İŞARET 1", ["Uğultu sesi"], "1", ["Hızlandıkça artıyorsa bak."])
        sp = 2 + a * 2
        wheel(d, W // 2 - 80, 720, 150, a * sp)
        amp = min(1.0, a / 3)
        waves(d, W // 2 + 110, 720, a * (1 + amp), YEL)
        if a > 1.6: ctext(d, 905, "UĞUUUU...", font(40, "Black"), YEL)
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 BOŞLUK
        header(fr, a, 0, "İŞARET 2", ["Tekerde boşluk"], "2", ["Sehpaya al, iki yandan tut, salla."])
        stand(d, W // 2, 830)
        dx = int(14 * math.sin(a * 12)) if a > 2.5 else 0
        wheel(d, W // 2, 690, 140, 0, dx)
        hand(d, W // 2 - 150 + dx, 600, -1); hand(d, W // 2 + 150 + dx, 780, 1)
        if a > 2.5:
            for s in (-1, 1):
                d.line([(W // 2 + s * 200, 520), (W // 2 + s * 250, 520)], fill=YEL, width=8)
                d.polygon([(W // 2 + s * 262, 520), (W // 2 + s * 242, 506), (W // 2 + s * 242, 534)], fill=YEL)
        if a > 4.0: pill(d, W // 2, 960, "BOŞLUK = RULMAN?", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 TAKILMA
        header(fr, a, 0, "İŞARET 3", ["Takılma, hırıltı"], "3", ["Tekeri elle çevir, dinle."])
        stuck = (a * 3) % 2 > 1.6
        ang = a * 2.2 - (0.3 if stuck else 0)
        stand(d, W // 2, 830)
        wheel(d, W // 2, 690, 140, ang)
        d.arc([W // 2 - 190, 500, W // 2 + 190, 880], -60, 20, fill=WHT, width=8)
        if a > 1.5:
            ctext(d, 905 + 55, "HIRR... TAK", font(34, "Black"), RED if stuck else YEL)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "RULMANDAN ŞÜPHEN VARSA BİNME", ["Ustaya göster"], None, None)
        for i, s in enumerate(["Uğultu sesi", "Tekerde boşluk", "Takılma, hırıltı"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 5.4
S_CTA = 3.3   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
