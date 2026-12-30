// Shorts 59 (gerçek görüntü): marş basıyor ama çalışmıyor, 3 kontrol. Kanal sahibi 30 Aralık: "Tamamı gerçek bir video yap".
// Arka plan: Mixkit ücretsiz stok video (Mixkit Free License), 4K'dan 9:16 kesilip ../mars-gercek-bg/fNNNNN.jpg karelerine çıkarıldı. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(6.56), w(10.0), w(13.84), w(18.32), 30.7];   // hook, 1, 2, 3, close
// background frames: load the frame for t before painting it (page.evaluate awaits the promise), keep a small cache
const BG = new Map();
function bgIndex(t) { return Math.max(1, Math.min(920, Math.floor(t * 30) + 1)); }
function loadBg(i) {
  if (BG.has(i)) return Promise.resolve();
  const im = new Image(); im.src = `/mars-gercek-bg/f${String(i).padStart(5, '0')}.jpg`;
  return im.decode().then(() => { BG.set(i, im); if (BG.size > 40) BG.delete(BG.keys().next().value); });
}
function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.25, W / 2, H * 0.55, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
const WIDE = w(2.8), CTA0 = w(23.84), FOLLOW = w(25.6);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(0.35), 'crank 1', 'thud', { pitch: 90, to: 50 }],
  [b(0.9), 'crank 2', 'thud', { pitch: 90, to: 50 }],
  [b(1.45), 'crank 3', 'thud', { pitch: 85, to: 45 }],
  [b(w(1.84)), 'akü', 'pop', { pitch: 'A5' }],
  [b(WIDE), 'wide', 'whoosh', { len: 0.35 }],
  [b(w(5.36)), '3 kontrol', 'pop', { pitch: 'D6' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(8.0)), 'kapalı', 'tick'],
  [b(w(9.2)), 'musluk açılır', 'pop', { pitch: 'A5' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(10.96)), 'ıslak', 'tick'],
  [b(w(12.48)), 'kıvılcım', 'pop', { pitch: 'D6' }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(14.44)), 'sehpa', 'tick'],
  [b(w(15.44)), 'debriyaj', 'tick'],
  [b(w(17.4)), 'sehpa kalkar', 'thud', { pitch: 120, to: 60 }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(18.64)), 'card 1', 'tick'],
  [b(w(20.76)), 'card 2', 'tick'],
  [b(w(22.9)), 'motor çalışır', 'thud', { pitch: 70, to: 40 }],
  [b(FOLLOW), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
function state(t) {
  if (t < WIDE) {                                       // HOOK a: cranking, front-left quarter against the sunset
    const k = smooth(t / WIDE);
    return { cam: mixv([-2.4, 0.85, 3.3], [-2.1, 0.8, 3.0], k), target: [-0.2, 0.7, 0], fov: 32, crank: 1, tap: 0, fuel: 0 };
  }
  if (t < SC[1]) {                                      // HOOK b: wide country road, trees, hills
    const k = smooth((t - WIDE) / (SC[1] - WIDE));
    return { cam: mixv([1.6, 1.4, 5.4], [0.9, 1.3, 4.9], k), target: [0, 0.9, 0], fov: 32, crank: 0.7, tap: 0, fuel: 0 };
  }
  if (t < SC[2]) {                                      // 1: fuel tap OFF -> ON, fuel drops flow
    const k = smooth((t - SC[1]) / 3.4), tp = E.inOutCubic(prog(t, w(9.2), w(9.6)));
    return { cam: mixv([-0.35, 1.05, 1.25], [-0.25, 1.0, 1.05], k), target: [-0.02, 0.76, 0.14], fov: 30, hi: 'tap', tap: tp, fuel: tp };
  }
  if (t < SC[3]) {                                      // 2: wet plug, weak spark
    const k = smooth((t - SC[2]) / 3.8);
    return { cam: mixv([-0.6, 1.08, 1.0], [-0.5, 1.03, 0.86], k), target: [-0.18, 0.82, 0.13], fov: 30, hi: 'plug',
      wet: prog(t, w(10.96), w(11.4)), spark: 0.6 * prog(t, w(12.48), w(12.7)) };
  }
  if (t < SC[4]) {                                      // 3: side stand down (switch glows) -> folds up
    const k = smooth((t - SC[3]) / 4.4);
    return { cam: mixv([1.0, 0.75, 2.1], [0.9, 0.7, 1.9], k), target: [0.05, 0.35, 0.15], fov: 34, hi: 'stand',
      stand: 1 - E.inOutCubic(prog(t, w(17.4), w(17.9))), clutch: prog(t, w(15.44), w(15.8)) };
  }
  const a = t - SC[4];                                   // close: engine runs (puffs), slow orbit
  const k = smooth(a / 2.2), ang = 0.38 + Math.max(0, a - 2.2) * 0.025;
  return { cam: mixv([1.8, 1.5, 4.9], [Math.sin(ang) * 5.0, 1.45, Math.cos(ang) * 5.0], k), target: [0, 0.75, 0], fov: 32,
    run: prog(t, w(22.9), w(23.4)) };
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
// callout ring around a 3-D point (projected with the set camera), with a short label
const PTS = { tap: [-0.02, 0.8, 0.14], plug: [-0.2, 0.86, 0.13], stand: [0.03, 0.47, 0.13] };
function mark(ctx, key, t, t0, label) {
  const p = E.outBack(prog(t, t0, t0 + 0.45), 1.8); if (p <= 0 || !SET) return;
  const v = new G.THREE.Vector3(...PTS[key]).project(SET.camera); const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
  ctx.save(); ctx.globalAlpha = clamp(p * 1.5);
  const r = Math.max(1, 95 * p + 6 * Math.sin(t * 5));
  ctx.lineWidth = 9; ctx.strokeStyle = C.yel; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (label) { ctx.font = font(40, 900, D); const tw = ctx.measureText(label).width + 50, ly = y + r + 30;
    rrect(ctx, x - tw / 2, ly, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill(); ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, ly + 34); }
  ctx.restore();
}
// ------------------------------------------------------------------ the film
await M.film({
  fonts: [font(100, 900, D), font(40, 700, UI)],
  images: { maskot: 'assets/maskot.png' },
  hits: HITS,
  samples: 1,
  async init(ctx, IMG) { MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    const bg = BG.get(bgIndex(t)); if (bg) ctx.drawImage(bg, 0, 0, W, H);
    vignette(ctx);
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 59').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 59', W / 2, 74); ctx.restore();
      tag(ctx, 'MARŞ', 190, t, 0.0);
      title(ctx, ['Marşa basıp', 'durma'], 300, 100, t, 0.1);
      if (t < WIDE) pill(ctx, 'AKÜ DE BİTER', 1400, C.red, C.wht, 48, prog(t, w(1.84), w(2.1)));
      else pill(ctx, 'DÖNÜYOR AMA ÇALIŞMIYOR', 1400, C.card, C.wht, 44, prog(t, WIDE, WIDE + 0.4));
      pill(ctx, 'ŞU 3 KONTROL', 1560, C.yel, C.navy, 50, prog(t, w(5.36), w(5.7)));
    } else if (t < SC[2]) {                                              // 1
      tag(ctx, 'KONTROL 1', 150, t, SC[1]);
      title(ctx, ['Yakıt musluğu'], 270, 92, t, SC[1] + 0.05);
      pill(ctx, 'KAPALI MI?', 1400, C.red, C.wht, 46, prog(t, w(8.0), w(8.3)));
      pill(ctx, 'DEPO BOŞ MU?', 1560, C.card, C.wht, 46, prog(t, w(8.88), w(9.2)));
      dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2
      tag(ctx, 'KONTROL 2', 150, t, SC[2]);
      title(ctx, ['Buji'], 270, 100, t, SC[2] + 0.05);
      pill(ctx, 'ISLAK YA DA KİRLİ', 1400, C.card, C.wht, 44, prog(t, w(10.96), w(11.3)));
      pill(ctx, 'KIVILCIM ZAYIF', 1560, C.red, C.wht, 46, prog(t, w(12.48), w(12.8)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3
      tag(ctx, 'KONTROL 3', 150, t, SC[3]);
      title(ctx, ['Emniyet şalteri'], 270, 92, t, SC[3] + 0.05);
      card(ctx, 'Yan sehpa açık', 1480, t, w(14.44), false, 150);
      card(ctx, 'Debriyaj şalteri', 1615, t, w(15.44), false, 150);
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'GÜVENLİK', 150, t, SC[4]);
      title(ctx, ['Kontak kapalı'], 260, 92, t, SC[4] + 0.05);
      card(ctx, 'Buji bakarken kontak kapalı', 420, t, w(18.64), true, 110);
      card(ctx, 'Benzin kokusu: kıvılcım yok', 555, t, w(20.76), false, 110);
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, FOLLOW, FOLLOW + 0.4));
      cta(ctx, t - CTA0);
    }
  },
});

const seek0 = window.seek;
window.seek = async (t) => { await loadBg(bgIndex(t + 0.5 / 30)); seek0(t); };
await loadBg(1); seek0(0);
