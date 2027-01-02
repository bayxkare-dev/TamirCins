// Shorts 50 (3-D, Poly Haven CC0 textures + HDRI + street lamp): yolcu ya da yük taşırken 3 ayar. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { yolcuExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(9.04), w(17.12), w(24.24), w(32.4), 45.9];   // hook, 1, 2, 3, close
const CTA0 = w(39.04);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(1.6)), 'passenger', 'thud', { pitch: 90, to: 55 }],
  [b(w(2.3)), 'case', 'thud', { pitch: 110, to: 60 }],
  [b(w(3.4)), 'squat', 'whoosh', { len: 0.3 }],
  [b(w(5.9)), 'bozulur', 'thud', { pitch: 90, to: 50 }],
  [b(w(7.4)), '3 ayar', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(11.4)), 'ön yük', 'tick'],
  [b(w(13.6)), 'sertleştir', 'tick'],
  [b(w(14.0)), 'sertleştir 2', 'tick'],
  [b(w(14.6)), 'kılavuz', 'pop', { pitch: 'D6' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(18.4)), 'gauge on', 'tick'],
  [b(w(19.3)), 'yüklüyken', 'tick'],
  [b(w(22.7)), 'kılavuzdan', 'pop', { pitch: 'D6' }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(26.5)), 'çökünce', 'thud', { pitch: 90, to: 50 }],
  [b(w(29.4)), 'göz', 'thud', { pitch: 110, to: 60 }],
  [b(w(30.7)), 'düzelt', 'pop', { pitch: 'A5' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(33.4)), 'card 1', 'tick'],
  [b(w(35.4)), 'card 2', 'tick'],
  [b(w(40.88)), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
function state(t) {
  const load = E.outCubic(prog(t, w(1.5), w(2.1))), caseIn = E.outCubic(prog(t, w(2.2), w(2.8)));
  if (t < SC[1]) {                                     // HOOK: passenger + case go on, the rear squats
    const k = smooth(t / w(8.5));
    return { cam: mixv([3.4, 1.9, 4.6], [2.7, 1.55, 4.1], k), target: mixv([-0.1, 0.85, 0], [-0.25, 0.8, 0], k), fov: 34,
      load, caseIn, sag: smooth(prog(t, w(3.2), w(4.6))) };
  }
  if (t < SC[2]) {                                     // 1: rear shock preload
    const k = smooth((t - SC[1]) / 2.0);
    const turn = smooth(prog(t, w(13.5), w(14.6)));
    return { cam: mixv([0.7, 1.15, 2.7], [0.35, 1.0, 2.15], k), target: mixv([-0.45, 0.72, 0.05], [-0.52, 0.7, 0.08], k), fov: 32,
      load: 1, caseIn: 1, riders: 0, sag: 1 - 0.65 * turn, collar: prog(t, w(11.3), w(11.7)), turn };
  }
  if (t < SC[3]) {                                     // 2: tyre pressure at the rear valve
    const k = smooth((t - SC[2]) / 2.0);
    return { cam: mixv([0.4, 1.25, 2.6], [0.05, 1.1, 2.05], k), target: mixv([-0.6, 0.65, 0.05], [-0.7, 0.68, 0.06], k), fov: 32,
      load: 1, caseIn: 1, riders: 0, sag: 0.35, gauge: E.outCubic(prog(t, w(18.2), w(18.9))), valve: prog(t, w(17.8), w(18.2)) * (1 - prog(t, w(18.9), w(19.2))),
      tyreGlow: prog(t, w(19.2), w(19.6)) };
  }
  if (t < SC[4]) {                                     // 3: headlight beam tips up with the squat, dazzles the oncoming rider; then fixed
    const k = smooth((t - SC[3]) / 3.0);
    const up = smooth(prog(t, w(26.4), w(27.4))) * (1 - smooth(prog(t, w(30.6), w(31.8))));
    return { cam: mixv([-4.9, 2.4, 1.0], [-4.4, 2.2, 0.9], k), target: mixv([2.5, 0.9, 0.55], [2.8, 0.9, 0.6], k), fov: 36,
      load: 1, caseIn: 1, sag: 1, beam: prog(t, SC[3] + 0.2, SC[3] + 0.8), beamUp: up,
      oncX: lerp(10.5, 4.6, smooth((t - SC[3]) / 6.5)), glare: up * prog(t, w(28.5), w(29.0)) };
  }
  const a = t - SC[4];                                  // close: tyres cold, load within the limit; then slow orbit
  const k = smooth((a - 6.0) / 1.8), ang = 0.95 + Math.max(0, a - 6.0) * 0.035;
  const cam = mixv([3.2, 1.6, 5.9], [Math.sin(ang) * 4.7, 1.75, Math.cos(ang) * 4.7], k);
  return { cam, target: mixv([-0.1, 0.6, 0], [0, 0.8, 0], k), fov: 34, load: 1, caseIn: 1, sag: 0.35, beam: 0.6, beamUp: 0, tyreGlow: prog(t, w(33.3), w(33.8)) * (1 - prog(t, w(35.2), w(35.6))) };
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

function dial(ctx, cx, cy, r, v, p) {          // pressure gauge: no numbers, a green "KILAVUZ" band
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(p * 1.5); ctx.translate(cx, cy); ctx.scale(0.8 + 0.2 * E.outBack(p, 2), 0.8 + 0.2 * E.outBack(p, 2));
  ctx.beginPath(); ctx.arc(0, 0, r + 26, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12,20,42,0.88)'; ctx.fill();
  ctx.lineWidth = 30; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.8, Math.PI * 2.2); ctx.strokeStyle = '#3C425A'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.62, Math.PI * 1.86); ctx.strokeStyle = C.grn; ctx.stroke();
  ctx.font = font(30, 900, D); ctx.fillStyle = C.grn; ctx.textAlign = 'center'; ctx.fillText('KILAVUZ', r * 0.36, -r - 34);
  const ang = Math.PI * (0.8 + 1.4 * v);
  ctx.strokeStyle = C.wht; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * r * 0.85, Math.sin(ang) * r * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fillStyle = C.yel; ctx.fill();
  ctx.restore();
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
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(yolcuExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 50').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 50', W / 2, 74); ctx.restore();
      tag(ctx, 'YOLCU YA DA YÜK', 190, t, 0.0);
      title(ctx, ['Ayar yapmazsan', 'yol tutuşu bozulur'], 300, 86, t, 0.1);
      pill(ctx, 'ARKA ÇÖKER', 1400, C.red, C.wht, 46, prog(t, w(4.0), w(4.4)));
      pill(ctx, '3 AYARI YAP', 1560, C.yel, C.navy, 54, prog(t, w(7.4), w(7.8)));
    } else if (t < SC[2]) {                                              // 1 ARKA AMORTİSÖR
      tag(ctx, 'AYAR 1', 150, t, SC[1]);
      title(ctx, ['Arka amortisör'], 270, 96, t, SC[1] + 0.05);
      pill(ctx, 'ÖN YÜKÜ SERTLEŞTİR', 1400, C.yel, C.navy, 46, prog(t, w(11.4), w(11.8)));
      pill(ctx, 'KADEME KILAVUZDA', 1560, C.grn, C.navy, 46, prog(t, w(14.6), w(15.0)));
      sub(ctx, 'Ön yük ayarı olan amortisörlerde.', t, w(12.2)); dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 LASTİK BASINCI
      tag(ctx, 'AYAR 2', 150, t, SC[2]);
      title(ctx, ['Lastik basıncı'], 270, 96, t, SC[2] + 0.05);
      dial(ctx, W / 2, 610, 120, lerp(0.2, 0.68, smooth(prog(t, w(19.6), w(21.6)))), prog(t, w(18.6), w(19.1)));
      pill(ctx, 'YÜKLÜYKEN FARKLI OLABİLİR', 1400, C.red, C.wht, 42, prog(t, w(19.3), w(19.7)));
      pill(ctx, 'DOĞRU DEĞER KILAVUZDA', 1560, C.grn, C.navy, 44, prog(t, w(22.7), w(23.1)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 FAR AYARI
      tag(ctx, 'AYAR 3', 150, t, SC[3]);
      title(ctx, ['Far ayarı'], 270, 100, t, SC[3] + 0.05);
      if (t < w(30.6)) {
        pill(ctx, 'FAR YUKARI BAKAR', 1400, C.red, C.wht, 46, prog(t, w(27.2), w(27.6)));
        pill(ctx, 'KARŞIDAKİNİN GÖZÜNÜ ALIR', 1560, C.red, C.wht, 42, prog(t, w(29.4), w(29.8)));
      } else {
        pill(ctx, 'FAR YÜKSEKLİĞİNİ DÜZELT', 1560, C.grn, C.navy, 44, prog(t, w(30.7), w(31.1)));
      }
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ (lastik güvenliği)
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'LASTİK GÜVENLİĞİ', 150, t, SC[4]);
      title(ctx, ['Basıncı lastikler', 'soğukken ölç'], 260, 84, t, SC[4] + 0.05);
      [['Lastikler soğukken', w(33.4)], ['Taşıma sınırını aşma', w(35.4)]].forEach(([s2, t0], i) => {
        const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
        const y = 500 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 150, y, W - 300, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 205, y + 55);
        check(ctx, W - 215, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, w(40.88), w(41.28)));
      cta(ctx, t - CTA0);
    }
  },
});
