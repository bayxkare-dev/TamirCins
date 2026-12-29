// Shorts 58 (3-D): zincir gerginliği, 3 işaret. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { zincirExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(10.48), w(15.52), w(19.08), w(23.28), 34.3];   // hook, 1, 2, 3, close
const WIDE = w(2.2), MODEL = w(4.16), CTA0 = w(27.36), FOLLOW = w(29.2);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(0.6), 'slap a', 'thud', { pitch: 140, to: 60 }],
  [b(1.3), 'slap b', 'thud', { pitch: 130, to: 55 }],
  [b(WIDE), 'wide', 'whoosh', { len: 0.35 }],
  [b(w(2.8)), 'kilitlenir', 'thud', { pitch: 110, to: 40 }],
  [b(MODEL), 'model', 'pop', { pitch: 'A5' }],
  [b(w(9.04)), '3 işaret', 'pop', { pitch: 'D6' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(12.16)), 'sarkma', 'tick'],
  [b(w(14.16)), 'kılavuz', 'pop', { pitch: 'D6' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(16.2)), 'gaz', 'tick'],
  [b(w(17.44)), 'şak', 'thud', { pitch: 150, to: 70 }],
  [b(w(17.9)), 'şak 2', 'thud', { pitch: 140, to: 60 }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(19.76)), 'sivri', 'tick'],
  [b(w(21.2)), 'kalkıyor', 'pop', { pitch: 'A5' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(23.5)), 'card 1', 'tick'],
  [b(w(25.24)), 'card 2', 'tick'],
  [b(FOLLOW), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
function state(t) {
  if (t < WIDE) {                                       // HOOK a: sagging chain slaps, close from the left
    const k = smooth(t / WIDE);
    return { cam: mixv([0.2, 0.6, 1.45], [0.35, 0.56, 1.25], k), target: [0.38, 0.42, 0.13], fov: 34, sag: 1, slap: 1 };
  }
  if (t < MODEL) {                                      // HOOK b: wide rear-left quarter, rear wheel glows (locks)
    const k = smooth((t - WIDE) / (MODEL - WIDE));
    return { cam: mixv([1.2, 1.5, 4.8], [0.9, 1.4, 4.5], k), target: [0.1, 0.6, 0], fov: 28, sag: 1, slap: 0.5, hot: prog(t, w(2.8), w(3.2)) };
  }
  if (t < SC[1]) {                                      // HOOK c: slow orbit along the left side (model names)
    const k = smooth((t - MODEL) / (SC[1] - MODEL)), a = lerp(0.45, -0.2, k);
    return { cam: [Math.sin(a) * 4.7, 1.45, Math.cos(a) * 4.7], target: [0, 0.6, 0], fov: 29, sag: 0.6 };
  }
  if (t < SC[2]) {                                      // 1: lower run sags, ruler under it
    const k = smooth((t - SC[1]) / 4.5);
    return { cam: mixv([0.38, 0.5, 1.45], [0.38, 0.46, 1.25], k), target: [0.38, 0.4, 0.13], fov: 32,
      sag: lerp(0.15, 1, E.inOutCubic(prog(t, w(11.68), w(12.6)))), ruler: E.outBack(prog(t, w(13.36), w(13.8)), 1.6) };
  }
  if (t < SC[3]) {                                      // 2: throttle on/off, chain slaps
    const k = smooth((t - SC[2]) / 3.5);
    return { cam: mixv([1.0, 0.75, 1.6], [0.85, 0.7, 1.4], k), target: [0.4, 0.45, 0.13], fov: 32,
      sag: 0.9, slap: prog(t, w(17.3), w(17.5)) };
  }
  if (t < SC[4]) {                                      // 3: rear sprocket, teeth go pointy, chain lifts off
    const k = smooth((t - SC[3]) / 4.0);
    return { cam: mixv([1.05, 0.62, 1.0], [0.98, 0.6, 0.9], k), target: [0.72, 0.43, 0.12], fov: 30,
      sag: 0.6, worn: E.inOutCubic(prog(t, w(19.76), w(20.6))), lift: prog(t, w(21.2), w(21.8)) };
  }
  const a = t - SC[4];                                   // close: chain back in spec, slow orbit on the left side
  const k = smooth(a / 2.2), ang = 0.3 + Math.max(0, a - 2.2) * 0.03;
  return { cam: mixv([2.0, 1.9, 4.4], [Math.sin(ang) * 4.8, 2.0, Math.cos(ang) * 4.8], k), target: [0.1, 0.55, 0], fov: 30, sag: 0.15 };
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

function dial(ctx, cx, cy, r, v, lbl, p) {      // no numbers: a needle and a label
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(p * 1.5); ctx.translate(cx, cy); ctx.scale(0.8 + 0.2 * E.outBack(p, 2), 0.8 + 0.2 * E.outBack(p, 2));
  ctx.beginPath(); ctx.arc(0, 0, r + 26, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12,20,42,0.88)'; ctx.fill();
  ctx.lineWidth = 26; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.8, Math.PI * 2.2); ctx.strokeStyle = '#3C425A'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.85, Math.PI * 2.2); ctx.strokeStyle = C.red; ctx.stroke();
  ctx.font = font(34, 900, D); ctx.fillStyle = C.wht; ctx.textAlign = 'center'; ctx.fillText(lbl, 0, r + 4);
  const ang = Math.PI * (0.8 + 1.4 * v);
  ctx.strokeStyle = C.wht; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * r * 0.85, Math.sin(ang) * r * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fillStyle = C.yel; ctx.fill();
  ctx.restore();
}
function card(ctx, s2, y, t, t0, ok, x0 = 200) {
  const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
  rrect(ctx, x0, y, W - 2 * x0, 105, 30); ctx.fillStyle = C.card; ctx.fill();
  ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, x0 + 55, y + 55);
  if (ok) check(ctx, W - x0 - 65, y + 52, 32); else cross(ctx, W - x0 - 65, y + 52, 32, 1);
  ctx.restore();
}
// ------------------------------------------------------------------ the film
M.film({
  fonts: [font(100, 900, D), font(40, 700, UI)],
  images: { maskot: 'assets/maskot.png' },
  hits: HITS,
  samples: 1,
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(zincirExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 58').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 58', W / 2, 74); ctx.restore();
      tag(ctx, 'ZİNCİR', 190, t, 0.0);
      title(ctx, ['Gevşek zincir', 'yolda atar'], 300, 100, t, 0.1);
      if (t < MODEL) pill(ctx, 'ARKA TEKER KİLİTLENİR', 1400, C.red, C.wht, 46, prog(t, w(2.8), w(3.1)));
      else pill(ctx, 'CG 125, YBR GİBİ', 1400, C.card, C.wht, 46, prog(t, MODEL, MODEL + 0.4));
      pill(ctx, 'BU 3 İŞARETE BAK', 1560, C.yel, C.navy, 50, prog(t, w(9.04), w(9.4)));
    } else if (t < SC[2]) {                                              // 1
      tag(ctx, 'İŞARET 1', 150, t, SC[1]);
      title(ctx, ['Alttan sarkıyor'], 270, 92, t, SC[1] + 0.05);
      pill(ctx, 'FAZLA SARKMA', 1400, C.red, C.wht, 44, prog(t, w(12.16), w(12.5)));
      pill(ctx, 'BOŞLUK DEĞERİ KILAVUZDA', 1560, C.grn, C.navy, 42, prog(t, w(14.16), w(14.5)));
      dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2
      tag(ctx, 'İŞARET 2', 150, t, SC[2]);
      title(ctx, ['Şaklama sesi'], 270, 96, t, SC[2] + 0.05);
      pill(ctx, 'GAZ AÇ, KAPAT', 1400, C.card, C.wht, 44, prog(t, w(16.2), w(16.5)));
      pill(ctx, 'ŞAK ŞAK!', 1560, C.red, C.wht, 50, prog(t, w(17.44), w(17.7)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3
      tag(ctx, 'İŞARET 3', 150, t, SC[3]);
      title(ctx, ['Sivri dişliler'], 270, 92, t, SC[3] + 0.05);
      card(ctx, 'Dişler sivrilmiş', 1480, t, w(19.76), false, 150);
      card(ctx, 'Zincir dişliden kalkıyor', 1615, t, w(21.2), false, 110);
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'GÜVENLİK', 150, t, SC[4]);
      title(ctx, ['Önce motoru kapat'], 260, 88, t, SC[4] + 0.05);
      card(ctx, 'Ayar: motor kapalı', 420, t, w(23.5), true, 170);
      card(ctx, 'Emin değilsen usta', 555, t, w(25.24), true, 170);
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, FOLLOW, FOLLOW + 0.4));
      cta(ctx, t - CTA0);
    }
  },
});
