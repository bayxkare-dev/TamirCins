#!/usr/bin/env python3
"""anim_vites.py - Shorts 31 (Vites zor geçiyorsa 3 sebep) animasyonu.

    python3 youtube/tools/anim_vites.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (vites göstergesi takılıyor), 1 debriyaj tam ayırmıyor (kol boşluğu),
2 motor yağı eskimiş, 3 vites pedalı / mafsal gevşek, kapanış (boşa kaçıyorsa ustaya; kaydet; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK, gear_display, drop
import anim_buji

def lever(d, px, py, ang, gap):
    """Debriyaj kolu: pivot (px,py), ang radyan; gap>0 ise kol ucunda boşluk oku."""
    L = 300
    ex, ey = px - math.cos(ang) * L, py + math.sin(ang) * L
    d.rounded_rectangle([px - 40, py - 40, px + 60, py + 40], 14, fill=STEEL)
    d.line([(px, py), (ex, ey)], fill=DARK, width=30)
    d.line([(px, py), (ex, ey)], fill=STEEL, width=18)
    d.ellipse([px - 16, py - 16, px + 16, py + 16], fill=WHT)
    d.rounded_rectangle([px - 330, py - 90, px + 60, py - 46], 22, fill=DARK)   # gidon / elcik
    if gap:
        x = ex + 30
        d.line([(x, ey - 70), (x, ey + 10)], fill=RED, width=6)
        d.polygon([(x - 14, ey - 60), (x, ey - 84), (x + 14, ey - 60)], fill=RED)
        d.polygon([(x - 14, ey), (x, ey + 24), (x + 14, ey)], fill=RED)
        d.text((x + 24, ey - 54), "BOŞLUK", font=font(30), fill=RED)

def pedal(d, px, py, ang, loose):
    """Vites pedalı: mafsal (px,py), sağa uzanan kol."""
    L = 320
    ex, ey = px + math.cos(ang) * L, py + math.sin(ang) * L
    d.line([(px, py), (ex, ey)], fill=STEEL, width=26)
    d.rounded_rectangle([ex - 20, ey - 40, ex + 20, ey + 10], 10, fill=DARK)
    d.ellipse([px - 40, py - 40, px + 40, py + 40], fill=DARK, outline=RED if loose else WHT, width=8)
    d.ellipse([px - 14, py - 14, px + 14, py + 14], fill=STEEL)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["DİKKAT"], 90, font(30), RED)
        text_block(fr, ts, 0.1, ["Vites zor geçiyorsa", "bu 3 sebebe bak"], 150, font(56), WHT)
        g = "N" if ts < 1.4 else "1"
        jit = int(8 * math.sin(ts * 40)) if ts > 1.4 else 0
        gear_display(d, W // 2 + jit, 640, g)
        if ts > 1.4: ctext(d, 790, "TAK!", font(44, "Black"), RED)
        if ts > 3.2: pill(d, W // 2, 900, "İKİNCİSİNİ HERKES ATLIYOR", RED, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 DEBRİYAJ
        header(fr, a, 0, "SEBEP 1", ["Debriyaj tam", "ayırmıyor"], "1",
               ["Kol boşluğu fazlaysa debriyaj", "tam açılmaz."])
        lever(d, W // 2 + 190, 640, .38 + .05 * math.sin(ts * 3), a > 2.6)
        if a > 5.7: pill(d, W // 2, 925, "AYARI KILAVUZDAKİ GİBİ", GRN, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 YAĞ
        header(fr, a, 0, "SEBEP 2", ["Motor yağı", "eskimiş"], "2",
               ["Çoğu motosiklette vites kutusu da", "motor yağıyla yağlanır."])
        drop(d, W // 2 - 140, 690, 90, (60, 45, 30))
        ctext(d, 820, "ESKİ", font(32), RED, x=W // 2 - 140)
        if a > 2.4:
            drop(d, W // 2 + 140, 690, 90, FUEL)
            ctext(d, 820, "TAZE", font(32), GRN, x=W // 2 + 140)
        if a > 8.3: pill(d, W // 2, 925, "DEĞİŞİM ARALIĞI KILAVUZDA", YEL, NAVY1, f=font(28))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 PEDAL
        header(fr, a, 0, "SEBEP 3", ["Vites pedalı ya da", "mafsalı gevşek"], "3",
               ["Pedal boşta oynuyorsa", "vites tam oturmaz."])
        wob = .12 * math.sin(ts * 9) if a > 3.2 else 0
        pedal(d, W // 2 - 140, 690, .15 + wob, a > 3.2)
        if a > 3.2: ctext(d, 790, "OYNUYOR", font(32), RED, x=W // 2 - 120)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "VİTES BOŞA KAÇIYORSA USTAYA", ["Trafikte tehlikeli"], None, None)
        for i, s in enumerate(["Debriyaj ayarı", "Motor yağı eski", "Pedal / mafsal gevşek"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, False)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()
