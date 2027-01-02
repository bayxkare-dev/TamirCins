#!/usr/bin/env python3
"""anim_ikinciel.py - Shorts 35 (İkinci el motor alırken 3 kontrol).

    python3 youtube/tools/anim_ikinciel.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (parlak motor, altında masraf), 1 ruhsat-şase eşleşmesi, 2 soğuk motor (duman/vuruntu),
3 zincir-lastik-fren (masraf -> pazarlık), kapanış (ustayla git; TAKİP ET; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok (şase numarası sembolik "X" ile).
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire, bolum)
from anim_zincir import drive
import anim_buji

NO = 35

def doc(d, cx, cy, label, code, ok):
    d.rounded_rectangle([cx - 130, cy - 90, cx + 130, cy + 90], 16, fill=WHT)
    ctext(d, cy - 72, label, font(26, "Black"), NAVY1, x=cx)
    d.rounded_rectangle([cx - 100, cy - 20, cx + 100, cy + 30], 10, fill=(225, 230, 240))
    ctext(d, cy - 14, code, font(30, "Black"), GRN if ok else RED, x=cx)

def moto(d, cx, cy):
    """Yan görünüş motosiklet: iki teker, gövde, depo, sele, ön çatal, gidon."""
    rx, fx = cx - 180, cx + 180
    tire(d, rx, cy, 85, 0); tire(d, fx, cy, 85, 0)
    d.line([(rx, cy), (cx - 40, cy - 30), (cx + 90, cy - 110)], fill=(200, 205, 215), width=14)   # şasi + salıncak
    d.line([(fx, cy), (cx + 120, cy - 170)], fill=(200, 205, 215), width=16)                      # ön çatal
    d.line([(cx + 105, cy - 175), (cx + 175, cy - 205)], fill=WHT, width=12)                      # gidon
    d.rounded_rectangle([cx - 30, cy - 160, cx + 110, cy - 100], 28, fill=RED)                    # depo
    d.rounded_rectangle([cx - 170, cy - 130, cx - 20, cy - 100], 14, fill=(30, 30, 35))           # sele
    d.rounded_rectangle([cx - 70, cy - 80, cx + 40, cy - 10], 14, fill=(70, 75, 90))              # motor bloğu
    d.line([(cx - 60, cy - 20), (rx - 30, cy - 40)], fill=(150, 150, 160), width=10)              # egzoz

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["İKİNCİ EL MOTOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Görüntüye bakıp", "alırsan masraf senin"], 150, font(54), WHT)
        moto(d, W // 2, 660)
        if ts > 2.6:
            for i, lab in enumerate(["ZİNCİR", "LASTİK", "FREN"]):
                if ts > 2.6 + i * .3: pill(d, W // 2 + (i - 1) * 200, 800, lab, RED, f=font(26))
        if ts > 4.2: pill(d, W // 2, 900, "ALMADAN ÖNCE 3 KONTROL", YEL, NAVY1, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 EVRAK
        header(fr, a, 0, "KONTROL 1", ["Evrak"], "1", ["Ruhsattaki şase numarası", "motordakiyle aynı mı?"])
        ok = a > 2.5
        doc(d, W // 2 - 150, 690, "RUHSAT", "XXXX-A", True)
        doc(d, W // 2 + 150, 690, "ŞASE", "XXXX-A" if ok else "?", ok)
        if ok: ctext(d, 800, "=", font(80, "Black"), GRN)
        if a > 3.5: pill(d, W // 2, 900, "AYNI DEĞİLSE ALMA", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 SOĞUK MOTOR
        header(fr, a, 0, "KONTROL 2", ["Soğuk motor"], "2", ["Satıcı önceden çalıştırmasın.", "Duman ve sesi dinle."])
        x = W // 2
        shake = math.sin(ts * 40) * 4 if a > 3 else 0
        d.rounded_rectangle([x - 150 + shake, 600, x + 150 + shake, 780], 26, fill=CARD, outline=WHT, width=5)
        ctext(d, 660, "SOĞUK", font(40, "Black"), (120, 190, 255), x=int(x + shake))
        if a > 3:
            for i in range(4):
                r = 30 + ((a * 50 + i * 30) % 90)
                d.ellipse([x + 170 + i * 20 - r // 2, 700 - i * 40 - r // 2, x + 170 + i * 20 + r // 2, 700 - i * 40 + r // 2],
                          fill=(150, 150, 165))
            ctext(d, 820, "DUMAN? VURUNTU?", font(30, "Black"), RED)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 ZİNCİR LASTİK FREN
        header(fr, a, 0, "KONTROL 3", ["Zincir, lastik, fren"], "3", ["Bitikse masraf senin.", "Pazarlıkta kullan."])
        drive(d, ts, .6, worn=True, y=700, spin=.6)
        if a > 3.2: pill(d, W // 2, 900, "PAZARLIKTA KULLAN", GRN, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "EMİN DEĞİLSEN", ["Ustayla birlikte git"], None, None)
        for i, s in enumerate(["Ruhsat = şase", "Soğuk çalıştır", "Zincir, lastik, fren"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > 2.6: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
