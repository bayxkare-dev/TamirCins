// TamirCins Bölüm 63 — "Hız göstergesi çalışmıyor: 3 sebep" (cizgi-short, ~34 sn)
// Çizgi film tarzı (Bölüm 57/60): Kerem motoruyla atölyeye gelir, usta 3 sebebi gösterir
export const meta = { fps: 30, tail: 0.8 };

// çekimler (kare = kelime başı × 30, work/words.json ElevenLabs zaman damgaları)
const SHOTS = [[0, "hook"], [168, "ride"], [310, "usta"], [365, "bir"], [475, "iki"], [583, "uc"], [708, "dikkat"], [854, "cta"]];
const END = 1038;
const shotAt = (f) => { let i = 0; while (i < SHOTS.length - 1 && f >= SHOTS[i + 1][0]) i++; return { i, name: SHOTS[i][1], f0: SHOTS[i][0], f1: (SHOTS[i + 1] || [END])[0], t: f - SHOTS[i][0] }; };
const C0 = 854, C1 = 910, C2 = 916, C3 = 938, C4 = 977;   // CTA: sonraki / takip / bildirimleri / beğenmeyi
let WARN_TXT = "KONTAK KAPALI OLSUN";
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
  B.choke = E.group(g, [0.56, 1.12, 0.2]);              // jikle kolu (pivotlu)
  E.box(0.06, 0.05, 0.05, E.mat("#2b2f3a"), [0, 0, 0], { parent: B.choke, center: true });
  B.chokeArm = E.group(B.choke, [0, 0.02, 0]);
  E.box(0.018, 0.11, 0.022, E.mat("#e8c45a"), [0, 0.055, 0], { parent: B.chokeArm, center: true });
  E.sphere(0.02, E.mat("#e8c45a"), [0, 0.115, 0], { parent: B.chokeArm });
  B.batt = E.box(0.2, 0.17, 0.14, E.mat("#2b2f3a"), [-0.2, 0.56, 0.12], { parent: g, center: true }); // akü (yan kapak altı)
  E.cyl(0.012, 0.012, 0.09, E.mat("#20242f"), [0.035, 1.08, 0.2], { parent: g, center: true, rot: [0, 0, 0.3] }); // hortum
  B.pod = E.group(g, [0.64, 1.14, 0]);                                                 // gösterge kadranı
  E.cyl(0.11, 0.11, 0.07, E.mat("#20242f"), [0, 0, 0], { parent: B.pod, center: true, rot: [0, 0, -1.1], seg: 24 });
  E.cyl(0.085, 0.085, 0.075, E.mat("#f4efe4"), [0.005, 0.003, 0], { parent: B.pod, center: true, rot: [0, 0, -1.1], seg: 24 });
  B.cabLo = E.group(g, [0.75, 0.34, 0.1]); E.cyl(0.028, 0.028, 0.4, E.mat("#1b1b22"), [0, 0.2, 0], { parent: B.cabLo, center: true, seg: 8 });   // gösterge teli (alt)
  B.cabHi = E.cyl(0.028, 0.028, 0.4, E.mat("#1b1b22"), [0.7, 0.93, 0.1], { parent: g, center: true, rot: [0, 0, 0.12], seg: 8 });                // gösterge teli (üst)
  B.gear = E.group(g, [0.74, 0.32, 0.13]); E.cyl(0.07, 0.07, 0.04, E.mat("#d9b45a"), [0, 0, 0], { parent: B.gear, center: true, rot: [Math.PI / 2, 0, 0], seg: 18 });
  B.teeth = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; B.teeth.push(E.box(0.035, 0.03, 0.04, E.mat("#d9b45a"), [Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0], { parent: B.gear, center: true, rot: [0, 0, a] })); }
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
    g.fillStyle = "#20242f"; g.font = F(68, 1000); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BÖLÜM 63", 0, 5); g.restore(); };
}
function thermo(x, y, v, p, col = "#ff4a3a") {            // sıcaklık göstergesi (sayısız)
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p); g.translate(x, y);
    rr(g, -34, -170, 68, 260, 34); g.fillStyle = "#f4efe4"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#20242f"; g.stroke();
    g.beginPath(); g.arc(0, 110, 54, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.stroke();
    const hh = 40 + 200 * v; rr(g, -16, 100 - hh, 32, hh, 16); g.fillStyle = col; g.fill(); g.restore(); };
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


