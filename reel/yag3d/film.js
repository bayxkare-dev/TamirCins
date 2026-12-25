// Shorts 49 (3-D, Poly Haven CC0 textures + HDRI + street lamp): motorun altında yağ lekesi, 3 yer. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { yagExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(6.88), w(13.2), w(19.44), w(29.04), 43.8];   // hook, 1, 2, 3, close
const CHAIN = w(25.5);
const CTA0 = w(37.12);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(1.1)), 'drip', 'blip', { pitch: 'C6' }],
  [b(w(2.2)), 'drip', 'blip', { pitch: 'A5' }],
  [b(w(3.7)), 'görmezden gelme', 'thud', { pitch: 90, to: 50 }],
  [b(w(5.7)), '3 yere bak', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(10.0)), 'gevşek', 'tick'],
  [b(w(11.4)), 'pul', 'tick'],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(16.4)), 'yağ izi', 'tick'],
  [b(w(17.9)), 'keçe', 'thud', { pitch: 110, to: 60 }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(22.9)), 'ıslak', 'tick'],
  [b(w(24.3)), 'conta', 'thud', { pitch: 110, to: 60 }],
  [b(CHAIN), 'to chain', 'whoosh', { len: 0.3 }],
  [b(w(27.6)), 'karıştırma', 'pop', { pitch: 'D6' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(30.4)), 'disc', 'thud', { pitch: 90, to: 50 }],
  [b(w(31.9)), 'card 1', 'tick'],
  [b(w(34.4)), 'card 2', 'tick'],
  [b(w(38.88)), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
function state(t) {
  if (t < SC[1]) {                                     // HOOK: drops fall, the puddle spreads
    const k = smooth(t / w(5.5));
    return { cam: mixv([1.7, 0.6, 2.5], [1.0, 0.42, 1.6], k), target: mixv([0.2, 0.35, 0], [0.1, 0.22, 0], k), fov: 34,
      puddle: E.outCubic(prog(t, 0, w(4.0))) * 0.9 + 0.1, drip: 1, src: 'plug', plugWet: 1 };
  }
  if (t < SC[2]) {                                     // 1: drain plug: loose, old washer
    const k = smooth((t - SC[1]) / 2.0);
    return { cam: mixv([0.75, 0.3, 1.0], [0.36, 0.2, 0.5], k), target: [0.04, 0.33, 0.02], fov: 32, puddle: 1, drip: 1, src: 'plug', plugWet: 1,
      plugLoose: prog(t, w(9.8), w(10.3)) * (1 - prog(t, w(12.3), w(12.8))), plugTurn: prog(t, w(12.3), w(12.9)),
      washer: prog(t, w(11.0), w(11.4)) };
  }
  if (t < SC[3]) {                                     // 2: fork seal: oil film on the tube
    const k = smooth((t - SC[2]) / 1.8);
    return { cam: mixv([1.7, 0.85, 1.4], [1.12, 0.66, 0.62], k), target: mixv([0.7, 0.6, 0.05], [0.67, 0.58, 0.07], k), fov: 30, puddle: 1,
      drip: prog(t, w(16.3), w(16.6)), src: 'fork', forkOil: prog(t, w(16.2), w(16.8)), seal: prog(t, w(17.4), w(17.8)) };
  }
  if (t < SC[4]) {                                     // 3: gasket line, wet patch; then the chain side: lube is not a leak
    if (t < CHAIN) {
      const k = smooth((t - SC[3]) / 1.8);
      return { cam: mixv([1.3, 1.0, 2.1], [1.05, 0.85, 1.75], k), target: mixv([0.12, 0.58, 0.05], [0.1, 0.56, 0.06], k), fov: 32, puddle: 1,
        gasket: prog(t, w(21.5), w(21.9)), wet: prog(t, w(22.8), w(23.4)), drip: prog(t, w(22.9), w(23.2)), src: 'gasket' };
    }
    const k = smooth((t - CHAIN) / 2.5);
    return { cam: mixv([-0.75, 1.25, -1.35], [-0.6, 1.05, -1.1], k), target: [-0.42, 0.36, -0.1], fov: 34, puddle: 1, lube: prog(t, w(26.9), w(27.3)) };
  }
  const a = t - SC[4];                                  // close: oil on the tyre / disc = do not ride; then slow orbit
  const k = smooth((a - 6.2) / 1.8), ang = 0.95 + Math.max(0, a - 6.2) * 0.035;
  const cam = mixv([3.0, 1.5, 5.8], [Math.sin(ang) * 4.4, 1.7, Math.cos(ang) * 4.4], k);
  return { cam, target: mixv([0, 0.5, 0], [0, 0.75, 0], k), fov: 34, puddle: 1, tyre: prog(t, w(29.4), w(29.9)), disc: prog(t, w(30.4), w(30.8)) };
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
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(yagExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 49').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 49', W / 2, 74); ctx.restore();
      tag(ctx, 'ALTTA YAĞ LEKESİ', 190, t, 0.0);
      title(ctx, ['Bir yerden', 'kaçak var'], 300, 100, t, 0.1);
      pill(ctx, 'GÖRMEZDEN GELME', 1400, C.red, C.wht, 46, prog(t, w(3.7), w(4.1)));
      pill(ctx, '3 YERE BAK', 1560, C.yel, C.navy, 54, prog(t, w(5.7), w(6.1)));
    } else if (t < SC[2]) {                                              // 1 KARTER TAPASI
      tag(ctx, 'YER 1', 150, t, SC[1]);
      title(ctx, ['Karter tapası'], 270, 100, t, SC[1] + 0.05);
      pill(ctx, 'GEVŞEK TAPA', 1400, C.red, C.wht, 46, prog(t, w(10.0), w(10.4)));
      pill(ctx, 'ESKİ PUL', 1560, C.red, C.wht, 46, prog(t, w(11.4), w(11.8)));
      sub(ctx, 'Yağ boşaltma tapası damlatır.', t, w(8.9)); dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 ÖN AMORTİSÖR
      tag(ctx, 'YER 2', 150, t, SC[2]);
      title(ctx, ['Ön amortisör'], 270, 100, t, SC[2] + 0.05);
      pill(ctx, 'BORUDA YAĞ İZİ', 1400, C.red, C.wht, 46, prog(t, w(16.4), w(16.8)));
      pill(ctx, 'KEÇE KAÇIRIYOR OLABİLİR', 1560, C.yel, C.navy, 42, prog(t, w(17.9), w(18.3)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 MOTOR CONTALARI
      tag(ctx, 'YER 3', 150, t, SC[3]);
      title(ctx, ['Motor contaları'], 270, 96, t, SC[3] + 0.05);
      if (t < CHAIN) {
        pill(ctx, 'BİRLEŞİM YERİ ISLAK', 1400, C.red, C.wht, 44, prog(t, w(22.9), w(23.3)));
        pill(ctx, 'CONTA KAÇIRIYOR', 1560, C.red, C.wht, 46, prog(t, w(24.3), w(24.7)));
      } else {
        pill(ctx, 'ZİNCİR YAĞINI KARIŞTIRMA', 1560, C.yel, C.navy, 42, prog(t, w(27.6), w(28.0)));
        sub(ctx, 'Zincirli motorlarda zincir yağı da damlar.', t, w(26.0));
      }
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ (güvenlik)
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'FREN VE LASTİK GÜVENLİĞİ', 150, t, SC[4]);
      title(ctx, ['Lastiğe ya da', 'diske bulaştıysa', 'sürme'], 260, 80, t, SC[4] + 0.05);
      [['Ustaya göster', w(32.9)], ['Seviye: kılavuza göre', w(34.4)]].forEach(([s2, t0], i) => {
        const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
        const y = 560 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 150, y, W - 300, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 205, y + 55);
        check(ctx, W - 215, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, w(38.88), w(39.28)));
      cta(ctx, t - CTA0);
    }
  },
});
