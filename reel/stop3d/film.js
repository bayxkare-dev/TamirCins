// Shorts 51 (3-D, Poly Haven CC0 textures + HDRI + street lamp): stop lambası yanmıyor, 3 kontrol. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { stopExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(7.6), w(14.0), w(25.36), w(31.48), 43.8];   // hook, 1, 2, 3, close
const TEST = w(19.0), SOCK = w(28.6);
const CTA0 = w(36.8);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(2.4)), 'no light', 'thud', { pitch: 90, to: 50 }],
  [b(w(4.1)), 'fark etmez', 'thud', { pitch: 110, to: 60 }],
  [b(w(6.1)), '3 şey', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(9.3)), 'bulb out', 'tick'],
  [b(w(10.0)), 'yanmış', 'thud', { pitch: 110, to: 60 }],
  [b(w(11.4)), 'kılavuz', 'pop', { pitch: 'D6' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(16.0)), 'switch', 'tick'],
  [b(w(16.3)), 'lever', 'tick'],
  [b(TEST), 'test', 'whoosh', { len: 0.3 }],
  [b(w(19.5)), 'front ok', 'pop', { pitch: 'D6' }],
  [b(w(21.7)), 'rear bad', 'thud', { pitch: 90, to: 50 }],
  [b(w(23.6)), 'müşir', 'tick'],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(26.7)), 'fuse out', 'tick'],
  [b(w(27.7)), 'fuse in', 'tick'],
  [b(SOCK), 'socket', 'whoosh', { len: 0.3 }],
  [b(w(30.7)), 'temizle', 'pop', { pitch: 'A5' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(32.5)), 'card 1', 'tick'],
  [b(w(34.2)), 'card 2', 'tick'],
  [b(w(38.56)), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
function state(t) {
  if (t < SC[1]) {                                     // HOOK: a rider closes in from behind; our brake light stays dark
    const k = smooth(t / w(7.0));
    return { cam: mixv([-3.6, 2.3, 4.2], [-3.0, 2.0, 3.7], k), target: mixv([-1.6, 0.8, 0], [-1.3, 0.8, 0], k), fov: 34,
      folX: lerp(-10, -2.75, E.outCubic(prog(t, 0.2, w(6.0)))), brake: 0, lever: prog(t, w(1.6), w(2.0)) };
  }
  if (t < SC[2]) {                                     // 1: the bulb slides out: broken filament
    const k = smooth((t - SC[1]) / 2.0);
    return { cam: mixv([-1.9, 1.35, 1.25], [-1.45, 1.2, 0.85], k), target: mixv([-0.75, 0.97, 0.05], [-0.82, 1.0, 0.1], k), fov: 32,
      bulbOut: E.outCubic(prog(t, w(9.2), w(9.9))), broken: prog(t, w(10.0), w(10.4)) };
  }
  if (t < SC[3]) {
    if (t < TEST) {                                    // 2a: the front brake switch at the lever
      const k = smooth((t - SC[2]) / 2.0);
      return { cam: mixv([1.25, 1.75, 1.6], [1.0, 1.6, 1.25], k), target: mixv([0.5, 1.15, 0.2], [0.52, 1.18, 0.24], k), fov: 32,
        fSw: prog(t, w(15.9), w(16.3)), lever: Math.max(prog(t, w(16.2), w(16.6)) * (1 - prog(t, w(17.2), w(17.6))), prog(t, w(17.9), w(18.2))) };
    }
    const k = smooth((t - TEST) / 3.0);                // 2b: test front, then rear: rear switch is the fault
    const lv = prog(t, w(19.3), w(19.6)) * (1 - prog(t, w(20.6), w(20.9)));
    const pd = prog(t, w(21.5), w(21.8)) * (1 - prog(t, w(23.0), w(23.3)));
    return { cam: mixv([-3.9, 1.7, 2.9], [-3.5, 1.55, 2.6], k), target: mixv([-0.35, 0.75, 0], [-0.25, 0.72, 0.05], k), fov: 34,
      lever: lv, pedal: pd, brake: lv, rSw: prog(t, w(23.5), w(23.9)), rBad: true, fSw: lv };
  }
  if (t < SC[4]) {
    if (t < SOCK) {                                    // 3a: fuse under the seat
      const k = smooth((t - SC[3]) / 2.0);
      return { cam: mixv([0.15, 1.95, 1.15], [-0.05, 1.75, 0.85], k), target: [-0.36, 1.0, 0], fov: 34,
        seatUp: smooth(prog(t, w(25.5), w(26.2))), fuseOut: E.outCubic(prog(t, w(26.6), w(27.2))), fuseNew: E.outCubic(prog(t, w(27.6), w(28.3))) };
    }
    const k = smooth((t - SOCK) / 2.5);                // 3b: oxidised lamp socket gets cleaned
    return { cam: mixv([-0.35, 1.45, 0.95], [-0.42, 1.3, 0.7], k), target: [-0.66, 0.95, 0], fov: 32,
      oxide: 1 - smooth(prog(t, w(30.6), w(31.3))), sock: prog(t, w(29.3), w(29.7)), plugOut: prog(t, w(29.4), w(29.9)) * (1 - prog(t, w(30.9), w(31.3))) };
  }
  const a = t - SC[4];                                  // close: brake light works now; slow orbit from the rear
  const k = smooth((a - 5.0) / 1.8), ang = -1.07 + Math.max(0, a - 5.0) * 0.035;
  const cam = mixv([-4.4, 1.7, 2.4], [Math.sin(ang) * 4.6, 1.75, Math.cos(ang) * 4.6], k);
  const pulse = (t > w(34.2)) ? (((t - w(34.2)) % 2.0) < 1.3 ? 1 : 0.15) : 0;
  return { cam, target: mixv([-0.3, 0.75, 0], [0, 0.8, 0], k), fov: 34, brake: pulse, lever: pulse > 0.5 ? 1 : 0 };
}
// ------------------------------------------------------------------ 2-D layer helpers
function grad(ctx, y0, y1, a0, a1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(7,11,22,${a0})`); g.addColorStop(1, `rgba(7,11,22,${a1})`);
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
}
function ctext(ctx, s, y, f, col, x = W / 2, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = f; ctx.fillStyle = col; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.fillText(s, x, y); ctx.restore();
}
function pill(ctx, s, y, bg, fg, size = 50, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.font = font(size, 900, D);
  const tw = ctx.measureText(s).width + 90, hh = size * 1.9;
  const sc = 0.7 + 0.3 * E.outBack(p, 2.2);
  ctx.translate(W / 2, y + hh / 2); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 2);
  rrect(ctx, -tw / 2, -hh / 2, tw, hh, hh / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 4);
  ctx.restore();
}
// title lines rise in one by one (direction + weight, not a plain fade)
function title(ctx, lines, y0, size, t, t0, col = C.wht, lh = 1.12) {
  lines.forEach((s, i) => {
    const p = E.outQuint(prog(t, t0 + i * 0.12, t0 + i * 0.12 + 0.5));
    if (p <= 0) return;
    ctx.save(); ctx.translate(0, (1 - p) * 60);
    ctext(ctx, s, y0 + i * size * lh, font(size, 900, D), col, W / 2, p); ctx.restore();
  });
}
function tag(ctx, s, y, t, t0) {
  const p = E.outQuint(prog(t, t0, t0 + 0.4)); if (p <= 0) return;
  ctext(ctx, s, y, font(44, 900, D), C.yel, W / 2 - (1 - p) * 80, p);
}
function dots(ctx, n) {
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(W / 2 + (i - 1) * 42, 1830, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < n ? C.yel : 'rgba(150,160,182,0.6)'; ctx.fill();
  }
}
function sub(ctx, s, t, t0) {
  const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
  ctext(ctx, s, 1760, font(42, 700, UI), '#D6DCEA', W / 2, p);
}
function check(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = C.grn; ctx.fill();
  ctx.strokeStyle = C.wht; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.35); ctx.lineTo(x + r * 0.5, y - r * 0.35); ctx.stroke();
}
function mute(ctx, x, y, s, p) {               // speaker with a red slash
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.beginPath(); ctx.arc(0, 0, s * 1.15, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12,20,42,0.82)'; ctx.fill();
  ctx.fillStyle = C.wht; ctx.beginPath();
  ctx.moveTo(-s * 0.55, -s * 0.22); ctx.lineTo(-s * 0.22, -s * 0.22); ctx.lineTo(s * 0.18, -s * 0.58); ctx.lineTo(s * 0.18, s * 0.58);
  ctx.lineTo(-s * 0.22, s * 0.22); ctx.lineTo(-s * 0.55, s * 0.22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.red; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.7); ctx.lineTo(s * 0.7, s * 0.7); ctx.stroke();
  ctx.restore();
}
function tap(ctx, x, y, a) {                        // finger-press ring
  if (a < 0 || a > 0.6) return;
  ctx.beginPath(); ctx.arc(x, y, 30 + a * 160, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,255,255,${1 - a / 0.6})`; ctx.lineWidth = 8; ctx.stroke();
}
function bellIcon(ctx, x, y, s, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.35); ctx.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.62);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.55, s * 0.35); ctx.closePath(); ctx.fill();
  ctx.fillRect(-s * 0.7, s * 0.3, s * 1.4, s * 0.14);
  ctx.beginPath(); ctx.arc(0, s * 0.55, s * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// end card: mascot + BEĞEN / ABONE OL / bell (same beats as the channel's Shorts: like, sub, bell)
function cta(ctx, a) {
  if (a <= 0) return;
  const k = E.outQuint(prog(a, 0, 0.45));
  grad(ctx, 1180, H, 0, 0.92 * k);
  const liked = a > 1.2, subbed = a > 2.1, rung = a > 3.0;
  const x0 = 430, x1 = 880, ly = 1330, sy = 1495, hh = 130;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 90);
  rrect(ctx, x0, ly, x1 - x0, hh, hh / 2); ctx.fillStyle = liked ? '#DCEBFF' : C.wht; ctx.fill();
  ctx.font = font(54, 900, D); ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(x0 + 85, ly + hh / 2); ctx.fillStyle = liked ? '#2870E6' : C.navy;
  rrect(ctx, -30, -6, 22, 44, 6); ctx.fill(); rrect(ctx, -4, -14, 40, 52, 12); ctx.fill();
  ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(14, -44); ctx.quadraticCurveTo(26, -46, 24, -28); ctx.lineTo(20, -12); ctx.fill(); ctx.restore();
  ctx.fillStyle = C.navy; ctx.fillText('BEĞEN', (x0 + x1) / 2 + 40, ly + hh / 2 + 3);
  rrect(ctx, x0, sy, x1 - x0, hh, hh / 2); ctx.fillStyle = subbed ? '#5A5A64' : '#CC0000'; ctx.fill();
  ctx.font = font(subbed ? 40 : 54, 900, D); ctx.fillStyle = C.wht;
  ctx.fillText(subbed ? 'ABONE OLUNDU' : 'ABONE OL', (x0 + x1) / 2, sy + hh / 2 + 3);
  const bx = 975, by = sy + hh / 2;
  ctx.beginPath(); ctx.arc(bx, by, 62, 0, Math.PI * 2); ctx.fillStyle = rung ? '#CC0000' : '#3C425A'; ctx.fill();
  bellIcon(ctx, bx, by + 4, 52, rung ? 0.45 * Math.sin(a * 22) * Math.max(0, 1 - (a - 3.0) / 1.2) : 0, C.wht);
  // finger taps: like (1.2), subscribe (2.1), bell (3.0)
  if (a > 0.6 && a < 3.7) {
    let tx = (x0 + x1) / 2 + 160, ty = ly + 92, press = a - 1.2;
    if (a >= 1.6) { ty = sy + 92; press = a - 2.1; }
    if (a >= 2.6) { tx = bx; ty = by + 40; press = a - 3.0; }
    if (press > 0) { ctx.beginPath(); ctx.arc(tx, ty, 40 + press * 130, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - press * 2)})`; ctx.lineWidth = 8; ctx.stroke(); }
    ctx.fillStyle = '#FFDCBE';
    ctx.beginPath(); ctx.arc(tx, ty + 58, 33, 0, Math.PI * 2); ctx.fill(); rrect(ctx, tx - 33, ty + 58, 66, 140, 28); ctx.fill();
  }
  ctx.restore();
  const km = E.outBack(prog(a, 0.1, 0.55), 1.4);
  if (km > 0 && MASKOT) {
    const cx = lerp(-200, 225, km), cy = 1562 + 9 * Math.sin(a * 5);
    ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fillStyle = C.yel; ctx.fill();
    ctx.drawImage(MASKOT, cx - 178, cy - 178, 356, 356);
  }
}

function cross(ctx, x, y, r, p) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = C.red; ctx.fill();
  ctx.strokeStyle = C.wht; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); ctx.restore();
}

// ------------------------------------------------------------------ the film
M.film({
  fonts: [font(100, 900, D), font(40, 700, UI)],
  images: { maskot: 'assets/maskot.png' },
  hits: HITS,
  samples: 1,
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(stopExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 51').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 51', W / 2, 74); ctx.restore();
      tag(ctx, 'STOP LAMBASI YANMIYOR', 190, t, 0.0);
      title(ctx, ['Durduğunu', 'fark etmezler'], 300, 100, t, 0.1);
      pill(ctx, 'FRENE BASTIN, IŞIK YOK', 1400, C.red, C.wht, 44, prog(t, w(2.4), w(2.8)));
      pill(ctx, '3 ŞEYE BAK', 1560, C.yel, C.navy, 54, prog(t, w(6.1), w(6.5)));
    } else if (t < SC[2]) {                                              // 1 AMPUL
      tag(ctx, 'KONTROL 1', 150, t, SC[1]);
      title(ctx, ['Ampul'], 270, 100, t, SC[1] + 0.05);
      pill(ctx, 'AMPUL YANMIŞ OLABİLİR', 1400, C.red, C.wht, 44, prog(t, w(10.0), w(10.4)));
      pill(ctx, 'DOĞRU TİP KILAVUZDA', 1560, C.grn, C.navy, 46, prog(t, w(11.4), w(11.8)));
      dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 FREN MÜŞİRİ
      tag(ctx, 'KONTROL 2', 150, t, SC[2]);
      title(ctx, ['Fren müşiri'], 270, 100, t, SC[2] + 0.05);
      if (t < TEST) {
        pill(ctx, 'LAMBAYI YAKAN ANAHTAR', 1560, C.yel, C.navy, 44, prog(t, w(16.0), w(16.4)));
      } else {
        [['Ön fren', w(19.5), true], ['Arka fren', w(21.7), false]].forEach(([s2, t0, ok], i) => {
          const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
          const y = 470 + i * 135;
          ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
          rrect(ctx, 200, y, W - 400, 105, 30); ctx.fillStyle = C.card; ctx.fill();
          ctx.font = font(50, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 255, y + 55);
          if (ok) check(ctx, W - 265, y + 52, 32); else cross(ctx, W - 265, y + 52, 32, 1);
          ctx.restore();
        });
        pill(ctx, 'SORUN O MÜŞİRDE', 1560, C.red, C.wht, 46, prog(t, w(23.6), w(24.0)));
      }
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 SİGORTA VE SOKET
      tag(ctx, 'KONTROL 3', 150, t, SC[3]);
      title(ctx, ['Sigorta ve soket'], 270, 96, t, SC[3] + 0.05);
      if (t < SOCK) pill(ctx, 'SİGORTAYA BAK', 1560, C.yel, C.navy, 50, prog(t, w(26.6), w(27.0)));
      else {
        pill(ctx, 'OKSİT VARSA', 1400, C.red, C.wht, 46, prog(t, w(29.9), w(30.3)));
        pill(ctx, 'TEMİZLE', 1560, C.grn, C.navy, 54, prog(t, w(30.7), w(31.1)));
      }
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ (elektrik güvenliği)
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'ELEKTRİK GÜVENLİĞİ', 150, t, SC[4]);
      title(ctx, ['Söküp takarken', 'kontak kapalı'], 260, 88, t, SC[4] + 0.05);
      [['Kontak kapalı', w(32.48)], ['Stop yanmadan yola çıkma', w(34.2)]].forEach(([s2, t0], i) => {
        const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
        const y = 500 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 130, y, W - 260, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(46, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 180, y + 55);
        check(ctx, W - 195, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, w(38.56), w(38.96)));
      cta(ctx, t - CTA0);
    }
  },
});
