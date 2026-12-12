#!/usr/bin/env python3
"""anim_tekleme.py - Shorts 13 (Motor tekliyor: servisten önce 3 kontrol) animasyonu.

    python3 youtube/tools/anim_tekleme.py ses.mp3 cikti.mp4 S0,...,S5,SON

Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tank)
from anim_mars import STEEL, DARK
from anim_buji import plug, TAN
import anim_buji

def rpm_line(d, y, t, bad):
    """Devir çizgisi: düzgün dalga, teklemede ani düşüşler."""
    pts = []
    for i in range(0, W - 120, 6):
        x = 60 + i; ph = (i / 40 + t * 6)
        v = math.sin(ph) * 18
        if bad and int((i + t * 240) / 90) % 4 == 0: v = 70
        pts.append((x, y + v))
    d.line(pts, fill=RED if bad else GRN, width=6)

def boot(d, cx, y0, loose):
    """Buji kapağı (siyah lastik) ve kablo; y0 = buji terminalinin üstü. Gevşekse kalkık, kıvılcım kaçar."""
    off = -35 if loose else 0
    d.rounded_rectangle([cx - 40, y0 - 30 + off, cx + 40, y0 + 80 + off], 20, fill=(35, 35, 40))
    d.line([(cx, y0 - 20 + off), (cx + 40, y0 - 60 + off), (cx + 230, y0 - 60 + off)], fill=(35, 35, 40), width=20)
    if loose:
        for i in range(6):
            a = i * 1.05
            d.line([(cx, y0 + 60), (cx + math.cos(a) * 60, y0 + 60 + math.sin(a) * 30)], fill=YEL, width=4)
        d.line([(cx + 140, y0 - 72 + off), (cx + 155, y0 - 58 + off), (cx + 145, y0 - 45 + off)], fill=RED, width=5)

def filt(d, cx, cy, dirt):
    d.rounded_rectangle([cx - 170, cy - 110, cx + 170, cy + 110], 18, fill=DARK)
    c = tuple(int(240 - (240 - 70) * dirt) for _ in range(2)) + (int(225 - 185 * dirt),)
    for i in range(12):
        x = cx - 150 + i * 27
        d.polygon([(x, cy - 90), (x + 13, cy + 90), (x + 27, cy - 90)], fill=c, outline=(120, 120, 120))

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["MOTOR TEKLİYOR MU?"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Servise gitmeden", "3 şeye bak"], 150, font(58), WHT)
        rpm_line(d, 560, ts, True)
        ctext(d, 650, "DEVİR", font(28), GRY)
        if ts > 1.2:
            for i, s in enumerate(["BUJİ", "FİLTRE", "YAKIT"]):
                if ts > 1.2 + i * 0.4: pill(d, 150 + i * 210, 760, s, CARD, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 BUJİ
        header(fr, a, 0, "KONTROL 1", ["Buji ve kapağı"], "1", ["Gevşek kapak, çatlak kablo:", "kıvılcım kaçar."])
        plug(d, W // 2, 800, TAN, s=0.6)
        boot(d, W // 2, 800 - 150, a > 1.5)
        if a > 2.5: pill(d, W // 2, 960, "BUJİNİN RENGİNE DE BAK", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 HAVA FİLTRESİ
        header(fr, a, 0, "KONTROL 2", ["Hava filtresi"], "2", ["Kirliyse kılavuza göre", "temizle ya da değiştir."])
        dirt = min(1.0, a / 3.0) if a < 5 else max(0.0, 1 - (a - 5) / 1.2)
        filt(d, W // 2, 740, dirt)
        if dirt > 0.6: pill(d, W // 2, 900, "TIKALI = MOTOR BOĞULUR", RED, f=font(32))
        elif a > 5: check(d, W // 2, 935, 34, True)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 YAKIT
        header(fr, a, 0, "KONTROL 3", ["Yakıt"], "3", ["Uzun bekleyen benzin bayatlar,", "su karışabilir. Taze benzinle dene."])
        tank(d, W // 2, 730, 0.5, False, a)
        if a > 1.5:
            for i in range(4):
                x = W // 2 - 60 + i * 40; y = 790 + (i % 2) * 18
                d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=BLUE)
            pill(d, W // 2, 900, "SU / BAYAT BENZİN", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # USTA
        header(fr, a, 0, "HÂLÂ TEKLİYORSA", ["Yakıt ve elektrik", "işi ustaya"], None, None)
        rpm_line(d, 620, ts, False)
        check(d, W // 2, 760, 40, True)
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BİR DAHAKİ TEKLEMEDE", ["Bu üçüne bak"], None, None)
        for i, s in enumerate(["Buji ve kapağı", "Hava filtresi", "Yakıt"]):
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
