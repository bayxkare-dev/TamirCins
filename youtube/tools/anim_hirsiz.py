#!/usr/bin/env python3
"""anim_hirsiz.py - Shorts 46 (Motoru hırsızdan korumak: 3 önlem).

    python3 youtube/tools/anim_hirsiz.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (kilitsiz motor geceleyin kaybolur), 1 disk kilidi + gidona bağlı hatırlatma ipi,
2 direğe zincir (zincir yere değmez), 3 ışıklı ve kameralı yer + alarm/takip cihazı, kapanış (anahtarı
kontakta bırakma; disk kilidi takılıyken motoru oynatma; TAKİP ET; maskot + zil). Yalnızca motosiklet. Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, text_block, header, dots, pill, check, cta, bolum)
from anim_mars import STEEL, DARK
from anim_disk import disc
from anim_ikinciel import moto
import anim_buji

NO = 46
ORG = (255, 140, 30)

def disc_lock(d, cx, cy):
    """Diskin kenarına takılmış sarı disk kilidi."""
    d.rounded_rectangle([cx - 40, cy - 60, cx + 40, cy + 60], 16, fill=YEL, outline=WHT, width=4)
    d.rectangle([cx - 14, cy - 90, cx + 14, cy - 60], fill=STEEL)
    d.ellipse([cx - 12, cy + 10, cx + 12, cy + 34], fill=DARK)

def chain_line(d, x0, y0, x1, y1, n=14):
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; y = y0 + (y1 - y0) * i / n
        if i % 2: d.ellipse([x - 16, y - 9, x + 16, y + 9], outline=(200, 205, 215), width=6)
        else: d.ellipse([x - 9, y - 16, x + 9, y + 16], outline=(170, 175, 185), width=6)

def pole(d, x, y0, y1):
    d.rectangle([x - 18, y0, x + 18, y1], fill=(110, 115, 130), outline=WHT, width=3)

def lamp_post(d, x, y_top, y_bot, on=True):
    d.rectangle([x - 10, y_top, x + 10, y_bot], fill=(110, 115, 130))
    d.line([(x, y_top), (x + 70, y_top)], fill=(110, 115, 130), width=12)
    d.ellipse([x + 50, y_top - 6, x + 100, y_top + 22], fill=(255, 240, 170) if on else GRY)

def camera(d, cx, cy, blink):
    d.rounded_rectangle([cx - 60, cy - 26, cx + 40, cy + 26], 10, fill=(230, 232, 240), outline=WHT, width=3)
    d.ellipse([cx + 30, cy - 22, cx + 74, cy + 22], fill=DARK, outline=WHT, width=3)
    d.line([(cx - 30, cy - 26), (cx - 30, cy - 50), (cx + 60, cy - 50)], fill=GRY, width=8)
    if blink: d.ellipse([cx - 50, cy - 16, cx - 36, cy - 2], fill=RED)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["HIRSIZA KARŞI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Kilitsiz motor", "sabah yerinde olmaz"], 150, font(58), WHT)
        gone = ramp(ts - 2.2, .8)
        if gone < 1:
            ml = fr.layer(); moto(ImageDraw.Draw(ml), W // 2, 800); fr.put(ml, 1 - gone)
        if gone > 0.3:
            d.rounded_rectangle([W // 2 - 270, 600, W // 2 + 270, 890], 30, outline=GRY, width=5)
            d.text((W // 2 - 30, 680), "?", font=font(120, "Black"), fill=RED)
        if ts > S[1] - 2.0: pill(d, W // 2, 1000, "3 ÖNLEMİ AL", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 DİSK KİLİDİ
        header(fr, a, 0, "ÖNLEM 1", ["Disk kilidi"], "1", ["İpini gidona bağla."])
        disc(d, W // 2 - 60, 780, 140, 0.3)
        if a > 0.8: disc_lock(d, W // 2 - 60, 640 + 0)
        if a > 2.0:
            d.line([(W // 2 - 40, 600), (W // 2 + 80, 560), (W // 2 + 220, 600)], fill=ORG, width=7)
            d.line([(W // 2 + 180, 610), (W // 2 + 300, 580)], fill=WHT, width=16)   # gidon
        if a > 3.6: pill(d, W // 2, 930, "UNUTUP YOLA ÇIKMA", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ZİNCİR
        header(fr, a, 0, "ÖNLEM 2", ["Zincirle sabitle"], "2", ["Direğe ya da sabit bir yere."])
        pole(d, 110, 600, 900)
        moto(d, W // 2 + 80, 820)
        if a > 0.8:
            n = int(min(1, (a - 0.8) / 1.2) * 12)
            if n: chain_line(d, 128, 760, 128 + (W // 2 + 80 - 180 - 128) * n / 12, 760, n)
        if a > 3.4: pill(d, W // 2, 930, "ZİNCİR YERE DEĞMESİN", GRN, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 IŞIKLI + KAMERALI YER
        header(fr, a, 0, "ÖNLEM 3", ["Görünür yere", "park et"], "3", ["Alarm ya da takip cihazı."])
        if a > 0.6:
            cl = fr.layer(); ImageDraw.Draw(cl).polygon([(165, 640), (205, 640), (420, 900), (20, 900)], fill=(255, 240, 170, 255)); fr.put(cl, 0.18 * ramp(a - 0.6, .4))
        lamp_post(d, 110, 620, 900, on=a > 0.6)
        camera(d, W - 130, 560, (a * 2) % 1 < 0.5)
        moto(d, W // 2 + 40, 830)
        if a > 4.4: pill(d, W // 2, 935, "IŞIKLI + KAMERALI YER", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ANAHTARI KONTAKTA BIRAKMA", ["Kilit takılıyken", "motoru oynatma"], None, None)
        for i, s in enumerate(["Anahtar cebinde", "Önce kilidi çıkar"]):
            y = 340 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 9.28
S_CTA = 7.24   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
