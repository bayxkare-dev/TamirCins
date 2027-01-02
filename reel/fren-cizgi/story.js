// TamirCins Bölüm 60 — "Fren hidroliği: 3 işaret" (cizgi-short, ~33 sn)
// Kanal sahibi 2026-12-30: "kerem motoru kullanarak tamiraneye gelsin tamirci hataları göstersin"
export const meta = { fps: 30, tail: 0.8 };

// çekimler (kare = kelime başı × 30, work/words.json ElevenLabs zaman damgaları)
const SHOTS = [[0, "hook"], [72, "ride"], [151, "gel"], [187, "usta"], [250, "bir"], [374, "iki"], [504, "uc"], [629, "dikkat"], [823, "cta"]];
const END = 1010;
const shotAt = (f) => { let i = 0; while (i < SHOTS.length - 1 && f >= SHOTS[i + 1][0]) i++; return { i, name: SHOTS[i][1], f0: SHOTS[i][0], f1: (SHOTS[i + 1] || [END])[0], t: f - SHOTS[i][0] }; };
const C0 = 823, C1 = 876, C2 = 880, C3 = 906, C4 = 946;   // CTA: sonraki / takip / bildirimleri / beğenmeyi
let WARN_TXT = "FREN ZAYIFSA SÜRME";
const WX = 200;           // atölye x
let R = {}, MASKOT = null;

// ---------- motosiklet (yan görünüş, ön +x) ----------
function bike(E, pos, s = 1.18) {
  const g = E.group(null, pos); g.scale.setScalar(s); const B = { g };
  const blk = E.mat("#24232b"), chrome = E.mat("#c9ced6"), red = E.mat("#d0342c"), dark = E.mat("#2b2633"), grey = E.mat("#5b6470");
  const wheel = (x) => {
    const w = E.group(g, [x, 0.32, 0]);
    E.cyl(0.32, 0.32, 0.13, blk, [0, 0, 0], { parent: w, center: true, rot: [Math.PI / 2, 0, 0], seg: 28 });
    E.cyl(0.21, 0.21, 0.14, chrome, [0, 0, 0], { parent: w, center: true, rot: [Math.PI / 2, 0, 0], seg: 24 });
    E.cyl(0.06, 0.06, 0.16, grey, [0, 0, 0], { parent: w, center: true, rot: [Math.PI / 2, 0, 0], seg: 12 });
    for (let i = 0; i < 5; i++) E.box(0.36, 0.03, 0.02, grey, [0, 0, 0.075], { parent: w, center: true, rot: [0, 0, (i / 5) * Math.PI] });
    return w;
  };
  B.wF = wheel(0.74); B.wB = wheel(-0.72);
  E.box(0.46, 0.34, 0.26, grey, [0.04, 0.36, 0], { parent: g });                    // motor bloğu
  for (let i = 0; i < 4; i++) E.box(0.5, 0.025, 0.3, E.mat("#7a8490"), [0.06, 0.62 + i * 0.045, 0], { parent: g }); // soğutma kanatçıkları
  E.box(1.15, 0.07, 0.07, dark, [0.02, 0.8, 0], { parent: g, center: true, rot: [0, 0, -0.12] }); // şase
  E.box(0.78, 0.05, 0.05, dark, [-0.36, 0.34, 0.09], { parent: g, center: true, rot: [0, 0, -0.06] }); // salıncak
  R.tank = E.sphere(0.28, red, [0.22, 0.92, 0], { parent: g, scale: [1.35, 0.62, 0.78] }); // depo
  E.box(0.6, 0.03, 0.24, E.mat("#f4efe4"), [0.22, 0.92, 0], { parent: g, center: true }); // şerit
  R.cap = E.group(g, [0.24, 1.08, 0]);
  E.cyl(0.075, 0.075, 0.04, chrome, [0, 0, 0], { parent: R.cap, seg: 20 }); E.cyl(0.02, 0.02, 0.02, blk, [0.03, 0.04, 0.03], { parent: R.cap, seg: 8 }); // kapak + havalık deliği
  E.box(0.62, 0.1, 0.28, dark, [-0.36, 0.86, 0], { parent: g });                    // sele
  E.box(0.42, 0.05, 0.2, red, [-0.78, 0.84, 0], { parent: g, center: true, rot: [0, 0, 0.18] }); // arka çamurluk
  E.sphere(0.05, E.mat("#ff4a3a", { emissive: "#ff2a1a", glow: 0.8 }), [-0.98, 0.88, 0], { parent: g });
  for (const z of [-0.08, 0.08]) E.cyl(0.028, 0.028, 0.66, chrome, [0.66, 0.62, z], { parent: g, center: true, rot: [0, 0, 0.24] }); // ön maşa
  E.box(0.38, 0.04, 0.17, red, [0.74, 0.68, 0], { parent: g, center: true, rot: [0, 0, -0.15] }); // ön çamurluk
  E.cyl(0.024, 0.024, 0.74, blk, [0.55, 1.05, 0], { parent: g, center: true, rot: [Math.PI / 2, 0, 0] }); // gidon
  R.head = E.sphere(0.1, E.mat("#ffe7a0", { emissive: "#ffcf5a", glow: 0.7 }), [0.76, 0.92, 0], { parent: g });
  E.cyl(0.05, 0.06, 0.78, chrome, [-0.38, 0.3, 0.18], { parent: g, center: true, rot: [0, 0, Math.PI / 2 - 0.08] }); // egzoz
  R.plugOn = E.group(g, [0.06, 0.88, 0.14]); E.cyl(0.02, 0.02, 0.08, E.mat("#f4efe4"), [0, 0, 0], { parent: R.plugOn, seg: 10 });
  // sağ gidon: elcik, fren kolu (pivotlu), fren hidroliği haznesi + hazne camı
  E.cyl(0.032, 0.032, 0.11, blk, [0.55, 1.05, 0.31], { parent: g, center: true, rot: [Math.PI / 2, 0, 0], seg: 14 });
  B.lever = E.group(g, [0.62, 1.05, 0.22]);
  E.box(0.025, 0.02, 0.17, E.mat("#b8bec8"), [0, 0, 0.085], { parent: B.lever, center: true });
  E.box(0.03, 0.03, 0.03, E.mat("#8a919c"), [0, 0, 0], { parent: B.lever, center: true });
  B.res = E.group(g, [0.57, 1.13, 0.19]);
  E.box(0.1, 0.065, 0.075, E.mat("#2b2f3a"), [0, 0, 0], { parent: B.res, center: true });
  E.box(0.11, 0.012, 0.085, E.mat("#9aa3ad"), [0, 0.038, 0], { parent: B.res, center: true });
  E.cyl(0.026, 0.026, 0.006, E.mat("#e8edf2"), [0, -0.004, 0.039], { parent: B.res, center: true, rot: [Math.PI / 2, 0, 0], seg: 20 });
  B.fluid = E.mat("#d9a43a", { uniq: Math.random() });
  E.cyl(0.02, 0.02, 0.008, B.fluid, [0, -0.004, 0.041], { parent: B.res, center: true, rot: [Math.PI / 2, 0, 0], seg: 20 });
  E.cyl(0.012, 0.012, 0.09, E.mat("#20242f"), [0.035, 1.08, 0.2], { parent: g, center: true, rot: [0, 0, 0.3] }); // hortum
  return B;
}

