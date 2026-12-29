// TamirCins Bölüm 57 — "Motor ısınınca stop ediyor: 3 sebep" (cizgi-short, 37 sn)
export const meta = { fps: 30, tail: 0.8 };

// çekimler: [ilk kare, ad] — kare = kelime başlangıcı × 30 (work/words.json)
const SHOTS = [[0, "hook"], [140, "push"], [212, "usta"], [302, "bir"], [488, "iki"], [618, "uc"], [774, "dikkat"], [944, "cta"]];
const END = 1136;
const shotAt = (f) => { let i = 0; while (i < SHOTS.length - 1 && f >= SHOTS[i + 1][0]) i++; return { i, name: SHOTS[i][1], f0: SHOTS[i][0], f1: (SHOTS[i + 1] || [END])[0], t: f - SHOTS[i][0] }; };

const WX = 200;           // atölye x
let R = {}, MASKOT = null;

// ---------- motosiklet (yan görünüş, ön +x) ----------
function bike(E, pos, s = 1.18) {
  const g = E.group(null, pos); g.scale.setScalar(s);
  const blk = E.mat("#24232b"), chrome = E.mat("#c9ced6"), red = E.mat("#d0342c"), dark = E.mat("#2b2633"), grey = E.mat("#5b6470");
  const wheel = (x) => {
    const w = E.group(g, [x, 0.32, 0]);
    E.cyl(0.32, 0.32, 0.13, blk, [0, 0, 0], { parent: w, center: true, rot: [Math.PI / 2, 0, 0], seg: 28 });
    E.cyl(0.21, 0.21, 0.14, chrome, [0, 0, 0], { parent: w, center: true, rot: [Math.PI / 2, 0, 0], seg: 24 });
    E.cyl(0.06, 0.06, 0.16, grey, [0, 0, 0], { parent: w, center: true, rot: [Math.PI / 2, 0, 0], seg: 12 });
    for (let i = 0; i < 5; i++) E.box(0.36, 0.03, 0.02, grey, [0, 0, 0.075], { parent: w, center: true, rot: [0, 0, (i / 5) * Math.PI] });
    return w;
  };
  R.wF = wheel(0.74); R.wB = wheel(-0.72);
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
  return g;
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
  return L;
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
    g.fillStyle = "#20242f"; g.font = F(68, 1000); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BÖLÜM 57", 0, 5); g.restore(); };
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
    g.fillStyle = "#fff"; g.font = F(52); g.fillText("MOTOR SICAKKEN DOKUNMA", 0, 207); g.restore(); };
}
function bell(g, x, y, s, rot, col) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col;
  g.beginPath(); g.moveTo(-s * 0.55, s * 0.35); g.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.62); g.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.55, s * 0.35); g.closePath(); g.fill();
  g.fillRect(-s * 0.7, s * 0.3, s * 1.4, s * 0.14); g.beginPath(); g.arc(0, s * 0.55, s * 0.15, 0, Math.PI * 2); g.fill(); g.restore();
}
// kapanış: maskot + TAKİP ET pill + ABONE OL / zil / BEĞEN — sözlerle aynı anda (takip et 1006, bildirimleri aç 1036, beğenmeyi 1075)
function cta(f) {
  return (g) => {
    const a = (f - 944) / 30; if (a <= 0) return; const k = Math.min(1, a / 0.45), e = 1 - Math.pow(1 - k, 4);
    const gr = g.createLinearGradient(0, 1150, 0, 1920); gr.addColorStop(0, "rgba(14,18,34,0)"); gr.addColorStop(1, `rgba(14,18,34,${0.9 * e})`); g.fillStyle = gr; g.fillRect(0, 1150, 1080, 770);
    const subbed = f >= 1010, rung = f >= 1040, liked = f >= 1078;
    const x0 = 430, x1 = 880, ly = 1330, sy = 1495, hh = 130;
    g.save(); g.globalAlpha = e; g.translate(0, (1 - e) * 90); g.textAlign = "center"; g.textBaseline = "middle";
    // TAKİP ET pill (takip et sözüyle)
    if (f >= 1003) { const pk = Math.min(1, (f - 1003) / 8); g.save(); g.translate(655, 1205); g.scale(0.6 + 0.4 * pk, 0.6 + 0.4 * pk);
      rr(g, -200, -52, 400, 104, 52); g.fillStyle = "#ffcf2e"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#20242f"; g.stroke();
      g.fillStyle = "#20242f"; g.font = F(56, 1000); g.fillText("TAKİP ET", 0, 4); g.restore(); }
    rr(g, x0, ly, x1 - x0, hh, hh / 2); g.fillStyle = liked ? "#dcebff" : "#ffffff"; g.fill();
    g.fillStyle = liked ? "#2870e6" : "#14182a"; g.save(); g.translate(x0 + 85, ly + hh / 2);
    rr(g, -30, -6, 22, 44, 6); g.fill(); rr(g, -4, -14, 40, 52, 12); g.fill(); g.beginPath(); g.moveTo(4, -12); g.lineTo(14, -44); g.quadraticCurveTo(26, -46, 24, -28); g.lineTo(20, -12); g.fill(); g.restore();
    g.fillStyle = "#14182a"; g.font = F(54, 1000); g.fillText("BEĞEN", (x0 + x1) / 2 + 40, ly + hh / 2 + 3);
    rr(g, x0, sy, x1 - x0, hh, hh / 2); g.fillStyle = subbed ? "#5a5a64" : "#cc0000"; g.fill();
    g.font = F(subbed ? 40 : 54, 1000); g.fillStyle = "#fff"; g.fillText(subbed ? "ABONE OLUNDU" : "ABONE OL", (x0 + x1) / 2, sy + hh / 2 + 3);
    const bx = 975, by = sy + hh / 2; g.beginPath(); g.arc(bx, by, 62, 0, Math.PI * 2); g.fillStyle = rung ? "#cc0000" : "#3c425a"; g.fill();
    bell(g, bx, by + 4, 52, rung ? 0.45 * Math.sin((f - 1040) * 0.75) * Math.max(0, 1 - (f - 1040) / 36) : 0, "#fff");
    // parmak dokunuşları
    const taps = [[1006, (x0 + x1) / 2 + 120, sy + 92], [1040, bx, by + 40], [1078, (x0 + x1) / 2 + 160, ly + 92]];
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

export async function build(E) {
  const { S, T, THREE } = E;
  MASKOT = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "../assets/maskot.png"; });
  // ---- sokak (x = 0) ----
  E.ground(T.grass("#86b860"), 320, 0.2);
  S.street({ len: 160, width: 8, z: 0, col: "#9a9a9a" });
  for (let x = -40; x <= 40; x += 4) E.box(1.8, 0.012, 0.16, E.mat("#f4efe4"), [x, 0.01, 0]); // yol çizgisi
  E.box(0.5, 0.012, 7.6, E.mat("#f4efe4"), [2.4, 0.01, 0]);                                 // dur çizgisi
  S.row(-60, 60, -10.5, { seed: 4 }); S.row(-60, 60, 10.5, { seed: 9, rot: Math.PI });
  for (const x of [-16, -8, 8, 16]) { S.tree(x, -6.3, { s: 0.9 }); S.lamp(x + 3, -5.9); }
  S.hills(); S.clouds();
  R.TL = trafficLight(E, 1.9, -4.4);
  R.bike = bike(E, [0, 0, 1.6]);
  // ---- atölye (x = 200) ----
  S.room({ x: WX, w: 10, d: 8, h: 3.8, wall: T.wallpaper("#d9cfb8", "#cfc4aa", "stripe"), floor: T.tiles("#bfc3c8", "#9aa0a8", 8), floorRep: 0.25, window: true, door: true });
  E.label(T.sign("TAMİRCİNS ATÖLYE", { bg: "#20242f", fg: "#ffcf2e", size: 120 }), 3.2, 0.7, [WX + 1.2, 3.05, -3.95]);
  S.shelf(WX - 3.6, -3.7, { seed: 7 }); S.shelf(WX + 3.8, -3.7, { seed: 3 });
  S.table(WX + 2.6, -2.2, { w: 2.2, d: 1, col: "#6b4428" });   // tezgâh
  S.crate(WX - 4.2, -1.2, 0.8); E.cyl(0.35, 0.35, 1.0, E.mat("#2f5f8a"), [WX - 3.3, 0, -1.6]); // varil
  for (let i = 0; i < 5; i++) E.box(0.06, 0.4, 0.02, E.mat(["#c0392b", "#8a8f98", "#2f5f8a", "#8a8f98", "#e8c45a"][i]), [WX + 1.9 + i * 0.25, 1.9, -3.97]); // asılı aletler
  // buji + bobin (tezgâh üstü, büyük)
  R.plug = E.group(null, [WX + 2.35, 0.95, -2.05]);
  E.cyl(0.05, 0.05, 0.22, E.mat("#f4efe4"), [0, 0.12, 0], { parent: R.plug, seg: 16 });
  E.cyl(0.07, 0.07, 0.07, E.mat("#9aa3ad"), [0, 0.06, 0], { parent: R.plug, seg: 6 });
  E.cyl(0.035, 0.035, 0.07, E.mat("#c9ced6"), [0, 0, 0], { parent: R.plug, seg: 12 });
  E.cyl(0.022, 0.022, 0.05, E.mat("#5b6470"), [0, 0.34, 0], { parent: R.plug, seg: 10 });
  R.plug.rotation.z = Math.PI / 2 - 0.25; R.plug.position.y = 1.0; R.plug.scale.setScalar(1.6);
  R.coil = E.box(0.26, 0.18, 0.16, E.mat("#24232b"), [WX + 2.78, 0.95, -2.05]);
  E.cyl(0.03, 0.03, 0.22, E.mat("#c0392b"), [WX + 2.55, 1.0, -2.05], { center: true, rot: [0, 0, Math.PI / 2] }); // kablo
  R.bikeW = bike(E, [WX - 0.4, 0, -1.2]);
  R.bikeWheels = [R.wF, R.wB];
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
  // varsayılanlar
  R.bike.position.set(0, 0, 1.6); R.bike.rotation.set(0, 0, 0); R.bikeW.position.set(WX - 0.4, 0, -1.2); R.bikeW.rotation.set(0, 0, 0);
  for (const k of ["red", "yel", "grn"]) { R.TL[k + "1"].visible = false; R.TL[k + "0"].visible = true; }
  const lightOn = (k) => { R.TL[k + "1"].visible = true; R.TL[k + "0"].visible = false; };
  const idleShake = (g, amp, base) => { g.position.y = base + amp * Math.abs(Math.sin(f * 1.9)); g.rotation.z = amp * 0.6 * Math.sin(f * 2.3); };

  switch (sh.name) {
    case "hook": {   // kırmızı ışık → ısınma → yeşil yanınca stop
      const stalled = f >= 106;
      if (f < 96) lightOn("red"); else lightOn("grn");
      if (!stalled) idleShake(R.bike, f > 66 ? 0.012 + 0.02 * sp(66, 104) : 0.006, 0);
      else { const k = Math.max(0, 1 - (f - 106) / 10); R.bike.rotation.z = -0.03 * k * Math.sin(f * 3); }
      const face = stalled ? (f < 118 ? "shock" : "nervous") : f > 70 ? "nervous" : "happy";
      A.push({ id: "kerem", pos: [-0.3, 0.18, 2.2], st: st(2, { legs: "sit", face, arms: stalled && f < 125 ? "up" : [[60, 75], [60, 75]], look: f < 96 ? 0.8 : 0.4, sweat: f > 80 }) });
      if (stalled && f < 126) FX.push({ kind: "puff", pos: [-1.3, 0.5, 1.9], size: 1.4, t: (f - 106) / 20 });
      if (stalled && f >= 112) FX.push({ kind: "exclaim", pos: [0.2, 3.0, 1.8], size: 0.6 * X.back(sp(112, 120)) });
      if (f >= 66 && !stalled) FX.push({ kind: "lines", pos: [-1.2, 0.6, 1.9], size: 0.4, t: (f % 10) / 10 });
      cam = E.camAt(f, [{ f: 0, pos: [1.2, 2.0, 8.4], look: [0.4, 1.5, 0.4], fov: 46 }, { f: 100, pos: [0.9, 1.9, 7.2], look: [0.2, 1.45, 0.8], fov: 44 }, { f: 114, pos: [1.2, 1.8, 6.4], look: [0.1, 1.5, 1.4], fov: 42 }]);
      if (stalled) { const s = E.shake(f, 106, 0.05, 10); cam.pos = cam.pos.map((v, i) => v + s[i]); }
      dof = { focus: [0, 1.2, 1.7], amount: 7 }; focusPt = [0.5, 0, 0];
      OV.push(hookTag(1 - sp(70, 84)), thermo(930, 520, sp(66, 92), sp(62, 70) * (1 - sp(128, 138))));
      break;
    }
    case "push": {   // Kerem motoru iterek götürüyor
      lightOn("grn");
      const x = X.keyed(f, [[140, -0.2], [211, -3.0]], (v) => v);
      R.bike.position.set(x - 0.9, 0, 1.6); R.bike.rotation.y = Math.PI; for (const w of [R.wF, R.wB]) w.rotation.z = 0;
      A.push({ id: "kerem", pos: [x + 0.2, 0.1, 2.25], flip: true, st: st(3, { legs: "walk", phase: t / 18, face: "sad", arms: "reach", sweat: true, look: -0.6 }) });
      cam = E.camAt(f, [{ f: 140, pos: [0.2, 1.7, 7.2], look: [-0.6, 1.2, 1.8], fov: 44 }, { f: 211, pos: [-2.4, 1.7, 6.8], look: [-2.8, 1.2, 1.8], fov: 44 }]);
      dof = { focus: [x, 1.2, 2], amount: 6 }; focusPt = [x, 0, 1.8];
      OV.push(nameCard("Kerem", "her gün aynı ışıkta", sp(146, 156) * (1 - sp(198, 206))));
      break;
    }
    case "usta": {   // atölye: usta güler, sonra üç yere bakar
      light = "interior";
      const laugh = f < 250;
      A.push({ id: "usta", pos: [WX + 0.9, 0, -0.3], st: st(9, { face: laugh ? "laugh" : "think", arms: laugh ? "hip" : f < 268 ? "chin" : "count", bob: laugh ? 0.04 * Math.abs(Math.sin(f * 0.6)) : 0, look: laugh ? 0 : -0.7, prop: !laugh && f < 268 ? { kind: "magnifier", hand: "r" } : undefined }) });
      A.push({ id: "keremH", pos: [WX - 0.9, 0, 0.4], st: st(4, { face: "nervous", arms: "shrug", look: 0.8, blush: true }) });
      if (laugh) FX.push({ kind: "lines", pos: [WX + 1.3, 2.6, -0.2], size: 0.5, t: (f % 12) / 12 });
      if (f >= 268) FX.push({ kind: "idea", pos: [WX + 1.2, 3.0, -0.2], size: 0.6 * X.back(sp(268, 278)) });
      cam = E.camAt(f, [{ f: 212, pos: [WX, 1.9, 6.6], look: [WX, 1.4, -0.5], fov: 46 }, { f: 301, pos: [WX + 0.3, 1.8, 5.4], look: [WX + 0.3, 1.45, -0.5], fov: 44 }]);
      dof = { focus: [WX + 1, 1.4, -0.6], amount: 5 }; focusPt = [WX, 0, -1];
      OV.push(nameCard("Usta", "TamirCins atölyesi", sp(220, 230) * (1 - sp(290, 300))));
      break;
    }
    case "bir": {    // rölanti: devir ibresi düşer, motor söner
      light = "interior";
      const dying = f >= 380, off = f >= 410;
      if (!off) idleShake(R.bikeW, dying ? 0.006 + 0.014 * sp(380, 410) : 0.004, 0);
      const v = X.keyed(f, [[302, 0.28], [372, 0.26], [410, 0.02]]);
      A.push({ id: "usta", pos: [WX + 1.5, 0, -0.5], st: st(9, f < 425 ? { face: "talk", talk: E.talk(f, 315, 420), arms: "point", look: -0.8 } : { face: "smug", arms: "holdR", look: 0.2, prop: { kind: "sign", hand: "r", text: "KILAVUZ" } }) });
      if (off && f < 432) FX.push({ kind: "puff", pos: [WX - 1.0, 0.6, -0.9], size: 1.2, t: (f - 410) / 22 });
      if (off && f < 440) FX.push({ kind: "cross", pos: [WX - 0.4, 1.9, -1.0], size: 0.45 * X.back(sp(412, 420)) });
      if (f >= 428) FX.push({ kind: "check", pos: [WX + 2.0, 2.9, -0.4], size: 0.45 * X.back(sp(440, 450)) });
      cam = E.camAt(f, [{ f: 302, pos: [WX - 0.1, 1.3, 2.9], look: [WX - 0.3, 0.8, -1.2], fov: 42 }, { f: 422, pos: [WX + 0.2, 1.35, 2.5], look: [WX - 0.1, 0.85, -1.2], fov: 40 }, { f: 440, pos: [WX + 1.2, 1.7, 3.6], look: [WX + 1.2, 1.45, -0.5], fov: 42 }, { f: 487, pos: [WX + 1.3, 1.7, 3.3], look: [WX + 1.3, 1.5, -0.5], fov: 42 }]);
      dof = { focus: [WX - 0.3, 0.8, -1.2], amount: 5 }; focusPt = [WX, 0, -1];
      OV.push(badge(1, "RÖLANTİ DÜŞÜK", sp(304, 314)), dial(830, 700, v, sp(340, 350) * (1 - sp(470, 480)), "DEVİR"));
      break;
    }
    case "iki": {    // buji / bobin: kıvılcım zayıflar
      light = "interior";
      const weak = sp(548, 600);
      const spk = f < 548 ? 1 : (1 - 0.75 * weak) * (0.5 + 0.5 * Math.abs(Math.sin(f * 0.9)));
      if (((f >> 1) % 3) !== 0 || f < 548) FX.push({ kind: "sparkle", pos: [WX + 2.39, 0.99, -1.98], size: 0.3 * spk, t: (f % 8) / 8 });
      if (f >= 548 && f < 590 && f % 6 < 3) FX.push({ kind: "stars", pos: [WX + 2.39, 1.0, -1.95], size: 0.2 * (1 - weak), t: (f % 10) / 10 });
      A.push({ id: "usta", pos: [WX + 3.4, 0, -1.3], scale: 0.9, st: st(9, { face: f < 545 ? "talk" : "sad", talk: E.talk(f, 495, 600), arms: "point", look: -0.9 }) });
      cam = E.camAt(f, [{ f: 488, pos: [WX + 2.4, 1.75, 0.7], look: [WX + 2.38, 1.0, -2.05], fov: 34 }, { f: 617, pos: [WX + 2.4, 1.6, 0.2], look: [WX + 2.38, 1.02, -2.05], fov: 31 }]);
      dof = { focus: [WX + 2.5, 1.0, -2.05], amount: 6 }; focusPt = [WX + 2.5, 0.9, -2];
      OV.push(badge(2, "BUJİ / BOBİN", sp(490, 500)), thermo(920, 700, 0.35 + 0.6 * sp(548, 600), sp(545, 555)));
      break;
    }
    case "uc": {     // depo kapağı havalığı: tıkalı, yakıt gelmez, tekler, söner
      light = "interior";
      const sput = f >= 728 && f < 770, off = f >= 770;
      if (sput) { R.bikeW.position.y = 0.02 * Math.abs(Math.sin(f * 1.3)) * (f % 9 < 5 ? 1 : 0); R.bikeW.rotation.z = 0.01 * Math.sin(f * 2.1); }
      else if (!off) idleShake(R.bikeW, 0.004, 0);
      const capW = [WX - 0.4 + 0.24 * 1.18, 1.08 * 1.18 + 0.05, -1.2];
      if (f >= 668) FX.push({ kind: "cross", pos: f < 716 ? [capW[0] + 0.02, capW[1] + 0.17, capW[2] + 0.04] : [capW[0], capW[1] + 0.3, capW[2] + 0.1], size: (f < 716 ? 0.07 : 0.32) * X.back(sp(668, 676)) });
      if (f >= 690 && f < 728) FX.push({ kind: "question", pos: [capW[0] - 0.3, capW[1] + 0.45, capW[2] + 0.1], size: 0.3 * X.back(sp(690, 698)) });
      if (sput && f % 10 < 6) FX.push({ kind: "puff", pos: [WX - 1.0, 0.5, -0.9], size: 0.7, t: (f % 10) / 6 });
      if (off) FX.push({ kind: "puff", pos: [WX - 1.0, 0.6, -0.9], size: 1.3, t: Math.min(1, (f - 770) / 18) });
      const wide = f >= 716;
      cam = wide ? E.camAt(f, [{ f: 716, pos: [WX + 0.4, 1.4, 2.6], look: [WX - 0.4, 0.9, -1.2], fov: 42 }, { f: 773, pos: [WX + 0.3, 1.45, 2.2], look: [WX - 0.4, 0.95, -1.2], fov: 40 }])
        : E.camAt(f, [{ f: 618, pos: [capW[0] + 0.35, capW[1] + 0.55, capW[2] + 0.95], look: capW, fov: 38 }, { f: 715, pos: [capW[0] + 0.25, capW[1] + 0.42, capW[2] + 0.7], look: capW, fov: 34 }]);
      dof = { focus: wide ? [WX - 0.4, 0.9, -1.2] : capW, amount: wide ? 5 : 8 }; focusPt = [WX, 0.5, -1.2];
      if (wide) A.push({ id: "keremH", pos: [WX + 0.75, 0, 0.3], st: st(4, { face: off ? "shock" : "nervous", arms: off ? "facepalm" : "hang", look: -0.8 }) });
      OV.push(badge(3, "DEPO KAPAĞI HAVALIĞI", sp(620, 630)));
      break;
    }
    case "dikkat": { // güvenlik notu
      light = ["interior", "golden", 0.35];
      A.push({ id: "usta", pos: [WX + 0.2, 0, 0.2], st: st(9, { face: f < 880 ? "determined" : "talk", talk: E.talk(f, 776, 940), arms: f < 880 ? "up" : "point", look: 0 }) });
      FX.push({ kind: "sweat", pos: [WX - 0.6, 1.0, -0.9], size: 0.2 });
      cam = E.camAt(f, [{ f: 774, pos: [WX + 0.2, 1.65, 4.4], look: [WX + 0.2, 1.45, 0], fov: 42 }, { f: 943, pos: [WX + 0.2, 1.6, 3.4], look: [WX + 0.2, 1.5, 0], fov: 40 }]);
      dof = { focus: [WX + 0.2, 1.5, 0.2], amount: 7 };
      OV.push(warn(sp(778, 790)));
      break;
    }
    case "cta": {    // tamir edildi: ışıkta yeşil, Kerem mutlu, usta el sallıyor
      lightOn("grn"); caption = false;
      idleShake(R.bike, 0.005, 0);
      A.push({ id: "kerem", pos: [-0.3, 0.18, 2.2], st: st(2, { legs: "sit", face: "happy", arms: f > 975 ? "cheer" : [[60, 75], [60, 75]], look: 0.6 }) });
      A.push({ id: "usta", pos: [1.9, 0.2, 3.0], st: st(9, { face: "grin", arms: "wave", look: -0.4 }) });
      if (f > 960) FX.push({ kind: "sparkle", pos: [0.3, 1.5, 2.1], size: 0.6, t: (f % 20) / 20 });
      cam = E.camAt(f, [{ f: 944, pos: [1.4, 2.4, 9.4], look: [0.6, 0.5, 1.6], fov: 46 }, { f: END, pos: [1.2, 2.4, 8.6], look: [0.6, 0.55, 1.6], fov: 46 }]);
      dof = { focus: [0.2, 1.4, 2], amount: 5 }; focusPt = [0.5, 0, 1.6];
      OV.push(cta(f));
      break;
    }
  }
  // çekim geçişlerinde kısa beyaz flaş yok; atölye↔sokak geçişinde 5 kare flaş
  if (f >= 212 && f < 217) flash = 1 - (f - 212) / 5;
  if (f >= 944 && f < 949) flash = 1 - (f - 944) / 5;
  const out = { cam, light, dof, actors: A, fx: FX, flash, focusPt, overlay: OV.length ? (g, w, h) => { g.save(); g.scale(w / 1080, h / 1920); for (const o of OV) o(g); g.restore(); } : null };
  if (!caption) out.caption = false;
  return out;
}