function lcd(f, p) {   // dijital gösterge: ekran boş + sigorta simgesi (sayısız)
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p * 1.5); g.translate(540, 1020); g.scale(1.25, 1.25);
    rr(g, -300, -120, 600, 240, 40); g.fillStyle = "rgba(20,24,40,.94)"; g.fill();
    rr(g, -250, -80, 330, 160, 18); g.fillStyle = (f >> 3) % 4 === 0 ? "#3d5a48" : "#1c2a22"; g.fill();
    g.fillStyle = "#7dffa8"; g.font = F(110, 1000); g.textAlign = "center"; g.textBaseline = "middle"; if ((f >> 3) % 4 === 0) g.fillText("- -", -85, 8);
    g.save(); g.translate(185, 0); rr(g, -40, -70, 80, 140, 16); g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#20242f"; g.stroke();
    g.fillStyle = "#20242f"; g.fillRect(-14, -90, 28, 24); g.fillRect(-14, 66, 28, 24); g.beginPath(); g.moveTo(-18, -30); g.lineTo(18, 30); g.moveTo(18, -30); g.lineTo(-18, 30); g.lineWidth = 10; g.stroke(); g.restore();
    g.restore(); };
}
function snow(f, p) {    // soğuk sabah: kar taneleri (2D)
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = 0.85 * Math.min(1, p); g.fillStyle = "#ffffff";
    for (let i = 0; i < 46; i++) { const x = (i * 197 + Math.sin(i * 1.7 + f * 0.03) * 40) % 1080, y = ((i * 263 + f * (2.2 + (i % 5) * 0.5)) % 2000) - 40, r = 4 + (i % 4) * 2.5;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.restore(); };
}
function battMeter(x, y, v, p) {   // akü gücü: büyük pil simgesi (sayısız)
  return (g) => { if (p <= 0) return; g.save(); g.globalAlpha = Math.min(1, p * 1.5); g.translate(x, y);
    rr(g, -150, -80, 300, 160, 26); g.fillStyle = "rgba(20,24,40,.92)"; g.fill();
    rr(g, -110, -48, 200, 96, 14); g.lineWidth = 10; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.fillRect(92, -20, 16, 40);
    const w = 184 * Math.max(0.05, v); rr(g, -102, -40, w, 80, 8); g.fillStyle = v < 0.35 ? "#ff5a4f" : v < 0.6 ? "#ffcf2e" : "#4fc46a"; g.fill();
    g.fillStyle = "#fff"; g.font = F(36, 1000); g.textAlign = "center"; g.fillText("AKÜ", 0, 122); g.restore(); };
}