// ---------- trafik lambası ----------
function trafficLight(E, x, z) {
  const g = E.group(null, [x, 0, z]);
  E.cyl(0.07, 0.09, 3.1, E.mat("#2b2f3a"), [0, 0, 0], { parent: g, seg: 10 });
  E.box(0.42, 1.05, 0.34, E.mat("#23262f"), [0, 2.95, 0], { parent: g });
  const L = {};
  [["red", "#ff3b30", 3.78], ["yel", "#ffcc00", 3.47], ["grn", "#2fdc6a", 3.16]].forEach(([k, c, y]) => {
    L[k + "0"] = E.sphere(0.12, E.mat("#3a3a44"), [0, y, 0.15], { parent: g });
    L[k + "1"] = E.sphere(0.125, E.flat(c), [0, y, 0.155], { parent: g }); L[k + "1"].userData.noink = true;
  });
  L.g = g; return L;
}

// ---------- 2D katmanlar ----------
const F = (px, w = 900) => `${w} ${px}px CizgiFont, Nunito, sans-serif`;
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function badge(n, title, p) {           // büyük numara + başlık, üstte
  return (g) => {
    if (p <= 0) return; const k = Math.min(1, p), sc = 0.7 + 0.3 * Math.min(1, p * 1.4);
    g.save(); g.globalAlpha = k; g.translate(540, 250); g.scale(sc, sc);
    const tw = Math.max(420, 60 + title.length * 40);
    rr(g, -tw / 2 + 60, -62, tw, 124, 62); g.fillStyle = "rgba(20,24,40,.9)"; g.fill();
    g.beginPath(); g.arc(-tw / 2 + 40, 0, 92, 0, Math.PI * 2); g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#20242f"; g.stroke();
    g.fillStyle = "#20242f"; g.font = F(120, 1000); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), -tw / 2 + 40, 8);
    g.fillStyle = "#fff"; g.font = F(56); g.textAlign = "left"; g.fillText(title, -tw / 2 + 150, 4);
    g.restore();
  };
}
function hookTag(p) {
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p); g.translate(540 - (1 - Math.min(1, p)) * 120, 200);
    rr(g, -230, -58, 460, 116, 26); g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#20242f"; g.stroke();
    g.fillStyle = "#20242f"; g.font = F(68, 1000); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BÖLÜM 60", 0, 5); g.restore(); };
}
function thermo(x, y, v, p) {            // sıcaklık göstergesi (sayısız)
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p); g.translate(x, y);
    rr(g, -34, -170, 68, 260, 34); g.fillStyle = "#f4efe4"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#20242f"; g.stroke();
    g.beginPath(); g.arc(0, 110, 54, 0, Math.PI * 2); g.fillStyle = "#ff4a3a"; g.fill(); g.stroke();
    const hh = 40 + 200 * v; rr(g, -16, 100 - hh, 32, hh, 16); g.fillStyle = "#ff4a3a"; g.fill(); g.restore(); };
}
function dial(x, y, v, p, lbl) {         // devir göstergesi (sayısız, ibre)
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p * 1.5); g.translate(x, y);
    const r = 130; g.beginPath(); g.arc(0, 0, r + 34, 0, Math.PI * 2); g.fillStyle = "rgba(20,24,40,.92)"; g.fill();
    g.lineWidth = 26; g.beginPath(); g.arc(0, 0, r, Math.PI * 0.8, Math.PI * 2.2); g.strokeStyle = "#3c425a"; g.stroke();
    g.beginPath(); g.arc(0, 0, r, Math.PI * 0.8, Math.PI * 1.0); g.strokeStyle = "#ff4a3a"; g.stroke();
    const a = Math.PI * (0.8 + 1.4 * v); g.strokeStyle = "#fff"; g.lineWidth = 12; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); g.stroke();
    g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fillStyle = "#ffcf2e"; g.fill();
    g.fillStyle = "#fff"; g.font = F(38); g.textAlign = "center"; g.fillText(lbl, 0, r + 6); g.restore(); };
}
function warn(p) {                       // uyarı üçgeni + yazı
  return (g) => { if (p <= 0) return; const k = Math.min(1, p); g.save(); g.globalAlpha = k; g.translate(540, 300); const s = 0.6 + 0.4 * k; g.scale(s, s);
    g.beginPath(); g.moveTo(0, -150); g.lineTo(150, 110); g.lineTo(-150, 110); g.closePath(); g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = 16; g.lineJoin = "round"; g.strokeStyle = "#20242f"; g.stroke();
    g.fillStyle = "#20242f"; g.font = F(170, 1000); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", 0, 22);
    rr(g, -400, 150, 800, 110, 30); g.fillStyle = "rgba(20,24,40,.92)"; g.fill();
    g.fillStyle = "#fff"; g.font = F(52); g.fillText(WARN_TXT, 0, 207); g.restore(); };
}
function bell(g, x, y, s, rot, col) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col;
  g.beginPath(); g.moveTo(-s * 0.55, s * 0.35); g.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.62); g.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.55, s * 0.35); g.closePath(); g.fill();
  g.fillRect(-s * 0.7, s * 0.3, s * 1.4, s * 0.14); g.beginPath(); g.arc(0, s * 0.55, s * 0.15, 0, Math.PI * 2); g.fill(); g.restore();
}
// kapanış: maskot + TAKİP ET pill + ABONE OL / zil / BEĞEN — sözlerle aynı anda (takip et 1006, bildirimleri aç 1036, beğenmeyi 1075)
function cta(f) {
  return (g) => {
    const a = (f - C0) / 30; if (a <= 0) return; const k = Math.min(1, a / 0.45), e = 1 - Math.pow(1 - k, 4);
    const gr = g.createLinearGradient(0, 1150, 0, 1920); gr.addColorStop(0, "rgba(14,18,34,0)"); gr.addColorStop(1, `rgba(14,18,34,${0.9 * e})`); g.fillStyle = gr; g.fillRect(0, 1150, 1080, 770);
    const subbed = f >= C2 + 4, rung = f >= C3, liked = f >= C4;
    const x0 = 430, x1 = 880, ly = 1330, sy = 1495, hh = 130;
    g.save(); g.globalAlpha = e; g.translate(0, (1 - e) * 90); g.textAlign = "center"; g.textBaseline = "middle";
    // TAKİP ET pill (takip et sözüyle)
    if (f >= C1) { const pk = Math.min(1, (f - C1) / 8); g.save(); g.translate(655, 1205); g.scale(0.6 + 0.4 * pk, 0.6 + 0.4 * pk);
      rr(g, -200, -52, 400, 104, 52); g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#20242f"; g.stroke();
      g.fillStyle = "#20242f"; g.font = F(56, 1000); g.fillText("TAKİP ET", 0, 4); g.restore(); }
    rr(g, x0, ly, x1 - x0, hh, hh / 2); g.fillStyle = liked ? "#dcebff" : "#ffffff"; g.fill();
    g.fillStyle = liked ? "#2870e6" : "#14182a"; g.save(); g.translate(x0 + 85, ly + hh / 2);
    rr(g, -30, -6, 22, 44, 6); g.fill(); rr(g, -4, -14, 40, 52, 12); g.fill(); g.beginPath(); g.moveTo(4, -12); g.lineTo(14, -44); g.quadraticCurveTo(26, -46, 24, -28); g.lineTo(20, -12); g.fill(); g.restore();
    g.fillStyle = "#14182a"; g.font = F(54, 1000); g.fillText("BEĞEN", (x0 + x1) / 2 + 40, ly + hh / 2 + 3);
    rr(g, x0, sy, x1 - x0, hh, hh / 2); g.fillStyle = subbed ? "#5a5a64" : "#cc0000"; g.fill();
    g.font = F(subbed ? 40 : 54, 1000); g.fillStyle = "#fff"; g.fillText(subbed ? "ABONE OLUNDU" : "ABONE OL", (x0 + x1) / 2, sy + hh / 2 + 3);
    const bx = 975, by = sy + hh / 2; g.beginPath(); g.arc(bx, by, 62, 0, Math.PI * 2); g.fillStyle = rung ? "#cc0000" : "#3c425a"; g.fill();
    bell(g, bx, by + 4, 52, rung ? 0.45 * Math.sin((f - C3) * 0.75) * Math.max(0, 1 - (f - C3) / 36) : 0, "#fff");
    // parmak dokunuşları
    const taps = [[C2, (x0 + x1) / 2 + 120, sy + 92], [C3, bx, by + 40], [C4, (x0 + x1) / 2 + 160, ly + 92]];
    let tap = null; for (const t of taps) if (f >= t[0] - 14 && f < t[0] + 20) tap = t;
    if (tap) { const pr = (f - tap[0]) / 30; if (pr > 0) { g.beginPath(); g.arc(tap[1], tap[2], 40 + pr * 130, 0, Math.PI * 2); g.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - pr * 2)})`; g.lineWidth = 8; g.stroke(); }
      g.fillStyle = "#ffdcbe"; g.beginPath(); g.arc(tap[1], tap[2] + 58, 33, 0, Math.PI * 2); g.fill(); rr(g, tap[1] - 33, tap[2] + 58, 66, 140, 28); g.fill(); }
    g.restore();
    const km = Math.min(1, Math.max(0, (a - 0.1) / 0.45)), kb = 1 + 2.4 * Math.pow(km - 1, 3) + 1.4 * Math.pow(km - 1, 2);
    if (km > 0 && MASKOT) { const cx = -200 + 425 * kb, cy = 1562 + 9 * Math.sin(a * 5);
      g.beginPath(); g.arc(cx, cy, 190, 0, Math.PI * 2); g.fillStyle = "#ffcf2e"; g.fill(); g.drawImage(MASKOT, cx - 178, cy - 178, 356, 356); }
  };
}
const nameCard = (title, sub, p) => (g) => {
  if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p); const x = 70, y = 1430, pw = Math.max(430, 60 + title.length * 34);
  rr(g, x, y, pw, 112, 22); g.fillStyle = "rgba(20,14,24,.88)"; g.fill(); g.fillStyle = "#ffcf2e"; g.fillRect(x, y, 10, 112);
  g.font = F(46); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(title, x + 34, y + 40);
  g.font = F(30, 700); g.fillStyle = "#ffcf2e"; g.fillText(sub, x + 34, y + 82); g.restore();
};


function swatches(p) {   // yeni / eski hidrolik renk karşılaştırması (sayısız)
  return (g) => { if (p <= 0) return; const k = Math.min(1, p); g.save(); g.globalAlpha = k; g.translate(540, 1530 + (1 - k) * 60);
    for (const [x, col, txt] of [[-200, "#d9a43a", "YENİ"], [200, "#3a2410", "ESKİ"]]) {
      g.beginPath(); g.arc(x, 0, 95, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = "#20242f"; g.stroke();
      rr(g, x - 120, 115, 240, 80, 24); g.fillStyle = "rgba(20,24,40,.9)"; g.fill();
      g.fillStyle = txt === "ESKİ" ? "#ff6a5a" : "#7be08a"; g.font = F(52, 1000); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x, 157); }
    g.restore(); };
}
function distBar(p, f) {  // duruş mesafesi: normal (yeşil) / uzun (kırmızı)
  return (g) => { if (p <= 0) return; const k = Math.min(1, p); g.save(); g.globalAlpha = k; g.translate(140, 1480);
    const w1 = 330, w2 = 330 + 470 * Math.min(1, Math.max(0, (f - 560) / 35));
    g.font = F(40, 900); g.textBaseline = "middle"; g.textAlign = "left";
    rr(g, 0, 0, w1, 60, 30); g.fillStyle = "#4fc46a"; g.fill(); g.fillStyle = "#fff"; g.fillText("NORMAL", 24, 32);
    rr(g, 0, 100, w2, 60, 30); g.fillStyle = "#ff5a4f"; g.fill(); g.fillStyle = "#fff"; g.fillText("ESKİ HİDROLİK", 24, 132);
    g.restore(); };
}

export async function build(E) {
  const { S, T, THREE } = E;
  MASKOT = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "../assets/maskot.png"; });
  // ---- sokak (x = 0) ----
  E.ground(T.grass("#86b860"), 320, 0.2);
  S.street({ len: 160, width: 8, z: 0, col: "#9a9a9a" });
  for (let x = -40; x <= 40; x += 4) E.box(1.8, 0.012, 0.16, E.mat("#f4efe4"), [x, 0.01, 0]);
  E.box(0.5, 0.012, 7.6, E.mat("#f4efe4"), [2.4, 0.01, 0]);
  S.row(-60, 60, -10.5, { seed: 4 }); S.row(-60, 60, 10.5, { seed: 9, rot: Math.PI });
  for (const x of [-16, -8, 8, 16]) { S.tree(x, -6.3, { s: 0.9 }); S.lamp(x + 3, -5.9); }
  S.hills(); S.clouds();
  R.TL = trafficLight(E, 1.9, -4.4);
  R.bk = bike(E, [0, 0, 1.6]);
  R.mGood = E.box(0.25, 0.02, 3.2, E.flat("#4fc46a"), [1.8, 0.02, 1.6]); R.mBad = E.box(0.25, 0.02, 3.2, E.flat("#ff5a4f"), [5.2, 0.02, 1.6]);
  // ---- atölye (x = 200) ----
  S.room({ x: WX, w: 10, d: 8, h: 3.8, wall: T.wallpaper("#d9cfb8", "#cfc4aa", "stripe"), floor: T.tiles("#bfc3c8", "#9aa0a8", 8), floorRep: 0.25, window: true, door: true });
  E.label(T.sign("TAMİRCİNS ATÖLYE", { bg: "#20242f", fg: "#ffcf2e", size: 120 }), 3.2, 0.7, [WX + 1.2, 3.05, -3.95]);
  S.shelf(WX - 3.6, -3.7, { seed: 7 }); S.shelf(WX + 3.8, -3.7, { seed: 3 });
  S.table(WX + 2.6, -2.2, { w: 2.2, d: 1, col: "#6b4428" });
  S.crate(WX - 4.2, -1.2, 0.8); E.cyl(0.35, 0.35, 1.0, E.mat("#2f5f8a"), [WX - 3.3, 0, -1.6]);
  for (let i = 0; i < 5; i++) E.box(0.06, 0.4, 0.02, E.mat(["#c0392b", "#8a8f98", "#2f5f8a", "#8a8f98", "#e8c45a"][i]), [WX + 1.9 + i * 0.25, 1.9, -3.97]);
  R.bw = bike(E, [WX - 0.4, 0, -1.2]);
  // ---- karakterler ----
  E.actor("kerem", { shirt: "#3f6fb5", jacket: "#2b4a7a", pants: "#2f3a5a", shoes: "#20242f", hat: "helmet", hatCol: "#ffcf2e", seed: 5, skin: "#f6dcc0" });
  E.actor("keremH", { shirt: "#3f6fb5", jacket: "#2b4a7a", pants: "#2f3a5a", shoes: "#20242f", hair: "short", hairCol: "#2a1d16", seed: 5, skin: "#f6dcc0" });
  E.actor("usta", { shirt: "#5a6b7a", pants: "#2f3a4a", apron: "#2f5f8a", hat: "cap", hatCol: "#c0392b", moustache: "#3a2a20", build: "stout", seed: 9, skin: "#e9c3a0" });
}

export function frame(f, E) {
  const X = E.X, sh = shotAt(f), t = sh.t, A = [], FX = [], OV = [];
  const st = (seed, o = {}) => ({ blink: E.blink(f, seed), ...E.idle(f, seed), ...o });
  const sp = (a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  let cam, light = "day", dof = { focus: 4, amount: 0 }, flash = 0, focusPt = null, caption = true;
  const bk = R.bk, bw = R.bw;
  bk.g.position.set(0, 0, 1.6); bk.g.rotation.set(0, 0, 0); bw.g.position.set(WX - 0.4, 0, -1.2); bw.g.rotation.set(0, 0, 0);
  bk.lever.rotation.set(0, 0, 0); bw.lever.rotation.set(0, 0, 0); bw.fluid.color.set("#d9a43a");
  R.TL.g.visible = true; R.mGood.visible = R.mBad.visible = false;
  for (const k of ["red", "yel", "grn"]) { R.TL[k + "1"].visible = false; R.TL[k + "0"].visible = true; }
  const lightOn = (k) => { R.TL[k + "1"].visible = true; R.TL[k + "0"].visible = false; };
  const spin = (b, x) => { for (const w of [b.wF, b.wB]) w.rotation.z = -x / (0.32 * 1.18); };
  const rideKerem = (x, z, o = {}) => A.push({ id: "kerem", blob: false, pos: [x - 0.4, 0.64, z + 0.18], st: st(2, { legs: "sit", arms: [[60, 75], [60, 75]], look: 0.6, ...o }) });
  const ease = (a, b, f0, f1, e = X.smooth || ((u) => u * u * (3 - 2 * u))) => a + (b - a) * e(Math.max(0, Math.min(1, (f - f0) / (f1 - f0))));
  const decel = (u) => 1 - (1 - u) * (1 - u);

  switch (sh.name) {
    case "hook": {   // kırmızı ışık; Kerem frene asılıyor ama motor çizgiyi geçiyor
      lightOn("red");
      const x = f < 30 ? -7 + f * 0.2 : -1 + 4.4 * decel(Math.min(1, (f - 30) / 34));
      bk.g.position.x = x; spin(bk, x);
      if (f >= 30) bk.lever.rotation.y = -0.42 * sp(30, 36);
      const late = f >= 50;
      rideKerem(x, 1.6, { face: late ? "shock" : f >= 30 ? "nervous" : "happy", sweat: f >= 36 });
      if (f >= 30 && f < 64) FX.push({ kind: "lines", pos: [x - 1.4, 0.6, 1.9], size: 0.4, t: (f % 10) / 10 });
      if (late) FX.push({ kind: "exclaim", pos: [x + 0.2, 2.7, 1.8], size: 0.5 * X.back(sp(50, 58)) });
      cam = E.camAt(f, [{ f: 0, pos: [0, 1.8, 7.0], look: [0, 1.25, 1.4], fov: 46 }, { f: 71, pos: [0, 1.8, 6.6], look: [0, 1.35, 1.4], fov: 42 }]);
      cam.pos[0] += x + 0.6; cam.look[0] += x + 0.4;
      if (late) { const s = E.shake(f, 50, 0.05, 10); cam.pos = cam.pos.map((v, i) => v + s[i]); }
      dof = { focus: [x, 1.2, 1.7], amount: 2 }; focusPt = [x, 0, 1.6];
      OV.push(hookTag(1 - sp(60, 70)));
      break;
    }
    case "ride": {   // Kerem kola bakar, sonra atölyeye doğru sürer
      lightOn(f < 100 ? "red" : "grn");
      const x = f < 104 ? 3.4 : 3.4 + 0.22 * (f - 104) * Math.min(1, (f - 104) / 12);
      bk.g.position.x = x; spin(bk, x);
      if (f < 100) bk.lever.rotation.y = -0.42 * (0.5 + 0.5 * Math.sin(f * 0.5));
      rideKerem(x, 1.6, { face: f < 104 ? "nervous" : "determined", look: f < 100 ? 0.2 : 0.7, sweat: f < 104 });
      if (f >= 80 && f < 100) FX.push({ kind: "question", pos: [x + 0.4, 2.9, 1.9], size: 0.35 * X.back(sp(80, 88)) });
      cam = E.camAt(f, [{ f: 72, pos: [0.8, 1.8, 6.2], look: [0.2, 1.3, 1.6], fov: 42 }, { f: 104, pos: [0.6, 1.8, 6.8], look: [0.4, 1.3, 1.6], fov: 44 }, { f: 150, pos: [-0.6, 1.8, 7.0], look: [0.6, 1.3, 1.6], fov: 46 }]);
      cam.pos[0] += x - 0.4; cam.look[0] += x - 0.4;
      dof = { focus: [x, 1.2, 1.7], amount: 2 };
      OV.push(nameCard("Kerem", "fren kolu yumuşak", sp(78, 88) * (1 - sp(140, 150))));
      break;
    }
    case "gel": {    // atölyeye girer
      light = "interior";
      const x = ease(WX - 4.6, WX - 0.4, 151, 182, decel);
      bw.g.position.x = x; spin(bw, x);
      rideKerem(x, -1.2, { face: "nervous", look: 0.4 });
      A.push({ id: "usta", pos: [WX + 1.6, 0, -0.2], st: st(9, { face: "happy", arms: "hip", look: -0.6 }) });
      cam = E.camAt(f, [{ f: 151, pos: [WX - 1.0, 1.8, 5.6], look: [WX - 1.4, 1.2, -0.8], fov: 46 }, { f: 186, pos: [WX, 1.8, 5.8], look: [WX, 1.3, -0.6], fov: 46 }]);
      dof = { focus: [x, 1.2, -1], amount: 2 };
      break;
    }
    case "usta": {   // usta düşünür, fikir
      light = "interior";
      A.push({ id: "usta", pos: [WX + 1.3, 0, -0.2], st: st(9, { face: f < 222 ? "think" : "smug", arms: f < 222 ? "chin" : "count", look: -0.7 }) });
      A.push({ id: "keremH", pos: [WX - 1.0, 0, 0.7], st: st(4, { face: "nervous", arms: "shrug", look: 0.8 }) });
      if (f >= 222) FX.push({ kind: "idea", pos: [WX + 1.6, 3.0, -0.2], size: 0.6 * X.back(sp(222, 232)) });
      cam = E.camAt(f, [{ f: 187, pos: [WX + 0.1, 1.9, 6.6], look: [WX + 0.1, 1.4, -0.5], fov: 48 }, { f: 249, pos: [WX + 0.2, 1.8, 5.9], look: [WX + 0.2, 1.45, -0.5], fov: 46 }]);
      dof = { focus: [WX + 1, 1.4, -0.4], amount: 2 };
      OV.push(nameCard("Usta", "TamirCins atölyesi", sp(192, 202) * (1 - sp(240, 249))));
      break;
    }
    case "bir": {    // fren kolu: sıkınca neredeyse elciğe kadar gidiyor
      light = "interior";
      const sq = f < 290 ? 0.15 * sp(270, 290) : f < 330 ? 0.15 + 0.85 * sp(300, 322) : 1 - 0.9 * sp(340, 352) + 0.9 * sp(352, 366);
      bw.lever.rotation.y = -0.44 * sq;
      if (f >= 322 && f < 370) FX.push({ kind: "cross", pos: [WX + 0.62, 1.48, -0.7], size: 0.12 * X.back(sp(322, 330)) });
      cam = E.camAt(f, [{ f: 250, pos: [WX + 0.75, 1.85, -0.05], look: [WX + 0.3, 1.2, -0.86], fov: 36 }, { f: 373, pos: [WX + 0.68, 1.8, -0.15], look: [WX + 0.3, 1.2, -0.86], fov: 33 }], { creep: 0.03 });
      dof = { focus: [WX + 0.34, 1.22, -0.84], amount: 1.5 }; focusPt = [WX, 0, -1];
      OV.push(badge(1, "KOL YUMUŞAK", sp(252, 262)), dial(820, 760, 0.1 + 0.85 * sq, sp(268, 278) * (1 - sp(362, 372)), "KOL YOLU"));
      break;
    }
    case "iki": {    // hazne camı: hidrolik koyulaşmış, kararmış
      light = "interior";
      const dark = sp(415, 470);
      bw.fluid.color.set("#d9a43a").lerp(new E.THREE.Color("#3a2410"), dark);
      if (f >= 470) FX.push({ kind: "cross", pos: [WX + 0.36, 1.43, -0.86], size: 0.07 * X.back(sp(470, 478)) });
      cam = E.camAt(f, [{ f: 374, pos: [WX + 0.55, 1.47, -0.42], look: [WX + 0.285, 1.33, -0.9], fov: 26 }, { f: 503, pos: [WX + 0.48, 1.44, -0.5], look: [WX + 0.285, 1.33, -0.9], fov: 23 }], { creep: 0.02 });
      dof = { focus: [WX + 0.285, 1.33, -0.9], amount: 1.5 };
      OV.push(badge(2, "HİDROLİK KARARMIŞ", sp(376, 386)), swatches(sp(472, 482)));
      break;
    }
    case "uc": {     // duruş mesafesi uzuyor (yan görünüş)
      R.TL.g.visible = false;
      const x = f < 540 ? -6 + (f - 504) * 0.17 : -0.1 + 5.3 * decel(Math.min(1, (f - 540) / 50));
      bk.g.position.x = x; spin(bk, x);
      if (f >= 540) bk.lever.rotation.y = -0.42;
      R.mGood.visible = f >= 548; R.mBad.visible = f >= 590;
      rideKerem(x, 1.6, { face: f >= 590 ? "shock" : f >= 540 ? "nervous" : "happy", sweat: f >= 560 });
      if (f >= 590) FX.push({ kind: "exclaim", pos: [x + 0.2, 3.0, 1.8], size: 0.55 * X.back(sp(590, 598)) });
      const cx = Math.max(-2.5, Math.min(3.6, x - 0.6));
      cam = E.camAt(f, [{ f: 504, pos: [0, 2.1, 9.6], look: [0, 0.95, 1.6], fov: 46 }, { f: 628, pos: [0, 2.4, 10.6], look: [0, 0.95, 1.6], fov: 50 }]);
      cam.pos[0] += cx; cam.look[0] += cx + 0.3;
      dof = { focus: [x, 1.0, 1.6], amount: 1.5 };
      OV.push(badge(3, "FREN GEÇ TUTUYOR", sp(506, 516)), distBar(sp(548, 558), f));
      break;
    }
    case "dikkat": { // değişim aralığı kılavuzda + fren zayıfsa sürme
      light = ["interior", "golden", 0.35];
      const k1 = f < 720;
      A.push({ id: "usta", pos: [WX + 0.7, 0, 0.3], st: st(9, k1 ? { face: "talk", talk: E.talk(f, 629, 720), arms: "holdR", look: 0, prop: { kind: "sign", hand: "r", text: "KILAVUZ" } } : { face: "determined", talk: E.talk(f, 700, 822), arms: "point", look: -0.3 }) });
      A.push({ id: "keremH", pos: [WX - 0.9, 0, 0.7], st: st(4, { face: k1 ? "nervous" : "happy", arms: k1 ? "hang" : "present", look: 0.7 }) });
      cam = E.camAt(f, [{ f: 629, pos: [WX - 0.1, 1.7, 6.0], look: [WX - 0.1, 1.45, 0], fov: 46 }, { f: 822, pos: [WX - 0.1, 1.65, 5.2], look: [WX - 0.1, 1.5, 0], fov: 44 }]);
      dof = { focus: [WX + 0.2, 1.5, 0.3], amount: 2 };
      if (!k1) OV.push(warn(sp(716, 728)));
      break;
    }
    case "cta": {    // tamir edildi: Kerem güvenle yola çıkar, usta el sallar
      light = "interior"; caption = false;
      const x = ease(WX - 0.4, WX + 0.6, 823, 1000);
      bw.g.position.x = x; spin(bw, x);
      rideKerem(x, -1.2, { face: "happy", arms: f > 860 ? "cheer" : [[60, 75], [60, 75]], look: 0.6 });
      A.push({ id: "usta", pos: [WX + 1.5, 0, 0.6], st: st(9, { face: "grin", arms: "wave", look: -0.5 }) });
      if (f > 840) FX.push({ kind: "sparkle", pos: [x + 0.3, 1.6, -0.6], size: 0.5, t: (f % 20) / 20 });
      cam = E.camAt(f, [{ f: 823, pos: [WX + 0.5, 2.6, 6.8], look: [WX + 0.2, 0.9, -0.6], fov: 46 }, { f: END, pos: [WX + 0.6, 2.5, 6.2], look: [WX + 0.3, 0.95, -0.6], fov: 46 }]);
      dof = { focus: [WX, 1.4, -0.6], amount: 2 };
      OV.push(cta(f));
      break;
    }
  }
  // sokak ↔ atölye geçişlerinde 5 kare flaş
  for (const c of [151, 504, 629]) if (f >= c && f < c + 5) flash = 1 - (f - c) / 5;
  const out = { cam, light, dof, actors: A, fx: FX, flash, focusPt, overlay: OV.length ? (g, w, h) => { g.save(); g.scale(w / 1080, h / 1920); for (const o of OV) o(g); g.restore(); } : null };
  if (!caption) out.caption = false;
  return out;
}
