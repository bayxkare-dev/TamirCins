#!/usr/bin/env python3
"""anim_rodaj.py - Shorts 39 (Yeni motoru alıştırırken / rodaj 3 hata).

    python3 youtube/tools/anim_rodaj.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (yeni motosiklet, "YENİ" etiketi, devir saati kırmızıya), 1 tam gaz (kırmızı bölge, X),
2 hep aynı devir (ibre sabit -> oynayan ibre), 3 ilk bakım (yağ şişesi + takvim, kılavuz),
kapanış (yeni lastik kaygandır: sert fren/viraj yok; TAKİP ET; maskot + zil).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok; devir sınırı ve bakım zamanı kılavuzda.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, gauge, bolum)
from anim_ikinciel import moto
from anim_yag import bottle
import anim_buji

NO = 39

def tacho(d, cx, cy, r, k):
    """Devir saati: gauge + sağ üstte kırmızı bölge yayı."""
    gauge(d, cx, cy, r, k)
    d.arc([cx - r * .9, cy - r * .9, cx + r * .9, cy + r * .9], -60, -30, fill=RED, width=14)
    ctext(d, cy + r * .35, "DEVİR", font(24, "Black"), GRY, x=cx)

def big_x(d, cx, cy, s):
    for sg in (1, -1):
        d.line([(cx - s, cy - sg * s), (cx + s, cy + sg * s)], fill=RED, width=16)

def calendar(d, cx, cy):
    d.rounded_rectangle([cx - 90, cy - 80, cx + 90, cy + 90], 16, fill=WHT)
    d.rectangle([cx - 90, cy - 80, cx + 90, cy - 40], fill=RED)
    ctext(d, cy - 76, "İLK BAKIM", font(22, "Black"), WHT, x=cx)
    for r in range(3):
        for c in range(4):
            x = cx - 60 + c * 40; y = cy - 20 + r * 34
            d.rectangle([x - 12, y - 10, x + 12, y + 10], fill=(210, 215, 225))
    d.ellipse([cx + 8, cy + 26, cx + 52, cy + 66], outline=GRN, width=6)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["YENİ MOTORU ZORLARSAN"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motoru erken", "yorarsın"], 150, font(60), WHT)
        moto(d, W // 2 - 90, 680)
        d.rounded_rectangle([W // 2 - 220, 470, W // 2 - 100, 512], 21, fill=GRN)
        ctext(d, 474, "YENİ", font(26, "Black"), WHT, x=W // 2 - 160)
        tacho(d, W // 2 + 270, 800, 80, min(1.0, ts / 3))
        if ts > S[1] - 2.0: pill(d, W // 2, 940, "BU 3 HATAYI YAPMA", YEL, NAVY1, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 TAM GAZ
        header(fr, a, 0, "HATA 1", ["Tam gaz"], "1", ["Devir sınırı kılavuzda yazar."])
        kk = min(1.0, a / 1.6)
        tacho(d, W // 2, 720, 170, kk)
        if a > 2.0: big_x(d, W // 2 + 150, 600, 50)
        if a > 3.0: pill(d, W // 2, 930, "GAZI SONUNA KADAR AÇMA", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 HEP AYNI DEVİR
        header(fr, a, 0, "HATA 2", ["Hep aynı devir"], "2", ["Hızı ara ara değiştir."])
        if a < 2.6:
            kk = 0.45; col = RED
        else:
            kk = 0.4 + 0.18 * math.sin((a - 2.6) * 2.5); col = GRN
        tacho(d, W // 2, 720, 170, kk)
        ctext(d, 925, "SABİT DEVİR" if a < 2.6 else "DEĞİŞEN DEVİR", font(32, "Black"), col)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 İLK BAKIM
        header(fr, a, 0, "HATA 3", ["İlk bakımı atlamak"], "3", ["İlk yağ değişimi kılavuzdaki zamanda."])
        bottle(d, W // 2 - 140, 720)
        calendar(d, W // 2 + 150, 720)
        if a > 2.4: pill(d, W // 2, 930, "KILAVUZA BAK", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "YENİ LASTİK KAYGANDIR", ["Sert fren, sert viraj yok"], None, None)
        for i, s in enumerate(["Tam gaz yok", "Devri değiştir", "İlk bakımı yaptır"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 7.1
S_CTA = 5.0   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