export async function build(E) {
  const { S, T, THREE } = E;
  MASKOT = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "../assets/maskot.png"; });
  // ---- sokak (x = 0): soğuk sabah, Kerem'in evinin önü ----
  E.ground(T.grass("#c9d8d2"), 320, 0.2);
  S.street({ len: 160, width: 8, z: 0, col: "#9a9a9a" });
  for (let x = -40; x <= 40; x += 4) E.box(1.8, 0.012, 0.16, E.mat("#f4efe4"), [x, 0.01, 0]);
  S.row(-60, 60, -10.5, { seed: 6 }); S.row(-60, 60, 10.5, { seed: 2, rot: Math.PI });
  for (const x of [-16, -8, 8, 16]) { S.tree(x, -6.3, { s: 0.9 }); S.lamp(x + 3, -5.9); }
  S.hills(); S.clouds();
  R.TL = trafficLight(E, 60, -4.4); R.TL.g.visible = false;
  R.bk = bike(E, [0, 0, 1.6]);
  // ---- atölye (x = 200) ----
  S.room({ x: WX, w: 10, d: 8, h: 3.8, wall: T.wallpaper("#d9cfb8", "#cfc4aa", "stripe"), floor: T.tiles("#bfc3c8", "#9aa0a8", 8), floorRep: 0.25, window: true, door: true });
  E.label(T.sign("TAMİRCİNS ATÖLYE", { bg: "#20242f", fg: "#ffcf2e", size: 120 }), 3.2, 0.7, [WX + 1.2, 3.05, -3.95]);
  S.shelf(WX - 3.6, -3.7, { seed: 7 }); S.shelf(WX + 3.8, -3.7, { seed: 3 });
  S.table(WX + 2.6, -2.2, { w: 2.2, d: 1, col: "#6b4428" });
  S.crate(WX - 4.2, -1.2, 0.8); E.cyl(0.35, 0.35, 1.0, E.mat("#2f5f8a"), [WX - 3.3, 0, -1.6]);
  for (let i = 0; i < 5; i++) E.box(0.06, 0.4, 0.02, E.mat(["#c0392b", "#8a8f98", "#2f5f8a", "#8a8f98", "#e8c45a"][i]), [WX + 1.9 + i * 0.25, 1.9, -3.97]);
  // tezgâhta: akü (büyük) + buji
  R.batt = E.group(null, [WX + 1.95, 0.95, -2.05]);
  E.box(0.42, 0.34, 0.26, E.mat("#2b2f3a"), [0, 0.17, 0], { parent: R.batt });
  E.box(0.43, 0.04, 0.27, E.mat("#3a4050"), [0, 0.36, 0], { parent: R.batt });
  E.cyl(0.03, 0.03, 0.05, E.mat("#c0392b"), [-0.12, 0.38, 0], { parent: R.batt, seg: 12 });
  E.cyl(0.03, 0.03, 0.05, E.mat("#20242f"), [0.12, 0.38, 0], { parent: R.batt, seg: 12 });
  E.box(0.3, 0.12, 0.005, E.mat("#ffcf2e"), [0, 0.2, 0.132], { parent: R.batt });
  R.plug = E.group(null, [WX + 2.75, 1.0, -2.05]);
  E.cyl(0.05, 0.05, 0.22, E.mat("#f4efe4"), [0, 0.12, 0], { parent: R.plug, seg: 16 });
  E.cyl(0.07, 0.07, 0.07, E.mat("#9aa3ad"), [0, 0.06, 0], { parent: R.plug, seg: 6 });
  E.cyl(0.035, 0.035, 0.07, E.mat("#8a6a4a"), [0, 0, 0], { parent: R.plug, seg: 12 });
  E.cyl(0.022, 0.022, 0.05, E.mat("#5b6470"), [0, 0.34, 0], { parent: R.plug, seg: 10 });
  R.plug.rotation.z = Math.PI / 2 - 0.25; R.plug.scale.setScalar(1.6);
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
  bk.chokeArm.rotation.set(0, 0, 0); bw.chokeArm.rotation.set(0, 0, 0);
  for (const b of [bk, bw]) { b.cabLo.rotation.set(0, 0, 0); b.gear.rotation.set(0, 0, 0); b.teeth.forEach((m) => m.scale.set(1, 1, 1)); }
  const spin = (b, x) => { for (const w of [b.wF, b.wB]) w.rotation.z = -x / (0.32 * 1.18); };
  const shake = (b, amp) => { b.g.position.y = amp * Math.abs(Math.sin(f * 1.9)); b.g.rotation.z = amp * 0.6 * Math.sin(f * 2.3); };
  const rideKerem = (x, z, o = {}) => A.push({ id: "kerem", blob: false, pos: [x - 0.4, 0.64, z + 0.18], st: st(2, { legs: "sit", arms: [[60, 75], [60, 75]], look: 0.6, ...o }) });
  const ease = (a, b, f0, f1, e = (u) => u * u * (3 - 2 * u)) => a + (b - a) * e(Math.max(0, Math.min(1, (f - f0) / (f1 - f0))));
  const cold = ["day", "golden", 0.25];

  switch (sh.name) {
    case "hook":     // Kerem sokakta sürüyor; gösterge ibresi sıfırda
    case "ride": {
      const x = X.keyed(f, [[0, -22], [309, 8]], (v) => v);
      bk.g.position.set(x, 0, 1.6); spin(bk, x); shake(bk, 0.004);
      bk.g.rotation.z = 0;
      rideKerem(x, 1.6, { face: f < 60 ? "happy" : f < 200 ? "shock" : "nervous", sweat: f > 200, look: f > 200 && f < 260 ? -0.3 : 0.6 });
      if (f >= 215 && f < 300) FX.push({ kind: "question", pos: [x + 0.2, 2.9, 1.9], size: 0.4 * X.back(sp(215, 223)) });
      FX.push({ kind: "dust", pos: [x - 1.2, 0.2, 1.7], size: 0.5, t: (f % 10) / 10 });
      const close = sh.name === "ride";
      cam = close ? E.camAt(f, [{ f: 168, pos: [x + 3.2, 1.7, 5.0], look: [x + 0.5, 1.15, 1.6], fov: 42 }, { f: 309, pos: [x + 2.8, 1.65, 4.6], look: [x + 0.5, 1.15, 1.6], fov: 40 }])
                  : E.camAt(f, [{ f: 0, pos: [x + 3.4, 1.8, 7.4], look: [x, 1.1, 1.6], fov: 44 }, { f: 167, pos: [x + 2.8, 1.8, 6.4], look: [x, 1.15, 1.6], fov: 42 }]);
      dof = { focus: [x, 1.1, 1.6], amount: 2 }; focusPt = [x, 0, 1.6];
      if (!close) OV.push(hookTag(1 - sp(60, 70)), dial(780, 560, 0.0 + 0.01 * Math.sin(f * 0.6), sp(12, 22), "HIZ"));
      else { OV.push(dial(540, 560, 0.0, 1, "HIZ"), nameCard("Kerem", "ibre sıfırda", sp(176, 186) * (1 - sp(296, 306))));
        if (f >= 230) FX.push({ kind: "cross", pos: [x + 0.75, 1.75, 1.6], size: 0.16 * X.back(sp(230, 238)) }); }
      break;
    }
    case "usta": {
      light = "interior";
      A.push({ id: "usta", pos: [WX + 1.3, 0, -0.2], st: st(9, { face: f < 335 ? "think" : "smug", arms: f < 335 ? "chin" : "count", look: -0.7 }) });
      A.push({ id: "keremH", pos: [WX - 1.0, 0, 0.7], st: st(4, { face: "nervous", arms: "shrug", look: 0.8 }) });
      if (f >= 335) FX.push({ kind: "idea", pos: [WX + 1.6, 3.0, -0.2], size: 0.6 * X.back(sp(335, 345)) });
      cam = E.camAt(f, [{ f: 310, pos: [WX + 0.1, 1.9, 6.6], look: [WX + 0.1, 1.4, -0.5], fov: 48 }, { f: 364, pos: [WX + 0.2, 1.8, 5.9], look: [WX + 0.2, 1.45, -0.5], fov: 46 }]);
      dof = { focus: [WX + 1, 1.4, -0.4], amount: 2 };
      OV.push(nameCard("Usta", "TamirCins atölyesi", sp(314, 324) * (1 - sp(356, 364))));
      break;
    }
    case "bir": {    // gösterge teli kopmuş: alt parça sallanıyor
      light = "interior";
      const br = sp(395, 410);
      bw.cabLo.rotation.z = br * (0.5 + 0.25 * Math.sin(f * 0.3));
      if (f >= 420) FX.push({ kind: "cross", pos: [WX + 0.75, 1.0, -1.0], size: 0.14 * X.back(sp(420, 428)) });
      if (f >= 396 && f < 412) FX.push({ kind: "burst", pos: [WX + 0.45, 0.85, -1.05], size: 0.25, t: (f - 396) / 16 });
      cam = E.camAt(f, [{ f: 365, pos: [WX + 1.2, 1.0, 1.9], look: [WX + 0.45, 0.85, -1.1], fov: 36 }, { f: 474, pos: [WX + 1.1, 1.0, 1.6], look: [WX + 0.45, 0.85, -1.1], fov: 33 }], { creep: 0.02 });
      dof = { focus: [WX + 0.45, 0.85, -1.1], amount: 1.5 };
      OV.push(badge(1, "TEL KOPMUŞ", sp(367, 377)));
      break;
    }
    case "iki": {    // ön tekerdeki gösterge dişlisi aşınmış
      light = "interior"; bw.cabLo.rotation.z = 0;
      const worn = sp(520, 540);
      bw.gear.rotation.z = -f * 0.08 * (1 - 0.85 * worn);
      bw.teeth.forEach((m, i) => { m.scale.set(1, i % 2 ? 1 - 0.8 * worn : 1 - 0.4 * worn, 1); });
      if (f >= 545) FX.push({ kind: "cross", pos: [WX + 0.47, 0.75, -1.0], size: 0.12 * X.back(sp(545, 553)) });
      A.push({ id: "usta", pos: [WX + 1.6, 0, -0.4], scale: 0.9, st: st(9, { face: "talk", talk: E.talk(f, 475, 580), arms: "point", look: -0.8 }) });
      cam = E.camAt(f, [{ f: 475, pos: [WX + 0.9, 0.7, 0.3], look: [WX + 0.47, 0.38, -1.05], fov: 34 }, { f: 582, pos: [WX + 0.8, 0.65, 0.05], look: [WX + 0.47, 0.38, -1.05], fov: 30 }], { creep: 0.02 });
      dof = { focus: [WX + 0.47, 0.38, -1.05], amount: 1.5 };
      OV.push(badge(2, "DİŞLİ AŞINMIŞ", sp(477, 487)));
      break;
    }
    case "uc": {     // dijital gösterge: soket / sigorta
      light = "interior";
      cam = E.camAt(f, [{ f: 583, pos: [WX + 0.9, 1.75, -0.2], look: [WX + 0.38, 1.32, -1.2], fov: 36 }, { f: 707, pos: [WX + 0.8, 1.7, -0.4], look: [WX + 0.38, 1.32, -1.2], fov: 32 }], { creep: 0.02 });
      dof = { focus: [WX + 0.38, 1.32, -1.2], amount: 1.5 };
      if (f >= 650) FX.push({ kind: "cross", pos: [WX + 0.38, 1.6, -1.15], size: 0.1 * X.back(sp(650, 658)) });
      OV.push(badge(3, "SOKET / SİGORTA", sp(585, 595)), lcd(f, sp(600, 612)));
      break;
    }
    case "dikkat": {
      light = ["interior", "golden", 0.35];
      A.push({ id: "usta", pos: [WX + 0.7, 0, 0.3], st: st(9, { face: f < 780 ? "determined" : "talk", talk: E.talk(f, 708, 850), arms: f < 780 ? "up" : "point", look: -0.3 }) });
      A.push({ id: "keremH", pos: [WX - 0.9, 0, 0.7], st: st(4, { face: "nervous", arms: "hang", look: 0.7 }) });
      cam = E.camAt(f, [{ f: 708, pos: [WX - 0.1, 1.7, 6.0], look: [WX - 0.1, 1.45, 0], fov: 46 }, { f: 853, pos: [WX - 0.1, 1.65, 5.2], look: [WX - 0.1, 1.5, 0], fov: 44 }]);
      dof = { focus: [WX + 0.2, 1.5, 0.3], amount: 2 };
      OV.push(warn(sp(710, 722)));
      break;
    }
    case "cta": {
      light = "interior"; caption = false;
      rideKerem(WX - 0.4, -1.2, { face: "happy", arms: f > 884 ? "cheer" : [[60, 75], [60, 75]], look: 0.6 });
      A.push({ id: "usta", pos: [WX + 1.5, 0, 0.6], st: st(9, { face: "grin", arms: "wave", look: -0.5 }) });
      if (f > 864) FX.push({ kind: "sparkle", pos: [WX - 0.1, 1.6, -0.6], size: 0.5, t: (f % 20) / 20 });
      cam = E.camAt(f, [{ f: 854, pos: [WX + 0.5, 2.6, 6.8], look: [WX + 0.2, 0.9, -0.6], fov: 46 }, { f: END, pos: [WX + 0.6, 2.5, 6.2], look: [WX + 0.3, 0.95, -0.6], fov: 46 }]);
      dof = { focus: [WX, 1.4, -0.6], amount: 2 };
      OV.push(cta(f));
      break;
    }
  }
  for (const c of [310, 708]) if (f >= c && f < c + 5) flash = 1 - (f - c) / 5;
  const out = { cam, light, dof, actors: A, fx: FX, flash, focusPt, overlay: OV.length ? (g, w, h) => { g.save(); g.scale(w / 1080, h / 1920); for (const o of OV) o(g); g.restore(); } : null };
  if (!caption) out.caption = false;
  return out;
}
