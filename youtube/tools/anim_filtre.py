#!/usr/bin/env python3
"""anim_filtre.py - Shorts 20 (Hava filtresi tıkalı mı? 3 işaret) animasyonu.

    python3 youtube/tools/anim_filtre.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook, 1 gaz geç geliyor, 2 yakıt artıyor, 3 siyah duman + kara buji, ışık testi,
kâğıt filtre yıkanmaz + kılavuz, kapanış (tozlu yol, kaydet, maskot).
Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, gauge, tank)
from anim_mars import STEEL, DARK, drop
from anim_tekleme import filt
from anim_duman import exhaust, puffs, SBLACK
from anim_buji import plug, SOOT
from anim_pcx import book
import anim_buji

LAMP = (255, 228, 120)

def lamp(d, cx, cy, t, on=True):
    """Fener: gövde + yanan ampul, aşağı doğru ışık."""
    d.rounded_rectangle([cx - 60, cy - 70, cx + 60, cy + 10], 16, fill=STEEL, outline=DARK, width=5)
    d.ellipse([cx - 45, cy - 10, cx + 45, cy + 60], fill=LAMP if on else (90, 90, 90))

def rays(d, cx, y0, y1, t, k):
    """Aşağı inen ışık hüzmeleri; k: geçen ışık oranı (0..1)."""
    if k <= 0: return
    for i in range(7):
        x = cx - 150 + i * 50 + math.sin(t * 3 + i) * 4
        al = int(200 * k)
        d.line([(x, y0), (x + (i - 3) * 14, y1)], fill=LAMP + (al,), width=10)

def throttle_bar(d, x, y, k):
    d.rounded_rectangle([x, y, x + 70, y + 300], 20, outline=WHT, width=5)
    h = 290 * k
    d.rounded_rectangle([x + 8, y + 296 - h, x + 62, y + 296], 14, fill=YEL)
    ctext(d, y + 315, "GAZ", font(28), GRY, x=x + 35)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["HAVA FİLTRESİ"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motorun gaz", "yemiyor mu?"], 150, font(62), WHT)
        dirt = min(0.9, 0.2 + ts * 0.25)
        filt(d, W // 2, 640, dirt)
        for i in range(8):                             # toz bulutu filtreye yapışıyor
            k2 = (ts * 0.8 + i / 8) % 1.0
            x = 90 + k2 * (W // 2 - 260)
            d.ellipse([x - 10, 560 + i * 20 - 10, x + 10, 560 + i * 20 + 10], fill=(150, 120, 80))
        if ts > 2.4: pill(d, W // 2, 860, "3 İŞARET", RED, f=font(36))
        fr.put(lay)
    elif k == 1:                                       # 1 GAZ GEÇ GELİYOR
        header(fr, a, 0, "İŞARET 1", ["Gaz verince", "motor boğuluyor"], "1", ["Hızlanma geç geliyor."])
        thr = min(1.0, max(0.0, (a - 0.6) * 2))
        throttle_bar(d, 130, 560, thr)
        lag = min(1.0, max(0.0, (a - 1.6) / 4.5))
        gauge(d, 470, 720, 150, 0.15 + 0.55 * lag)
        ctext(d, 885, "DEVİR", font(28), GRY, x=470)
        if a > 3.0: pill(d, W // 2, 950, "GEÇ TEPKİ", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 YAKIT ARTIYOR
        header(fr, a, 0, "İŞARET 2", ["Yakıt tüketimi", "artıyor"], "2", ["Depo eskisinden önce bitiyor."])
        lvl = max(0.08, 0.95 - a * 0.16)
        tank(d, W // 2, 720, lvl, False, ts)
        for i in range(3):
            k2 = (ts * 1.4 + i / 3) % 1.0
            drop(d, W // 2 + 170, 620 + k2 * 220, 14, (240, 160, 40))
        if a > 3.0: pill(d, W // 2, 910, "DEPO ERKEN BİTER", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 SİYAH DUMAN + KARA BUJİ
        header(fr, a, 0, "İŞARET 3", ["Siyah duman,", "kararmış buji"], "3", ["Motor fazla yakıtla çalışıyor."])
        exhaust(d, 260, 900)
        puffs(d, 560, 880, ts, SBLACK, 0.7, 8)
        plug(d, 190, 650, SOOT, s=0.55)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # IŞIK TESTİ
        header(fr, a, 0, "KONTROL", ["Filtreyi çıkar,", "ışığa tut"], None, ["Işık geçmiyorsa sırası gelmiş."])
        lamp(d, W // 2, 380, ts)
        rays(d, W // 2, 440, 530, ts, 1.0)
        filt(d, W // 2, 650, 0.85)
        if a > 1.8:
            check(d, W // 2, 850, 36, False)
            pill(d, W // 2, 910, "IŞIK GEÇMİYOR = DEĞİŞTİR", RED, f=font(28))
        fr.put(lay, ramp(a, .3))
    elif k == 5:                                       # KÂĞIT FİLTRE YIKANMAZ
        header(fr, a, 0, "DİKKAT", ["Kâğıt filtre", "yıkanmaz"], None, ["Değiştirilir. Aralık kılavuzda."])
        filt(d, 260, 520, 0.5)
        for i in range(4):
            k2 = (ts * 1.5 + i / 4) % 1.0
            drop(d, 160 + i * 65, 380 + k2 * 60, 12, BLUE)
        if a > 1.0: check(d, 470, 520, 36, False)
        if a > 2.2:
            book(d, W // 2, 800)
            ctext(d, 900, "KULLANIM KILAVUZU", font(26), YEL)
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "TOZLU YOLDA SIK BAK", ["3 işaret"], None, None)
        for i, s in enumerate(["Gaz geç geliyor", "Yakıt tüketimi artıyor", "Siyah duman, kara buji"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
