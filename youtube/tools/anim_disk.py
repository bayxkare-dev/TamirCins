#!/usr/bin/env python3
"""anim_disk.py - Shorts 37 (Fren diski bitti mi? 3 işaret).

    python3 youtube/tools/anim_disk.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (dönen disk, fren mesafesi uzuyor), 1 sürtme/gıcırtı sesi, 2 fren kolunda titreme,
3 disk kenarında basamak + derin çizik (sınır değer diskin üstünde / kılavuzda), kapanış (şüphen varsa binme).
Yalnızca motosiklet (voice.md KESİN KURAL). Sayı yok. Güvenlik notu: frenden şüphen varsa binme.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, bolum)
from anim_mars import STEEL, DARK
from anim_balata import pads, sparks
import anim_buji

NO = 37

def disc(d, cx, cy, r, ang, scratches=False):
    """Önden fren diski: dış halka, delikler, göbek, kaliper."""
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=STEEL, outline=(120, 126, 140), width=4)
    d.ellipse([cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55], fill=DARK)
    for i in range(12):
        a = ang + i * math.pi / 6; rr = r * .78
        x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr
        d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=DARK)
    for i in range(5):
        a = ang + i * 2 * math.pi / 5; rr = r * .38
        x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr
        d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=STEEL)
    if scratches:
        for q in (.66, .72, .9):
            d.arc([cx - r * q, cy - r * q, cx + r * q, cy + r * q], 0, 360, fill=(110, 115, 128), width=3)
    d.rounded_rectangle([cx + r * .55, cy - r * .55, cx + r * 1.1, cy + r * .1], 22, fill=RED)   # kaliper

def waves(d, cx, cy, t, col):
    for i in range(3):
        rr = 40 + ((t * 120 + i * 45) % 135)
        d.arc([cx - rr, cy - rr, cx + rr, cy + rr], -40, 40, fill=col, width=6)

def lever(d, cx, cy, shake):
    """Sağ gidon ucu + ön fren kolu (yandan); shake>0 ise kol titrer."""
    d.line([(60, cy), (cx + 120, cy)], fill=STEEL, width=26)                          # gidon
    d.rounded_rectangle([cx - 40, cy - 34, cx + 150, cy + 34], 16, fill=(40, 40, 46))  # elcik
    j = int(math.sin(shake * 60) * 10) if shake else 0
    d.line([(cx - 40, cy - 40 + j), (cx + 200, cy - 90 + j)], fill=WHT, width=16)    # kol
    if shake:
        for s in (-1, 1):
            d.line([(cx + 210, cy - 120 + s * 20), (cx + 240, cy - 120 + s * 30)], fill=YEL, width=6)

def profile(d, cx, cy, worn):
    """Diskin yandan kesiti: çalışma yüzeyi incelir, dış kenarda basamak kalır."""
    th = int(60 - 26 * worn)
    d.rectangle([cx - 230, cy - 30, cx - 150, cy + 30], fill=STEEL)                    # kenar (dudak)
    d.rectangle([cx - 150, cy - th // 2, cx + 230, cy + th // 2], fill=STEEL)
    if worn > .5:
        d.line([(cx - 150, cy - 30), (cx - 150, cy - th // 2)], fill=RED, width=6)
        d.line([(cx - 150, cy + 30), (cx - 150, cy + th // 2)], fill=RED, width=6)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["FREN DİSKİ İNCELİRSE"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motor geç durur"], 150, font(60), WHT)
        disc(d, W // 2 - 40, 560, 190, ts * 2.5)
        L = 200 + min(260, ts * 110)
        d.line([(W // 2 - L / 2, 820), (W // 2 + L / 2, 820)], fill=RED, width=10)
        for x in (W // 2 - L / 2, W // 2 + L / 2): d.line([(x, 795), (x, 845)], fill=RED, width=10)
        ctext(d, 860, "FREN MESAFESİ", font(26, "Black"), RED)
        if ts > S[1] - 1.8: pill(d, W // 2, 930, "3 İŞARETE BAK", YEL, NAVY1, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 SES
        header(fr, a, 0, "İŞARET 1", ["Sürtme, gıcırtı"], "1", ["Fren yaparken ses varsa bak."])
        pads(d, W // 2 - 60, 720, 0.25, False)
        sparks(d, W // 2 - 60, 720, a)
        waves(d, W // 2 + 140, 720, a, YEL)
        if a > 1.4: ctext(d, 925, "GICIRT!", font(40, "Black"), YEL)
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 TİTREME
        header(fr, a, 0, "İŞARET 2", ["Kolda titreme"], "2", ["Disk eğilmiş olabilir."])
        lever(d, W // 2 - 120, 720, a if a > 0.8 else 0)
        if a > 2.0: pill(d, W // 2, 880, "EĞİK DİSK?", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 KENAR
        header(fr, a, 0, "İŞARET 3", ["Diskin kenarı"], "3", ["Sınır değer diskin üstünde", "ya da kılavuzda."])
        worn = min(1.0, a / 2.5)
        profile(d, W // 2, 640, worn)
        if worn > .5: ctext(d, 700, "BASAMAK", font(28, "Black"), RED, x=W // 2 - 150)
        if a > 3.0:
            disc(d, W // 2, 850, 95, 0, scratches=True)
            ctext(d, 820, "ÇİZİK?", font(28, "Black"), YEL, x=W // 2 - 200)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "FRENDEN ŞÜPHEN VARSA BİNME", ["Ustaya göster"], None, None)
        for i, s in enumerate(["Sürtme, gıcırtı", "Kolda titreme", "Kenarda basamak"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > 3.6: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
