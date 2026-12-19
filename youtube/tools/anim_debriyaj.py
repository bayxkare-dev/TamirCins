#!/usr/bin/env python3
"""anim_debriyaj.py - Shorts 16 (Debriyaj kaçırıyor mu? 3 işaret) animasyonu.

    python3 youtube/tools/anim_debriyaj.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook (devir var hız yok), 1 devir/hız, 2 yanık koku, 3 kol boşluğu, yağ, güvenlik+usta, kapanış.
Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, gauge)
from anim_mars import STEEL, DARK
import anim_buji

PAD = (150, 90, 60)
OIL = (214, 150, 40)

def gauges(d, y, rpm, spd):
    """Solda DEVİR, sağda HIZ göstergesi."""
    for x, k, lab in ((W // 2 - 160, rpm, "DEVİR"), (W // 2 + 160, spd, "HIZ")):
        gauge(d, x, y, 120, k)
        ctext(d, y + 140, lab, font(30), GRY, x=x)

def plates(d, cx, cy, t, slip):
    """Debriyaj paketi kesiti: sürtünme diskleri (kahve) + çelik diskler. Kayarken çizgiler kayar."""
    for i in range(7):
        y = cy - 150 + i * 46
        fric = i % 2 == 0
        d.rounded_rectangle([cx - 190, y, cx + 190, y + 30], 10, fill=PAD if fric else STEEL)
        sh = (t * (220 if slip and fric else 60)) % 60
        for j in range(7):
            x = cx - 180 + (j * 60 + sh) % 360
            d.line([(x, y + 6), (x + 14, y + 24)], fill=DARK, width=4)
    if slip:
        for s in (-1, 1):
            d.polygon([(cx + s * 230, cy - 20), (cx + s * 230, cy + 20), (cx + s * 260, cy)], fill=YEL)

def smoke(d, cx, cy, t):
    for i in range(4):
        x0 = cx - 120 + i * 80
        pts = []
        for j in range(10):
            y = cy - j * 14
            pts.append((x0 + math.sin(j * 0.6 + t * 4 + i) * 14, y - (t * 40) % 30))
        d.line(pts, fill=(150, 150, 160), width=8)

def lever(d, cx, cy, play):
    """Sol el debriyaj kolu; play 0..1 kolun boşluğu (köşeli parantezle gösterilir)."""
    d.rounded_rectangle([cx - 40, cy - 24, cx + 300, cy + 24], 20, fill=STEEL)          # gidon
    d.rounded_rectangle([cx + 150, cy - 34, cx + 270, cy + 34], 14, fill=(35, 35, 40))  # elcik
    x0, y0 = cx, cy + 30
    d.ellipse([x0 - 24, y0 - 24, x0 + 24, y0 + 24], fill=STEEL)
    d.line([(x0, y0), (x0 + 270, y0 + 80)], fill=(200, 206, 220), width=22)
    d.line([(x0 - 10, y0), (x0 - 90, y0 - 70), (x0 - 220, y0 - 70)], fill=(35, 35, 40), width=10)  # tel
    gap = int(10 + 70 * play)
    gx = x0 + 230
    d.line([(gx, y0 + 100), (gx, y0 + 100 + gap)], fill=GRN if play > 0.3 else RED, width=6)
    for yy in (y0 + 100, y0 + 100 + gap):
        d.line([(gx - 16, yy), (gx + 16, yy)], fill=GRN if play > 0.3 else RED, width=6)

def bottle(d, cx, cy, col, lab, ok):
    d.rounded_rectangle([cx - 80, cy - 120, cx + 80, cy + 120], 22, fill=col)
    d.rectangle([cx - 30, cy - 160, cx + 30, cy - 120], fill=DARK)
    d.rounded_rectangle([cx - 66, cy - 40, cx + 66, cy + 40], 10, fill=WHT)
    ctext(d, cy - 16, lab, font(24, "Black"), DARK, x=cx)
    check(d, cx, cy + 180, 30, ok)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["DEBRİYAJ"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Devir yükseliyor,", "motor gitmiyor"], 150, font(58), WHT)
        gauges(d, 560, min(0.95, ts / 2.5), 0.2)
        if ts > 3.9:
            d.rounded_rectangle([W // 2 - 220, 800, W // 2 + 220, 880], 30, fill=RED)
            ctext(d, 812, "KAÇIRIYOR", font(48, "Black"), WHT)
        if ts > S[1] - 1.8: pill(d, W // 2, 960, "3 İŞARETTEN ANLARSIN", YEL, NAVY1, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 DEVİR VAR HIZ YOK
        header(fr, a, 0, "İŞARET 1", ["Devir çıkıyor,", "hız gelmiyor"], "1", ["En çok yokuşta ve sert gazda."])
        gauges(d, 700, 0.3 + 0.6 * (0.5 + 0.5 * math.sin(a * 2)), 0.25)
        if a > 2.6: pill(d, W // 2, 920, "YOKUŞ + SERT GAZ", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 YANIK KOKU
        header(fr, a, 0, "İŞARET 2", ["Yanık koku"], "2", ["Sürüşten sonra", "yanık balata kokusu."])
        plates(d, W // 2, 820, ts, True)
        smoke(d, W // 2, 660, ts)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 KOL BOŞLUĞU
        header(fr, a, 0, "İŞARET 3", ["Kolda boşluk kalmadı"], "3", ["Boşluksuz kol = balata tam kavramaz.",
                                                                    "Ölçüsü kullanım kılavuzunda."])
        play = 1.0 if a < 1.2 else max(0.0, 1 - (a - 1.2) / 1.5)
        lever(d, 180, 640, play)
        ctext(d, 870, "BOŞLUK", font(26), GRN if play > 0.3 else RED, x=180 + 230)
        if a > 2.8: pill(d, W // 2, 940, "BOŞLUK = KILAVUZDAKİ ÖLÇÜ", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # YAĞ
        header(fr, a, 0, "YAĞ DA ÖNEMLİ", ["Kılavuzda yazan yağ"], None, ["Başkası debriyajı kaydırabilir."])
        bottle(d, W // 2 - 150, 700, OIL, "KILAVUZ", True)
        if a > 1.0: bottle(d, W // 2 + 150, 700, GRY, "?", False)
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # GÜVENLİK + USTA
        header(fr, a, 0, "DİKKAT", ["Sollamada yarı", "yolda bırakır"], None, ["Balata değişimi usta işi."])
        plates(d, W // 2, 720, ts, False)
        if a > 3.3: check(d, W // 2 + 250, 560, 40, True)
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BİR SONRAKİ YOKUŞTA", ["Devre dikkat et"], None, None)
        for i, s in enumerate(["Devir var, hız yok", "Yanık koku", "Kol boşluğu"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([140, y, W - 140, y + 70], 20, fill=CARD)
                d.text((180, y + 16), s, font=font(32), fill=WHT); check(d, W - 185, y + 35, 22, True)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
