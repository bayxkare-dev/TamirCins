// Shorts 48 (3-D, Poly Haven CC0 textures + HDRI + street lamp): ayna ayarı ve kör nokta, 3 hata. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { aynaExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(6.24), w(13.36), w(21.36), w(31.12), 42.3];   // hook, 1, 2, 3, close
const CTA0 = w(35.44);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(1.2)), 'bike passes', 'whoosh', { len: 0.6 }],
  [b(w(3.3)), 'göremezsin', 'thud', { pitch: 90, to: 50 }],
  [b(w(4.6)), '3 hata', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(7.6)), 'yanlış', 'thud', { pitch: 110, to: 60 }],
  [b(w(12.4)), 'doğru', 'pop', { pitch: 'E6' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(15.0)), 'yanlış', 'thud', { pitch: 110, to: 60 }],
  [b(w(18.0)), 'mirror turns', 'tick'],
  [b(w(20.1)), 'doğru', 'pop', { pitch: 'E6' }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(22.2)), 'bike comes', 'whoosh', { len: 0.8 }],
  [b(w(25.4)), 'kör nokta', 'thud', { pitch: 90, to: 50 }],
  [b(w(28.5)), 'başını çevir', 'pop', { pitch: 'D6' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(31.8)), 'mirror droops', 'tick'],
  [b(w(34.4)), 'bolt tight', 'click'],
  [b(w(37.28)), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
const MIR = [0.44, 1.43, 0.38], POV = [-0.32, 1.78, 0.34];
function state(t) {
  if (t < SC[1]) {                                     // HOOK: a bike slides up into the blind spot
    const k = smooth(t / w(5.5));
    return { cam: mixv([-2.2, 4.2, 5.6], [-1.0, 6.2, 4.2], k), target: mixv([-1.2, 0.3, 0.6], [-0.7, 0, 0.8], k), fov: 40,
      ghostX: lerp(-7, -0.9, E.outCubic(prog(t, w(0.4), w(3.4)))), aim: 0.25, zones: prog(t, w(1.6), w(2.2)), blind: prog(t, w(2.6), w(3.2)) };
  }
  if (t < SC[2]) {                                     // 1: adjusting while riding = shaking mirror; then sit and set it
    const k = smooth((t - SC[1]) / 2.0), k2 = smooth((t - w(10.4)) / 1.6);
    let cam = mixv([1.6, 1.7, 1.6], [1.05, 1.58, 1.0], k), tg = MIR;
    cam = mixv(cam, [-0.35, 1.95, 1.45], k2); tg = mixv(tg, [0.42, 1.4, 0.36], k2);
    return { cam, target: tg, fov: lerp(30, 34, k2), wobble: prog(t, w(6.9), w(7.3)) * (1 - prog(t, w(9.6), w(10.2))),
      aim: lerp(0.2, 1, E.inOutCubic(prog(t, w(11.9), w(12.6)))) };
  }
  if (t < SC[3]) {                                     // 2: aimed at your own shoulder -> turn it out to the road
    const k = smooth((t - SC[2]) / 1.8);
    return { cam: mixv([-1.4, 3.6, 3.2], [-2.6, 3.9, 2.6], k), target: [-0.9, 0.1, 0.7], fov: 40,
      aim: lerp(0, 1, E.inOutCubic(prog(t, w(18.0), w(19.3)))), zones: prog(t, SC[2] + 0.2, SC[2] + 0.8), ghostX: -4.6 };
  }
  if (t < SC[4]) {                                     // 3: the blind spot: a bike sits where the mirror can't see; turn your head
    const k = smooth((t - SC[3]) / 1.6), k2 = smooth((t - w(28.6)) / 1.5);
    let cam = mixv([-2.6, 3.9, 2.6], [-0.9, 5.6, 2.6], k), tg = mixv([-0.9, 0.1, 0.7], [-0.8, 0, 0.9], k);
    cam = mixv(cam, [0.9, 2.2, -0.6], k2); tg = mixv(tg, [-0.9, 0.85, 1.5], k2);
    return { cam, target: tg, fov: lerp(40, 46, k2), aim: 1, zones: 1 - k2 * 0.6, blind: prog(t, w(24.4), w(25.0)) * (1 - k2 * 0.5),
      ghostX: lerp(-5, -0.8, E.outCubic(prog(t, w(22.0), w(24.6)))) };
  }
  const a = t - SC[4];                                  // close: loose mirror droops, bolt, then slow orbit
  const k = smooth((a - 4.0) / 1.6), ang = 0.95 + Math.max(0, a - 4.0) * 0.035;
  const cam = mixv([1.25, 1.65, 1.15], [Math.sin(ang) * 4.4, 1.7, Math.cos(ang) * 4.4], k);
  return { cam, target: mixv(MIR, [0, 0.75, 0], k), fov: lerp(30, 34, k), aim: 1,
    droop: E.inOutCubic(prog(t, w(31.8), w(32.8))) * (1 - E.inOutCubic(prog(t, w(34.2), w(34.8)))), bolt: prog(t, w(33.7), w(34.0)) * (1 - prog(t, w(35.0), w(35.4))) };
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

// what you see in the left mirror (2-D inset): road behind, your shoulder taking up `sh` of it
function mirrorView(ctx, cx, cy, sh, p, ghost = 0) {
  if (p <= 0) return;
  const rx = 250, ry = 165;
  ctx.save(); ctx.globalAlpha = clamp(p * 1.5); ctx.translate(cx, cy); ctx.scale(0.8 + 0.2 * E.outBack(p, 1.6), 0.8 + 0.2 * E.outBack(p, 1.6));
  ctx.beginPath(); ctx.ellipse(0, 0, rx + 22, ry + 22, 0, 0, Math.PI * 2); ctx.fillStyle = '#121318'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
  let g = ctx.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, '#26355e'); g.addColorStop(0.45, '#4b5f8f'); g.addColorStop(0.46, '#2b2d33'); g.addColorStop(1, '#1b1c20');
  ctx.fillStyle = g; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  const hz = -ry + ry * 2 * 0.455;
  ctx.strokeStyle = 'rgba(235,235,225,0.85)'; ctx.lineWidth = 6;           // lane lines converge to the horizon
  [[-0.05, -rx * 0.95], [0.35, rx * 0.2], [0.75, rx * 1.3]].forEach(([hx, bx]) => { ctx.setLineDash([26, 22]); ctx.beginPath(); ctx.moveTo(hx * rx * 0.5, hz); ctx.lineTo(bx, ry); ctx.stroke(); });
  ctx.setLineDash([]);
  if (ghost > 0) {                                                          // a bike behind, headlight on
    const gx = rx * 0.38, gy = hz + 38, s = 0.6 + ghost * 0.5;
    ctx.fillStyle = '#1f5fd0'; rrect(ctx, gx - 18 * s, gy - 10 * s, 36 * s, 34 * s, 8 * s); ctx.fill();
    ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.arc(gx, gy - 22 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c0'; ctx.shadowColor = '#fff3c0'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(gx, gy + 6 * s, 7 * s, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
  const sw = rx * 2 * sh;                                                    // your shoulder, from the left edge
  ctx.fillStyle = '#d2601e';
  ctx.beginPath(); ctx.moveTo(-rx, -ry * 0.35); ctx.quadraticCurveTo(-rx + sw * 1.05, -ry * 0.25, -rx + sw, ry); ctx.lineTo(-rx, ry); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffd9b0'; ctx.lineWidth = 6; ctx.stroke();
  if (sh > 0.3) { ctx.font = font(40, 900, D); ctx.fillStyle = C.wht; ctx.textAlign = 'center'; ctx.fillText('OMZUN', -rx + sw * 0.5, ry * 0.45); }
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(-rx, -ry * 0.3); ctx.quadraticCurveTo(-rx + sw * 0.8, -ry * 0.22, -rx + sw * 0.85, -ry * 0.05); ctx.lineTo(-rx, 0); ctx.fill();
  g = ctx.createLinearGradient(-rx, -ry, rx, ry); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, rx + 4, ry + 4, 0, 0, Math.PI * 2); ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
  ctext(ctx, 'AYNADA', cy - ry - 40, font(34, 900, D), C.gry, cx, clamp(p * 1.5));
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
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(aynaExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 48').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 48', W / 2, 74); ctx.restore();
      tag(ctx, 'AYNA YANLIŞSA', 190, t, 0.0);
      title(ctx, ['Yanındakini', 'göremezsin'], 300, 100, t, 0.1);
      pill(ctx, 'KÖR NOKTA', 1400, C.red, C.wht, 46, prog(t, w(3.2), w(3.6)));
      pill(ctx, '3 HATAYI YAPMA', 1560, C.yel, C.navy, 54, prog(t, w(4.5), w(4.9)));
    } else if (t < SC[2]) {                                              // 1 SÜRERKEN AYARLAMAK
      tag(ctx, 'HATA 1', 150, t, SC[1]);
      title(ctx, ['Sürerken', 'ayarlamak'], 270, 96, t, SC[1] + 0.05);
      if (t < w(11.6)) { pill(ctx, 'YOLDA AYAR YAPMA', 1560, C.red, C.wht, 46, prog(t, w(7.5), w(7.9))); cross(ctx, W / 2, 1400, 52, E.outBack(prog(t, w(7.6), w(7.95)), 2)); }
      else pill(ctx, 'OTURARAK AYARLA', 1560, C.grn, C.wht, 50, prog(t, w(12.3), w(12.7)));
      sub(ctx, t < w(10.6) ? 'Ayna titrer, sen yola bakamazsın.' : 'Sürüş pozisyonunda otur.', t, t < w(10.6) ? w(8.4) : w(10.7)); dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 KENDİ OMZUNU İZLEMEK
      tag(ctx, 'HATA 2', 150, t, SC[2]);
      title(ctx, ['Kendi omzunu', 'izlemek'], 270, 92, t, SC[2] + 0.05);
      const aim = E.inOutCubic(prog(t, w(18.0), w(19.3)));
      mirrorView(ctx, W / 2, 1180, lerp(0.58, 0.14, aim), prog(t, w(15.6), w(16.1)), aim);
      if (t < w(19.0)) pill(ctx, 'AYNADA SADECE OMUZ', 1560, C.red, C.wht, 44, prog(t, w(16.4), w(16.8)));
      else pill(ctx, 'OMUZ KÜÇÜK, YOL BÜYÜK', 1560, C.grn, C.wht, 44, prog(t, w(19.6), w(20.0)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 SADECE AYNAYA GÜVENMEK
      tag(ctx, 'HATA 3', 150, t, SC[3]);
      title(ctx, ['Sadece aynaya', 'güvenmek'], 270, 92, t, SC[3] + 0.05);
      if (t < w(28.5)) pill(ctx, 'KÖR NOKTA HEP VAR', 1560, C.red, C.wht, 46, prog(t, w(25.3), w(25.7)));
      else pill(ctx, 'BAŞINI ÇEVİR, BAK', 1560, C.yel, C.navy, 50, prog(t, w(28.6), w(29.0)));
      sub(ctx, t < w(27.2) ? 'Ayna bu motoru göstermez.' : 'Şerit değiştirmeden önce omzunun üstünden.', t, t < w(27.2) ? w(25.8) : w(27.3)); dots(ctx, 3);
    } else {                                                             // KAPANIŞ
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'SON KONTROL', 150, t, SC[4]);
      title(ctx, ['Gevşek ayna', 'kendi döner'], 270, 88, t, SC[4] + 0.05);
      [['Ayna vidası sıkı', w(34.0)], ['Omzunun üstünden bak', w(35.0)]].forEach(([s2, t0], i) => {
        const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
        const y = 500 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 150, y, W - 300, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 205, y + 55);
        check(ctx, W - 215, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 900, C.yel, C.navy, 56, prog(t, w(37.28), w(37.68)));
      cta(ctx, t - CTA0);
    }
  },
});
