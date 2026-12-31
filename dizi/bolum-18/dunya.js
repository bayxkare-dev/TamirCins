// Gizemli Tamirhane · ortak dünya: mekânlar, eşyalar, karakterler, yönetmen (cizgi-short kiti ile)
const PX = 200, NX = 400, OX = -200, TAU = Math.PI * 2;
const R = {}, cols = ["#c2543f", "#e0a33c", "#3f7a9a", "#7a5a9a", "#5f9e5a", "#d9cbb3"];
function canvasTex(E, w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new E.THREE.CanvasTexture(c); t.colorSpace = E.THREE.SRGBColorSpace; t.anisotropy = 8;
  draw(c.getContext("2d"), w, h); return { c, t, draw };
}
function dial(g, w, h) {
  const r = w / 2; g.fillStyle = "#fbf3dc"; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill(); g.strokeStyle = "#1d1622"; g.lineWidth = w * 0.015; g.beginPath(); g.arc(r, r, r * 0.95, 0, 7); g.stroke();
  g.fillStyle = "#1d1622"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${w * 0.115}px CizgiFont, Nunito`;
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(i, r + Math.sin(a) * r * 0.74, r - Math.cos(a) * r * 0.74 + w * 0.008); }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, k = i % 5 ? 0.9 : 0.87; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(r + Math.sin(a) * r * k, r - Math.cos(a) * r * k); g.lineTo(r + Math.sin(a) * r * 0.94, r - Math.cos(a) * r * 0.94); g.stroke(); }
}
/** kadran + iki kol; hands.h / hands.m açıları saat yönünde radyan */
function clock(E, parent, r, dialMat, z = 0) {
  const g = E.group(parent, [0, 0, z]); const m = new E.THREE.Mesh(new E.THREE.CircleGeometry(r, 48), dialMat); g.add(m);
  const ink = E.mat("#1d1622"), mk = (len, w, zz) => { const p = E.group(g, [0, 0, zz]); E.box(w, len, 0.01, ink, [0, -len * 0.12, 0], { parent: p, noShadow: true }); return p; };
  const hh = mk(r * 0.55, r * 0.09, 0.012), mm = mk(r * 0.82, r * 0.055, 0.024); E.cyl(r * 0.07, r * 0.07, 0.03, E.mat("#b8262e"), [0, 0, 0.03], { parent: g, center: true, rot: [Math.PI / 2, 0, 0] });
  const ss = E.group(g, [0, 0, 0.034]); E.box(r * 0.035, r * 1.05, 0.012, E.mat("#e02a30"), [0, -r * 0.18, 0], { parent: ss, noShadow: true }); E.cyl(r * 0.09, r * 0.09, 0.02, E.mat("#e02a30"), [0, 0, 0], { parent: ss, center: true, rot: [Math.PI / 2, 0, 0] }); ss.visible = false;
  return { g, set: (h, mn) => { hh.rotation.z = -h; mm.rotation.z = -mn; }, sec: (a) => { ss.visible = a != null; ss.rotation.z = -(a || 0); } };
}
/** küçük yuvarlak saat (çanlı: çalar saat) */
function miniClock(E, parent, pos, r, col, dm, hour, bells) {
  const g = E.group(parent, pos); E.cyl(r, r, 0.14, col, [0, 0, 0], { parent: g, center: true, rot: [Math.PI / 2, 0, 0], seg: 28 }); clock(E, g, r * 0.84, dm, 0.075).set((hour / 12) * 6.283, (hour * 5 % 12) / 12 * 6.283);
  for (const s of [-1, 1]) { const l = E.box(0.04, r * 0.45, 0.05, "#2b2f3a", [s * r * 0.6, -r * 1.12, 0], { parent: g }); l.rotation.z = s * 0.4; if (bells) E.sphere(r * 0.34, "#e0b04a", [s * r * 0.55, r * 0.95, 0], { parent: g }); }
}
/** ahşap masa saati */
function mantel(E, parent, pos, col, dm, hour, k = 1) {
  const g = E.group(parent, pos); g.scale.setScalar(k); E.box(0.42, 0.05, 0.24, "#4a2f20", [0, 0, 0], { parent: g }); E.box(0.34, 0.34, 0.18, col, [0, 0.05, 0], { parent: g }); E.cyl(0.17, 0.17, 0.18, col, [0, 0.39, 0], { parent: g, center: true, rot: [Math.PI / 2, 0, 0], seg: 28 });
  const c = E.group(g, [0, 0.33, 0]); clock(E, c, 0.135, dm, 0.095).set((hour / 12) * 6.283, (hour * 7 % 12) / 12 * 6.283);
}
function hourglass(E, parent, pos, col, k = 1) {
  const g = E.group(parent, pos); g.scale.setScalar(k); for (const y of [0, 0.42]) E.cyl(0.16, 0.16, 0.04, col, [0, y, 0], { parent: g }); E.cyl(0.03, 0.13, 0.19, "#f2d28a", [0, 0.04, 0], { parent: g }); E.cyl(0.13, 0.03, 0.19, "#dff0f6", [0, 0.23, 0], { parent: g }); for (const s of [-1, 1]) E.cyl(0.015, 0.015, 0.4, col, [s * 0.14, 0.03, 0], { parent: g, seg: 6 });
}
function drawPhoto(E, g, w, h, look, blink, face, ga = 1) {
  g.save(); g.filter = "sepia(0.62) saturate(0.85)";
  g.fillStyle = "#b99b6b"; g.fillRect(0, 0, w, h); g.fillStyle = "#8f7448"; g.fillRect(0, h * 0.8, w, h * 0.2);
  g.fillStyle = "#a58656"; for (let i = 0; i < 9; i++) g.fillRect(i * w / 9, 0, 4, h * 0.8);
  g.fillStyle = "#7a5c36"; g.fillRect(w * 0.1, h * 0.17, w * 0.8, h * 0.1); g.fillStyle = "#f0deb0"; g.font = `900 ${h * 0.075}px CizgiFont, Nunito`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TAMİRHANE", w / 2, h * 0.222);
  const ch = (x, spec, st) => { g.save(); g.translate(x - 300 * 0.86, h * 0.98 - 975 * 0.86); g.scale(0.86, 0.86); E.CAST.drawChar(g, spec, st); g.restore(); };
  ch(w * 0.69, { build: "kid", skin: "#f6dcc0", shirt: "#4f7fb0", pants: "#3b3f52", hat: "cap", hatCol: "#4a6a8a", apron: "#6b8f9a", seed: 21 }, { face: "grin", arms: "hip", look: 0.2 });
  g.restore(); g.save(); g.globalAlpha = ga; g.filter = "sepia(0.25)";
  ch(w * 0.31, { build: "kid", skin: "#fbf5ea", dress: "#c2323c", shirt: "#c2323c", pants: "#fbf5ea", hair: "long", hairCol: "#3a241a", seed: 44 }, { face, arms: "hang", look, blink });
  g.restore();
}


function interior(E, X0, P, dm) {
  const { S, T } = E, RG = E.group(null, [X0, 0, 0]), I = { g: RG };
  // ============ tamirhane içi (0,0,0) ============
  S.room({ w: 9, d: 7, h: 4.2, wall: T.wallpaper(P.a, P.b, "stripe"), floor: T.planks(P.floor), window: false, door: false, parent: RG });
  I.door = S.door(-2.9, -3.44, { col: "#a8503a", parent: RG });
  // dolap (7. bölümün gizli kapısı bunun arkasında)
  const sh = E.group(RG, [2.55, 0, -3.15]), wd = E.mat(P.wood, { map: T.wood(P.wood) }); I.shelf = sh;
  E.box(2.5, 3.1, 0.08, E.mat("#4a2f20"), [0, 0, -0.26], { parent: sh }); for (const x of [-1.25, 1.25]) E.box(0.1, 3.1, 0.6, wd, [x, 0, 0], { parent: sh });
  for (let i = 0; i < 5; i++) E.box(2.5, 0.08, 0.6, wd, [0, 0.05 + i * 0.75, 0], { parent: sh });
  const cols = ["#c2543f", "#e0a33c", "#3f7a9a", "#7a5a9a", "#5f9e5a", "#d9cbb3"];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
    const x = -0.92 + i * 0.61, y = 0.13 + r * 0.75, c = cols[(r * 3 + i * 2) % 6], k = (r + i * 3) % 4;
    if (k === 0) miniClock(E, sh, [x, y + 0.24, 0.1], 0.22, c, dm, r + i, true);
    else if (k === 1) mantel(E, sh, [x, y, 0.05], c, dm, r * 2 + i);
    else if (k === 2) hourglass(E, sh, [x, y, 0.05], c);
    else miniClock(E, sh, [x, y + 0.24, 0.1], 0.22, c, dm, r * 3 + i, false);
  }
  // duvar saati: otuz yıldır 12'de duruyor
  const wc = E.group(RG, [-0.35, 3.05, -3.4]); E.cyl(0.62, 0.62, 0.12, E.mat("#5a3420"), [0, 0, 0], { parent: wc, center: true, rot: [Math.PI / 2, 0, 0], seg: 40 }); I.wc = wc; I.clock = clock(E, wc, 0.53, dm, 0.07);
  // alet panosu
  const pb = E.group(RG, [-0.35, 1.45, -3.42]); E.box(2.5, 0.95, 0.05, E.mat("#c79a5b", { map: T.planks("#c79a5b", 4) }), [0, 0, 0], { parent: pb });
  for (let i = 0; i < 6; i++) { const x = -1.0 + i * 0.4; E.box(0.07, 0.36, 0.05, cols[i], [x, 0.12, 0.05], { parent: pb }); E.box(i % 2 ? 0.05 : 0.2, 0.26, 0.05, "#9aa3b2", [x, 0.5, 0.05], { parent: pb }); }
  // tezgâh
  I.ctr = E.group(RG, [0, 0, 0]); S.counter(0, -0.7, { w: 4.6, col: "#8a5a36", top: "#c79a5b", parent: I.ctr }); S.hangLamp(0.1, 4.1, -0.9, { col: "#c2543f", i: 7, parent: RG });
  I.fix = [];
  { // tezgâhtaki tamir edilmiş eşyalar
    const at = (x, z) => { const g = E.group(RG, [x, 1.18, z]); I.fix.push(g); return g; };
    mantel(E, at(-1.12, -0.75), [0, 0, 0], "#7a4a2a", dm, 2, 1.35); miniClock(E, at(-0.62, -0.5), [0, 0.29, 0], 0.25, "#c2543f", dm, 10, true);
    const c = at(0.66, -0.5); hourglass(E, c, [0, 0, 0], "#3f7a5a", 1.15); mantel(E, at(1.12, -0.75), [0, 0, 0], "#3f7a9a", dm, 4, 1.35);
  }
  // rafların arkasındaki gizli kapı
  const ps = (I.pass = E.group(RG, [2.0, 0, -3.44])); for (const x of [-0.58, 0.58]) E.box(0.12, 1.98, 0.16, "#4a2f20", [x, 0, 0.02], { parent: ps }); E.box(1.28, 0.12, 0.16, "#4a2f20", [0, 1.9, 0.02], { parent: ps });
  E.plane(1.06, 1.9, E.flat("#fff0b8", { fog: false }), [0, 0.95, 0.015], { parent: ps, noShadow: true });
  I.leaf = E.group(ps, [-0.52, 0, 0.06]); E.box(1.04, 1.84, 0.07, E.mat(P.leaf, { map: T.wood(P.leaf) }), [0.52, 0.06, 0], { parent: I.leaf });
  E.box(0.2, 0.3, 0.03, "#e0b04a", [0.86, 0.78, 0.05], { parent: I.leaf }); E.cyl(0.035, 0.035, 0.02, "#1d1622", [0.86, 0.96, 0.07], { parent: I.leaf, center: true, rot: [Math.PI / 2, 0, 0] }); E.box(0.03, 0.1, 0.02, "#1d1622", [0.86, 0.85, 0.07], { parent: I.leaf });
  I.spill = E.plane(1.3, 1.5, E.flat("#ffe9a0", { transparent: true, opacity: 0.55 }), [0, 0.02, 0.85], { rot: [-Math.PI / 2, 0, 0], parent: ps, noink: true, noShadow: true });
  // takvim
  const cal = canvasTex(E, 400, 520, (g) => { g.fillStyle = "#fbf3dc"; g.fillRect(0, 0, 400, 520); g.fillStyle = "#b8262e"; g.fillRect(0, 0, 400, 130); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.font = "900 74px CizgiFont, Nunito"; g.fillText(P.year, 200, 70); g.fillStyle = "#1d1622"; g.font = "900 250px CizgiFont, Nunito"; g.fillText("12", 200, 310); g.font = "900 48px CizgiFont, Nunito"; g.fillText("KASIM", 200, 465); });
  E.plane(0.62, 0.8, E.mat("#ffffff", { map: cal.t }), [-1.98, 2.05, -3.46], { parent: RG }); E.sphere(0.03, "#b8262e", [-1.98, 2.42, -3.44], { parent: RG });
  return I;
}

export function build(E) {
  const { S, T, THREE } = E;
  const dialT = canvasTex(E, 768, 768, dial).t, dm = E.mat("#ffffff", { map: dialT }), gold = E.mat("#e0b04a"), goldD = E.mat("#b98a2e");
  R.now = interior(E, 0, { a: "#5f8a86", b: "#56807c", floor: "#9a6a42", wood: "#7a4a2a", leaf: "#4a6a8a", year: "2026" }, dm);
  R.old = interior(E, OX, { a: "#e9c987", b: "#e2bd74", floor: "#c9935a", wood: "#b9824f", leaf: "#4f86b8", year: "1996" }, dm);
  // ============ gece sokağı (PX) ============
  E.ground(T.cobble("#8d8aa0"), 160, 0.22, [PX, -0.03, 0]);
  S.street({ len: 100, width: 7, z: 5, x: PX, col: "#a59fae" });
  const wall = E.mat("#c98b5f", { map: T.plaster("#c98b5f") }), st = E.group(null, [PX, 0, 0]);
  // cephe: kapı boşluklu
  E.box(2.4, 3.4, 0.4, wall, [-2.05, 0, 0], { parent: st }); E.box(2.6, 3.4, 0.4, wall, [2.15, 0, 0], { parent: st }); E.box(1.7, 0.7, 0.4, wall, [0, 2.7, 0], { parent: st });
  E.box(6.7, 3.2, 0.4, wall, [0.1, 3.4, 0], { parent: st }); E.box(7.1, 0.3, 0.7, E.mat("#7a4a32"), [0.1, 6.6, 0], { parent: st }); E.box(6.7, 6.6, 0.1, E.mat("#4a3a4a"), [0.1, 0, -4], { parent: st });
  E.plane(2.6, 3.0, E.flat("#ffc873", { fog: false }), [0, 1.4, -1.5], { parent: st, noShadow: true });                         // içeriden gelen sıcak ışık
  E.box(0.7, 1.5, 0.3, "#8a5a36", [-0.62, 0, -1.2], { parent: st });
  for (const s of [-1, 1]) E.box(0.14, 2.75, 0.5, "#5a3420", [s * 0.85, 0, 0.04], { parent: st }); E.box(1.84, 0.14, 0.5, "#5a3420", [0, 2.7, 0.04], { parent: st }); E.box(2.1, 0.14, 0.9, "#b8b0a8", [0, 0, 0.5], { parent: st });
  R.outDoor = E.group(st, [-0.78, 0.12, 0.1]); E.box(1.56, 2.58, 0.08, E.mat("#a8503a", { map: T.wood("#a8503a") }), [0.78, 0, 0], { parent: R.outDoor }); E.sphere(0.06, gold, [1.4, 1.2, 0.08], { parent: R.outDoor });
  const warm = E.mat("#ffd98a", { emissive: "#ffb84a", glow: 0.75 });
  for (const [x, y, w, h] of [[2.15, 1.0, 1.7, 1.5], [-2.05, 1.0, 1.4, 1.5]]) { E.box(w + 0.2, h + 0.2, 0.1, "#5a3420", [x, y, 0.2], { parent: st }); E.box(w, h, 0.1, warm, [x, y + 0.1, 0.23], { parent: st }); E.box(0.07, h, 0.1, "#5a3420", [x, y + 0.1, 0.27], { parent: st }); }
  for (const x of [-2, 0.1, 2.2]) { E.box(1.1, 1.4, 0.1, "#5a3420", [x, 4.4, 0.18], { parent: st }); E.box(0.9, 1.2, 0.1, "#2a3560", [x, 4.5, 0.21], { parent: st }); }
  R.sign1 = E.label(T.sign("KUZEY SAAT", { bg: "#2f4a3a", fg: "#ffe9b8", border: "#e0b04a", size: 128 }), 2.7, 0.8, [0, 3.42, 0.27], { parent: st });
  R.sign3 = E.label(T.sign("DEMİR ve ÇOCUKLARI", { bg: "#2c4f7a", fg: "#fff3d0", border: "#e0b04a", size: 84, sub: "SAAT" }), 2.7, 1.0, [0, 3.5, 0.27], { parent: st });
  R.sign0 = E.label(T.sign("DEMİR SAAT", { bg: "#5a3420", fg: "#ffe9b8", border: "#e0b04a", size: 128 }), 2.7, 0.8, [0, 3.42, 0.27], { parent: st });
  R.sign2 = E.label(T.sign("KUZEY ve GÜLŞAH", { bg: "#b8323c", fg: "#fff3d0", border: "#e0b04a", size: 92, sub: "SAAT" }), 2.7, 1.0, [0, 3.5, 0.27], { parent: st });
  const pl = new THREE.PointLight(0xffc070, 9, 9, 2); pl.position.set(PX, 2.6, 1.7); E.scene.add(pl);
  S.row(PX - 42, PX - 4, -3.2, { seed: 4 }); S.row(PX + 3.8, PX + 42, -3.2, { seed: 8 });
  S.lamp(PX + 3.3, 1.6, { on: true }); S.lamp(PX - 4.4, 1.6, { on: true });
  R.moon = E.sphere(5, E.flat("#fff6d8", { fog: false }), [PX - 16, 44, -95]); R.moon.userData.noink = true; R.moon.castShadow = false;
  // sokak saati
  const sc = E.group(null, [PX + 1.7, 0, 3.0]); E.cyl(0.07, 0.11, 3.1, "#2b2f3a", [0, 0, 0], { parent: sc }); E.cyl(0.56, 0.56, 0.24, "#2b2f3a", [0, 3.55, 0], { parent: sc, center: true, rot: [Math.PI / 2, 0, 0], seg: 40 });
  const cg = E.group(sc, [0, 3.55, 0.13]); R.sclock = clock(E, cg, 0.48, E.mat("#ffffff", { map: dialT, emissive: "#5a4a20", glow: 0.6 }));
  // ============ yakın plan masası (NX) ============
  E.box(8, 0.2, 5, E.mat("#9a6a42", { map: T.planks("#9a6a42", 4) }), [NX, -0.2, 0]); E.plane(16, 9, E.mat("#4b706d", { map: T.wallpaper("#4f7774", "#476c69", "stripe") }), [NX, 2.5, -3.2], { noShadow: true });
  for (let i = 0; i < 5; i++) E.box(0.5, 0.5 + (i % 3) * 0.35, 0.4, cols[i], [NX - 2.2 + i * 1.1, 0, -2.2]);
  const l2 = new THREE.PointLight(0xffd8a0, 7, 9, 2); l2.position.set(NX, 3.4, 1.4); E.scene.add(l2);
  // not
  R.noteC = canvasTex(E, 800, 560, () => {}); R.note = E.plane(1.5, 1.05, E.flat("#ffffff", { map: R.noteC.t, side: THREE.DoubleSide, fog: false }), [NX, 0, 0]); R.noteKey = "";
  // ============ paket ============
  R.box = E.group(); const card = E.mat("#c08a50", { map: T.plaster("#c08a50") }), rope = E.mat("#f0e0b8");
  E.box(0.9, 0.62, 0.7, card, [0, 0, 0], { parent: R.box }); E.box(0.1, 0.63, 0.72, rope, [0, 0, 0], { parent: R.box });
  R.lid = E.group(R.box, [0, 0.62, 0]); E.box(0.98, 0.16, 0.78, E.mat("#a87440", { map: T.plaster("#a87440") }), [0, 0, 0], { parent: R.lid }); E.box(0.1, 0.17, 0.8, rope, [0, 0, 0], { parent: R.lid });
  R.bow = E.group(R.lid, [0, 0.2, 0]); for (const s of [-1, 1]) { const b = E.sphere(0.1, rope, [s * 0.12, 0.02, 0], { parent: R.bow, scale: [1.3, 0.6, 0.5] }); b.rotation.z = s * 0.4; }
  R.glow = E.plane(0.8, 0.6, E.flat("#fff2b0"), [0, 0.625, 0], { rot: [-Math.PI / 2, 0, 0], parent: R.box, noShadow: true });
  // ============ cep saati ============
  const W = (R.watch = E.group()), face = { parent: W, center: true, rot: [Math.PI / 2, 0, 0], seg: 48 };
  E.cyl(0.56, 0.56, 0.16, gold, [0, 0, 0], face); E.cyl(0.52, 0.52, 0.17, goldD, [0, 0, 0], face);
  E.cyl(0.07, 0.07, 0.16, goldD, [0, 0.56, 0], { parent: W }); E.cyl(0.11, 0.11, 0.09, gold, [0, 0.68, 0], { parent: W });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 10, 28), gold); ring.position.set(0, 0.86, 0); E.add(ring, W);
  R.wc = clock(E, W, 0.47, dm, 0.095);
  const cr = canvasTex(E, 512, 512, (g) => { g.strokeStyle = "#1d1622"; g.lineWidth = 7; g.lineJoin = "round"; for (const p of [[[250, 240], [330, 150], [345, 60]], [[250, 240], [140, 190], [40, 210]], [[250, 240], [300, 350], [270, 470]], [[330, 150], [440, 160]], [[140, 190], [120, 90]], [[300, 350], [410, 400]]]) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } });
  R.crack = E.plane(0.94, 0.94, E.flat("#ffffff", { map: cr.t, transparent: true }), [0, 0, 0.15], { parent: W, noink: true, noShadow: true });
  // arka kapak + fotoğraf (arka yüz -z)
  const back = E.group(W, [0, 0, -0.09], Math.PI);
  R.phC = canvasTex(E, 900, 900, () => {}); R.phKey = ""; const ph = new THREE.Mesh(new THREE.CircleGeometry(0.47, 56), E.flat("#ffffff", { map: R.phC.t, fog: false })); ph.position.z = 0.012; back.add(ph);
  R.cover = E.group(back, [-0.54, 0, 0.03]); E.cyl(0.54, 0.54, 0.05, gold, [0.54, 0, 0.02], { parent: R.cover, center: true, rot: [Math.PI / 2, 0, 0], seg: 48 });
  const eng = canvasTex(E, 512, 512, (g) => { g.strokeStyle = g.fillStyle = "#7a5410"; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 215, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 195, 0, 7); g.stroke(); g.font = "900 150px CizgiFont, Nunito"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("K · G", 256, 264); });
  R.eng = E.plane(1, 1, E.flat("#ffffff", { map: eng.t, transparent: true }), [0.54, 0, 0.05], { parent: R.cover, noink: true, noShadow: true });
  // ============ radyo ============
  const item = (n) => (R[n] = E.group()), Z = [Math.PI / 2, 0, 0], ink = "#2b2f3a";
  { const g = item("radio"), w = E.mat("#8a4a2a", { map: T.wood("#8a4a2a") }); E.box(1.3, 0.82, 0.42, w, [0, 0.06, 0], { parent: g }); E.box(1.16, 0.7, 0.04, "#d9b98a", [0, 0.12, 0.21], { parent: g });
    R.cone = E.group(g, [-0.27, 0.47, 0.24]); E.cyl(0.28, 0.28, 0.03, "#5a3420", [0, 0, 0], { parent: R.cone, center: true, rot: Z, seg: 32 }); for (let i = -3; i <= 3; i++) E.box(2 * Math.sqrt(0.066 - (i * 0.07) ** 2), 0.025, 0.03, "#c79a5b", [0, i * 0.07 - 0.012, 0.02], { parent: R.cone });
    R.dialG = E.box(0.44, 0.16, 0.03, E.mat("#ffd98a", { emissive: "#ffb000", glow: 0.7 }), [0.31, 0.56, 0.24], { parent: g }); R.dialOff = E.box(0.44, 0.16, 0.032, "#5a5348", [0.31, 0.56, 0.24], { parent: g }); R.needle = E.box(0.018, 0.14, 0.01, "#b8262e", [0.31, 0.57, 0.265], { parent: g });
    R.knob = E.group(g, [0.42, 0.3, 0.26]); E.cyl(0.1, 0.11, 0.08, "#e0b04a", [0, 0, 0], { parent: R.knob, center: true, rot: Z }); E.box(0.02, 0.09, 0.02, ink, [0, 0.005, 0.045], { parent: R.knob }); E.cyl(0.07, 0.08, 0.07, "#e0b04a", [0.18, 0.3, 0.26], { parent: g, center: true, rot: Z });
    const an = E.cyl(0.012, 0.018, 0.9, "#9aa3b2", [0.52, 0.86, -0.1], { parent: g, seg: 8 }); an.rotation.z = -0.35; for (const x of [-0.5, 0.5]) E.box(0.12, 0.07, 0.36, ink, [x, 0, 0], { parent: g }); }
  { const g = item("plug"); E.box(0.7, 0.9, 0.08, "#f4efe4", [-0.45, 0, 0], { parent: g, center: true }); for (const y of [-0.12, 0.12]) E.cyl(0.05, 0.05, 0.02, ink, [-0.45, y, 0.05], { parent: g, center: true, rot: Z });
    R.plugM = E.group(g, [-0.45, 0, 0.2]); E.box(0.3, 0.42, 0.26, ink, [0, 0, 0.05], { parent: R.plugM, center: true }); for (const y of [-0.12, 0.12]) E.cyl(0.025, 0.025, 0.2, "#d9dde6", [0, y, -0.14], { parent: R.plugM, center: true, rot: Z }); const cd = E.cyl(0.035, 0.035, 2.2, ink, [1.1, -0.1, 0.05], { parent: R.plugM, center: true, seg: 8 }); cd.rotation.z = Math.PI / 2 - 0.12; }
  // ============ oyuncak tren (yan görünüş, +x'e gider) ============
  { const g = item("train"), b = E.group(g, [0, 0, 0]); R.trainB = b; E.box(1.1, 0.1, 0.42, "#2f4a3a", [0, 0.16, 0], { parent: b }); const bo = E.cyl(0.17, 0.17, 0.66, "#c2323c", [0.2, 0.43, 0], { parent: b, center: true, seg: 24 }); bo.rotation.z = Math.PI / 2; E.cyl(0.19, 0.19, 0.06, "#e0b04a", [0.53, 0.43, 0], { parent: b, center: true, seg: 24 }).rotation.z = Math.PI / 2;
    E.box(0.36, 0.5, 0.4, "#3f7a9a", [-0.34, 0.26, 0], { parent: b }); E.box(0.46, 0.07, 0.5, "#c2323c", [-0.34, 0.76, 0], { parent: b }); E.box(0.18, 0.18, 0.41, "#ffe9a8", [-0.34, 0.5, 0], { parent: b }); E.cyl(0.09, 0.055, 0.24, ink, [0.36, 0.56, 0], { parent: b }); E.sphere(0.075, "#e0b04a", [0.08, 0.62, 0], { parent: b });
    R.tw = []; const whl = (x, z, par) => { const q = E.group(par, [x, 0.14, z]); E.cyl(0.14, 0.14, 0.06, "#e0b04a", [0, 0, 0], { parent: q, center: true, rot: Z, seg: 20 }); E.cyl(0.04, 0.04, 0.08, "#b8262e", [0, 0, 0], { parent: q, center: true, rot: Z }); E.box(0.03, 0.22, 0.065, "#8a6a1e", [0, -0.11, 0], { parent: q }); R.tw.push(q); return q; };
    whl(-0.34, 0.23, b); whl(-0.34, -0.23, b); whl(0.34, -0.23, b); R.w4 = whl(0.34, 0.23, b); R.wheel = E.group(); const wq = whl(0, 0, R.wheel); wq.position.set(0, 0, 0);
    R.botC = canvasTex(E, 1024, 460, () => {}); R.botKey = ""; R.bot = E.plane(1.08, 0.485, E.flat("#ffffff", { map: R.botC.t }), [0, 0.155, 0], { rot: [Math.PI / 2, 0, 0], parent: b, noShadow: true }); }
  // ============ şipşak fotoğraf makinesi + fotoğraf ============
  { const g = item("cam"); E.box(1.05, 0.62, 0.42, "#e9e2d2", [0, 0, 0], { parent: g }); E.box(1.05, 0.14, 0.44, "#3f7a9a", [0, 0.24, 0], { parent: g }); E.box(0.78, 0.34, 0.34, "#e9e2d2", [0, 0.62, -0.02], { parent: g }); E.cyl(0.23, 0.25, 0.2, ink, [0, 0.36, 0.28], { parent: g, center: true, rot: Z, seg: 32 }); R.lens = E.cyl(0.16, 0.16, 0.03, E.mat("#6fb0e0"), [0, 0.36, 0.39], { parent: g, center: true, rot: Z, seg: 28 }); E.sphere(0.04, "#ffffff", [-0.06, 0.42, 0.41], { parent: g });
    E.box(0.28, 0.18, 0.05, E.mat("#fff6d0", { emissive: "#ffe9a0", glow: 0.5 }), [-0.2, 0.71, 0.15], { parent: g }); E.box(0.14, 0.12, 0.05, ink, [0.2, 0.74, 0.15], { parent: g }); E.cyl(0.05, 0.05, 0.05, "#b8262e", [0.4, 0.62, 0.05], { parent: g }); E.box(0.7, 0.035, 0.02, ink, [0, 0.08, 0.215], { parent: g }); }
  R.prC = canvasTex(E, 800, 960, () => {}); R.prKey = ""; R.print = E.plane(1.25, 1.5, E.flat("#ffffff", { map: R.prC.t, side: THREE.DoubleSide, fog: false }), [0, 0, 0]);
  // ============ daktilo ============
  { const g = item("typer"); E.box(1.3, 0.28, 0.95, "#2f5f56", [0, 0, 0.1], { parent: g }); E.box(1.2, 0.36, 0.42, "#2f5f56", [0, 0.26, -0.2], { parent: g }); R.keys = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const k = E.cyl(0.048, 0.048, 0.07, "#fbf3dc", [-0.5 + i * 0.122 + r * 0.03, 0.29 + (2 - r) * 0.035, 0.18 + r * 0.14], { parent: g, seg: 12 }); k.userData.y = k.position.y; R.keys.push(k); }
    R.carr = E.group(g, [0, 0.7, -0.2]); const ro = E.cyl(0.09, 0.09, 1.4, ink, [0, 0, 0], { parent: R.carr, center: true }); ro.rotation.z = Math.PI / 2; for (const x of [-0.74, 0.74]) { const q = E.cyl(0.12, 0.12, 0.08, "#e0b04a", [x, 0, 0], { parent: R.carr, center: true }); q.rotation.z = Math.PI / 2; }
    R.tyC = canvasTex(E, 1024, 768, () => {}); R.tyKey = ""; R.sheet = E.plane(1.12, 0.84, E.flat("#ffffff", { map: R.tyC.t, fog: false }), [0, 0.46, 0.03], { parent: R.carr }); }
  // ============ ayna ============
  { const g = item("mirror"); for (const x of [-0.76, 0.76]) E.box(0.17, 2.74, 0.12, gold, [x, 0, 0], { parent: g, center: true }); for (const y of [-1.29, 1.29]) E.box(1.68, 0.17, 0.13, gold, [0, y, 0], { parent: g, center: true }); E.sphere(0.16, "#b8323c", [0, 1.42, 0.05], { parent: g });
    R.mback = E.box(1.4, 2.5, 0.03, "#4a3a34", [0, 0, -0.06], { parent: g, center: true }); const c = [0.08, 0.15], B = [[-0.68, -1.2], [0.05, -1.2], [0.68, -1.2], [0.68, 0.35], [0.68, 1.2], [-0.25, 1.2], [-0.68, 0.7]];
    R.shards = B.map((p, i) => { const q = B[(i + 1) % 7], pts = [c, p]; if (i === 5) pts.push([-0.68, 1.2]); pts.push(q); const m = [0, 1].map((a) => pts.reduce((s, v) => s + v[a], 0) / pts.length), sh2 = new THREE.Shape(); pts.forEach((v, j) => (j ? sh2.lineTo(v[0] - m[0], v[1] - m[1]) : sh2.moveTo(v[0] - m[0], v[1] - m[1]))); const me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: 0.03, bevelEnabled: false }), E.mat(["#bfe3f2", "#a9d6ea", "#d2eef8"][i % 3])); E.add(me, g); me.userData.home = m; return me; });
    const cl = canvasTex(E, 560, 1000, (x) => { x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 5; const P = ([a, b]) => [(a + 0.68) / 1.36 * 560, (1.2 - b) / 2.4 * 1000]; for (const p of B) { x.beginPath(); x.moveTo(...P(c)); x.lineTo(...P(p)); x.stroke(); } }); R.crk = E.plane(1.36, 2.4, E.flat("#ffffff", { map: cl.t, transparent: true, fog: false }), [0, 0, 0.02], { parent: g, noink: true, noShadow: true }); }
  // ============ anahtar ============
  { const g = item("key"), m = E.mat("#c98a3a"); const t = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 12, 30), m); t.position.y = 0.55; E.add(t, g); E.cyl(0.055, 0.055, 0.95, m, [0, -0.62, 0], { parent: g }); E.cyl(0.09, 0.09, 0.07, m, [0, 0.26, 0], { parent: g }); R.teeth = E.group(g); E.box(0.26, 0.09, 0.08, m, [0.15, -0.6, 0], { parent: R.teeth }); E.box(0.2, 0.09, 0.08, m, [0.12, -0.42, 0], { parent: R.teeth }); R.stub = E.group(g); E.box(0.09, 0.08, 0.08, m, [0.07, -0.58, 0], { parent: R.stub }).rotation.z = 0.4; E.box(0.07, 0.07, 0.08, m, [0.06, -0.42, 0], { parent: R.stub }); }
  R.ball = E.sphere(0.22, "#f4efe4", [0, 0, 0]);
  // ============ karakterler ============
  const K = { shirt: "#d9a441", apron: "#3f5f8a", pants: "#4a4258", hat: "cap", hatCol: "#54708f", moustache: "#8f8a88", glasses: true, skin: "#f0d0b0", seed: 21, build: "stout" };
  const G = { build: "kid", skin: "#fbe6d0", dress: "#c2323c", shirt: "#c2323c", pants: "#fbe6d0", hair: "long", hairCol: "#3a241a", seed: 44 };
  R.K = K; R.G = G; E.actor("kuzey", K); E.actor("gul", G);
  const B = { build: "adult", skin: "#e6bd98", shirt: "#7a4b3a", apron: "#3f5f8a", pants: "#3a3340", hat: "cap", hatCol: "#6b4a30", moustache: "#2b211c", beard: "#2b211c", seed: 9 };
  R.B = B; E.actor("baba", B, { h: 2.45 });
  // ---- 2. sezon eşyaları ----
  { const g = item("ibre"), m = E.mat("#e02a30"); E.box(0.07, 1.7, 0.05, m, [0, -0.6, 0], { parent: g }); E.cone(0.09, 0.26, m, [0, 1.1, 0], { parent: g }); E.cyl(0.17, 0.17, 0.07, m, [0, 0, 0], { parent: g, center: true, rot: [Math.PI / 2, 0, 0], seg: 28 }); E.cyl(0.07, 0.07, 0.09, "#ffe9b8", [0, 0, 0], { parent: g, center: true, rot: [Math.PI / 2, 0, 0] }); }
  { const g = item("lamba"); E.sphere(0.36, E.mat("#fff0b0", { emissive: "#ffc64a", glow: 0.8 }), [0, 0.75, 0], { parent: g }); E.cyl(0.2, 0.16, 0.34, "#8f8a88", [0, 0.16, 0], { parent: g }); for (const x of [-0.09, 0, 0.09]) E.cyl(0.02, 0.02, 0.18, "#e0b04a", [x, 0, 0], { parent: g }); }
  { const g = item("film"); E.cyl(0.3, 0.3, 0.62, "#e0a33c", [0, 0, 0], { parent: g, seg: 28 }); E.cyl(0.33, 0.33, 0.07, "#2b2633", [0, 0.6, 0], { parent: g, seg: 28 }); E.cyl(0.33, 0.33, 0.07, "#2b2633", [0, -0.03, 0], { parent: g, seg: 28 }); E.box(0.5, 0.5, 0.02, "#3a3340", [0.5, 0.06, 0], { parent: g }); }
  { const g = item("bardak"); R.bd = []; for (let i = 0; i < 3; i++) { const b = E.group(g, [(i - 1) * 0.86, 0, 0]); E.cyl(0.33, 0.27, 0.72, ["#f4efe4", "#f4efe4", "#f4efe4"][i], [0, 0, 0], { parent: b, seg: 32 }); E.cyl(0.29, 0.29, 0.02, "#a8481e", [0, 0.715, 0], { parent: b, seg: 32 }); const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 24), E.mat("#f4efe4")); t.position.set(0.38, 0.38, -0.02); E.add(t, b);
      const c = canvasTex(E, 512, 256, () => {}); const p = E.plane(0.52, 0.26, E.flat("#ffffff", { map: c.t, transparent: true, fog: false }), [0, 0.47, 0.345], { parent: b, noink: true, noShadow: true }); R.bd.push({ g: b, c, p }); } }
  { const g = item("izler"); R.iz = []; for (let i = 0; i < 9; i++) { const f = E.group(g, [(i % 2 ? 0.14 : -0.14), 0.012, -i * 0.42]); E.cyl(0.085, 0.085, 0.012, "#1f2c44", [0, 0, -0.08], { parent: f }).scale.z = 1.5; E.cyl(0.065, 0.065, 0.012, "#1f2c44", [0, 0, 0.13], { parent: f }); R.iz.push(f); } }
  { const g = item("kasa"), m = E.mat("#8a6a4a", { map: T.planks("#8a6a4a") }); E.box(1.0, 0.5, 0.62, m, [0, 0, 0], { parent: g }); }
  E.actor("kid", { build: "kid", skin: "#f6dcc0", shirt: "#4f7fb0", pants: "#3b3f52", hat: "cap", hatCol: "#4a6a8a", seed: 21 });
}

const nameCard = (g, w, title, sub, a) => {
  const k = w / 1080, x = (70 - (1 - a) * 600) * k, y = 1390 * k;
  g.save(); g.fillStyle = "rgba(20,14,24,.88)"; g.beginPath(); g.roundRect(x, y, 470 * k, 116 * k, 22 * k); g.fill(); g.fillStyle = "#ffcf4a"; g.fillRect(x, y, 10 * k, 116 * k);
  g.textBaseline = "middle"; g.font = `900 ${50 * k}px CizgiFont, Nunito`; g.fillStyle = "#fff"; g.fillText(title, x + 34 * k, y + 41 * k); g.font = `700 ${31 * k}px CizgiFont, Nunito`; g.fillStyle = "#ffcf4a"; g.fillText(sub, x + 34 * k, y + 86 * k); g.restore();
};
const pill = (g, w, y, txt, size, a = 1, bg = "rgba(20,14,24,.72)", fg = "#ffe9b8") => {
  const k = w / 1080; g.save(); g.globalAlpha = a; g.font = `900 ${size * k}px CizgiFont, Nunito`; const tw = g.measureText(txt).width, pw = tw + size * 1.5 * k, h = size * 1.75 * k;
  g.fillStyle = bg; g.beginPath(); g.roundRect((w - pw) / 2, y * k - h / 2, pw, h, h / 2); g.fill(); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, y * k + 2 * k); g.restore();
};
// ---------- değişen yüzeyler ----------
const once = (slot, key, tex, draw) => { if (R[slot] === key) return; R[slot] = key; draw(tex.c.getContext("2d"), tex.c.width, tex.c.height); tex.t.needsUpdate = true; };
const FT = (px, w = 900) => `${w} ${px}px CizgiFont, Nunito`;
function paperBg(g, w, h, col = "#f6e8c4") { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(150,100,40,.14)"; for (const [x, y, r] of [[0.11, 0.86, 0.11], [0.9, 0.14, 0.13], [0.86, 0.9, 0.07]]) { g.beginPath(); g.arc(x * w, y * h, r * w, 0, 7); g.fill(); } g.textAlign = "center"; g.textBaseline = "middle"; }
/** rows: [[metin, boyut, renk, y], ...] */
export const setNote = (rows) => once("noteKey", JSON.stringify(rows), R.noteC, (g, w, h) => { paperBg(g, w, h); g.strokeStyle = "rgba(90,110,160,.35)"; g.lineWidth = 3; for (let y = 120; y < h - 20; y += 82) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40, y); g.stroke(); } for (const [t, s, c, y] of rows) { g.save(); g.translate(w / 2, y); g.rotate(-0.03); g.fillStyle = c; g.font = FT(s); g.fillText(t, 0, 0); g.restore(); } });
/** lines: [[metin, renk], ...]; son dört satır görünür */
export const setTyped = (lines) => once("tyKey", JSON.stringify(lines), R.tyC, (g, w, h) => { g.fillStyle = "#fbf6e6"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; const L = lines.slice(-4); L.forEach(([t, c], i) => { g.fillStyle = c; let s = 104; g.font = FT(s); while (g.measureText(t).width > w - 70) { s -= 4; g.font = FT(s); } g.fillText(t, w / 2, h - 165 - (L.length - 1 - i) * 150); }); });
export const setBottom = (a, b) => once("botKey", `${a}${b}`, R.botC, (g, w, h) => { g.fillStyle = "#c79a5b"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(90,50,20,.3)"; for (let i = 0; i < 7; i++) g.fillRect(0, i * 68 + 8, w, 4); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; const put = (t, y, r) => { g.save(); g.translate(w / 2, y); g.rotate(r); g.font = FT(180); g.strokeStyle = "#e9c58a"; g.lineWidth = 16; g.strokeText(t, 3, 5); g.fillStyle = "#4a2410"; g.fillText(t, 0, 0); g.restore(); }; if (a) put("KUZEY", 125, -0.03); if (b) put("GÜLŞAH", 330, 0.03); });
/** şipşak kare: o = {table, man, girl, gx, gs, paper} (0..1 belirme) */
export const setPrint = (E, o) => once("prKey", JSON.stringify(o), R.prC, (g, w, h) => {
  g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(50, 50, 700, 730); g.clip(); g.fillStyle = "#3a4442"; g.fillRect(50, 50, 700, 730); g.globalAlpha = o.table; g.fillStyle = "#6f938c"; g.fillRect(50, 50, 700, 730); g.fillStyle = "#65877f"; for (let i = 0; i < 9; i++) g.fillRect(50 + i * 80, 50, 40, 730);
  g.fillStyle = "#8a5a36"; g.fillRect(50, 640, 700, 140); g.fillStyle = "#c79a5b"; g.fillRect(50, 625, 700, 30);
  const ch = (spec, st, x, y, s, a) => { if (a <= 0) return; const c = document.createElement("canvas"); c.width = 700; c.height = 1000; const q = c.getContext("2d"); q.translate(50, 0); E.CAST.drawChar(q, spec, st); g.save(); g.globalAlpha = a; g.drawImage(c, x - 350 * s, y - 975 * s, 700 * s, 1000 * s); g.restore(); };
  const gs = o.gs || 0.55, near = gs > 0.8; if (!near) ch(R.G, { face: "neutral", arms: "hang", look: 0.1 }, o.gx || 610, o.gy || 700, gs, o.girl); ch(R.K, { face: o.kf || "grin", arms: "hang", look: 0 }, o.kx || 350, 960, 0.92, o.man); if (near) ch(R.G, { face: o.gf || "neutral", arms: o.paper ? "hold" : "hang" }, o.gx || 560, o.gy || 1100, gs, o.girl);
  if (o.paper) { g.globalAlpha = o.girl; g.fillStyle = "#f6e8c4"; g.strokeStyle = "#1d1622"; g.lineWidth = 7; g.beginPath(); g.rect((o.gx || 560) - 130, 640, 260, 130); g.fill(); g.stroke(); g.strokeStyle = "#7a7488"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo((o.gx || 560) - 100, 670 + i * 32); g.lineTo((o.gx || 560) + (i === 2 ? 20 : 100), 670 + i * 32); g.stroke(); } }
  g.restore(); });
export const setPhoto = (E, look, blink, face, ga = 1) => once("phKey", `${Math.round(look * 10)}${blink}${face}${Math.round(ga * 20)}`, R.phC, (g) => drawPhoto(E, g, 900, 900, look, blink, face, ga));

/** bardak yazıları: her biri [metin, görünme 0..1, bulanık mı] */
export const setCups = (a) => a.forEach(([t, p, sil], i) => once("cup" + i, `${t}${Math.round(p * 20)}${sil}`, R.bd[i].c, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; g.font = FT(t.length > 6 ? 60 : 104); if (sil) { g.fillStyle = "rgba(60,80,120,.22)"; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(80 + j * 70, h / 2 + 10 * Math.sin(j * 2), 44, 17, 0.2 * j, 0, 7); g.fill(); } } g.fillStyle = i === 1 ? "#b8262e" : "#2c4f7a"; g.fillText(t.slice(0, Math.ceil(t.length * p)), w / 2, h / 2); }));
/** üç kişilik fotoğraf: o = {t, k, g, s, h} (zemin, Kuzey, Gülşah, gölge, hayalet) */
export const setPrint3 = (E, o) => once("prKey", "3" + JSON.stringify(o), R.prC, (g, w, h) => {
  g.globalAlpha = 1; g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(50, 50, 700, 730); g.clip(); g.fillStyle = "#3a4442"; g.fillRect(50, 50, 700, 730); g.globalAlpha = o.t; g.fillStyle = "#6f938c"; g.fillRect(50, 50, 700, 730); g.fillStyle = "#65877f"; for (let i = 0; i < 9; i++) g.fillRect(50 + i * 80, 50, 40, 730);
  g.fillStyle = "#9a6a42"; g.fillRect(50, 560, 700, 220); g.fillStyle = "#7a4a2a"; g.fillRect(50, 548, 700, 14);
  const cv = (spec, st, dark) => { const c = document.createElement("canvas"); c.width = 700; c.height = 1000; const q = c.getContext("2d"); q.translate(50, 0); E.CAST.drawChar(q, spec, st); if (dark) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = dark; q.fillRect(0, 0, 700, 1000); } return c; };
  const at = (c, x, y, s, a) => { if (a <= 0) return; g.globalAlpha = a; g.drawImage(c, x - 350 * s, y - 975 * s, 700 * s, 1000 * s); };
  if (o.s > 0) { const c = cv(R.B, { face: "neutral", arms: "hang" }, "#1a1420"); g.save(); g.globalAlpha = 0.72 * o.s; g.translate(400, 640); g.transform(1, 0, 0.25, -0.24, 0, 0); g.scale(1, -1); g.scale(1, -1); g.drawImage(c, -350 * 0.62, -975 * 0.62, 434, 620); g.restore(); const q = (x, s) => { g.globalAlpha = 0.45 * o.t; g.fillStyle = "#1a1420"; g.beginPath(); g.ellipse(x, 655, s, 14, 0, 0, 7); g.fill(); }; if (o.k) q(205, 70); if (o.g) q(590, 50); }
  at(cv(R.B, { face: "neutral", arms: [[62, -8], [62, -8]] }, "#1a1420"), 400, 645, 0.66, 0.78 * (o.h || 0));
  at(cv(R.K, { face: o.kf || "happy", arms: "hang", look: 0 }), 205, 655, 0.52, o.k); at(cv(R.G, { face: o.gf || "happy", arms: "hang", look: 0 }), 590, 660, 0.52, o.g); g.restore(); });
/** 1996'daki büyük saat: indirilmiş ve büyütülmüş */
export const buyuk = (k, m = 0, h = 0) => { k.old.wc.position.set(0, 1.95, -3.3); k.old.wc.scale.setScalar(1.55); k.old.clock.set(h, m); };
/** saati tutan Demir Usta (kasa üstünde) */
export const tutan = (k, st = {}, x = -0.62, o = {}) => { k.put("kasa", x, 0, -2.75, 0.95); k.A("baba", x, 0.47, -2.72, { face: "determined", arms: [[14, 6], [118 + k.sin(1.1, 1.5), 10]], look: 0.5, ...st }, o); };
export const DON = { L: "night" };
// ---------- yönetmen ----------
export { R, TAU };
const AT = { in: 0, old: OX, out: PX, near: NX }, LG = { in: "interior", old: ["interior", "golden", 0.4], out: "night", near: "interior" };
const ITEMS = ["box", "note", "watch", "radio", "plug", "train", "wheel", "cam", "print", "typer", "mirror", "key", "ball", "ibre", "lamba", "bardak", "film", "izler", "kasa"];
/** shots: [{f, at, c:[pos0, look0, pos1, look1], fov, L, dof, go(k), s:[[kare, efekt, dB]]}] */
export function direct(E, F, shots, ep, end) {
  const X = E.X; let i = 0; while (i < shots.length - 1 && F >= shots[i + 1].f) i++;
  const s = shots[i], n = i + 1 < shots.length ? shots[i + 1].f : end + 70, x0 = AT[s.at], A = [], FX = [];
  for (const q of ITEMS) { R[q].visible = false; R[q].scale.setScalar(1); R[q].rotation.set(0, 0, 0); }
  for (const I of [R.now, R.old]) { I.clock.set(0, 0); I.clock.sec(null); I.ctr.visible = !s.noc; I.pass.visible = true; I.wc.position.set(-0.35, 3.05, -3.4); I.wc.scale.setScalar(1); I.shelf.position.x = 2.55; I.shelf.rotation.y = 0; I.leaf.rotation.y = 0; I.spill.visible = false; I.door.position.x = -2.9; I.wc.rotation.z = 0; I.fix.forEach((g) => { g.visible = false; g.rotation.set(0, 0, 0); g.position.y = 1.18; }); }
  R.lid.position.set(0, 0.62, 0); R.lid.rotation.set(0, 0, 0); R.glow.visible = false; R.cover.rotation.y = 0; R.crack.visible = false; R.outDoor.rotation.y = 0; R.sclock.set(0, 0); R.sign1.visible = true; R.sign2.visible = false; R.sign3.visible = false; R.sign0.visible = false; R.w4.visible = true; R.trainB.rotation.set(0, 0, 0); R.plugM.position.set(-0.45, 0, 0.2); R.teeth.visible = true; R.stub.visible = false; R.dialG.visible = true; R.dialOff.visible = false; R.cone.scale.setScalar(1); R.knob.rotation.z = 0; R.needle.position.x = 0.31; R.crk.visible = true; R.mback.visible = false; R.shards.forEach((m) => { m.visible = false; m.position.set(...m.userData.home, 0); m.rotation.z = 0; }); R.keys.forEach((k) => (k.position.y = k.userData.y)); R.carr.position.x = 0; R.sheet.visible = true;
  const k = { f: F, t: F - s.f, n, E, X, R, now: R.now, old: R.old, flash: 0, ov: null, light: s.L || LG[s.at], grade: null, sh: [0, 0, 0],
    p: (a, b) => X.span(F, a, b), e: (a, b) => X.easeOut(X.span(F, a, b)), b: (a, b) => X.back(X.span(F, a, b)), sm: (a, b) => X.smooth(X.span(F, a, b)), kf: (keys, ez) => X.keyed(F, keys, ez), sin: (d, a = 1) => a * Math.sin(F / d),
    A: (id, x, y, z, st = {}, o = {}) => A.push({ id, pos: [x0 + x, y, z], st: { blink: E.blink(F, id === "gul" ? 5 : 3), ...E.idle(F, id === "gul" ? 5 : 3), ...st }, ...(s.at === "out" && !s.day ? { tint: "#f2d2b4" } : {}), ...o }),
    fx: (kind, x, y, z, size, t = k.t / 30) => size > 0.01 && FX.push({ kind, pos: [x0 + x, y, z], size, t }),
    pop: (kind, x, y, z, size, f0) => F >= f0 && FX.push({ kind, pos: [x0 + x, y, z], size: size * X.back(X.span(F, f0, f0 + 8)) + 0.001, t: kind === "check" ? 1 : 0 }),
    put: (nm, x, y, z, sc = 1, r = [0, 0, 0]) => { const o = R[nm]; o.visible = true; o.position.set(x0 + x, y, z); o.scale.setScalar(sc); o.rotation.set(...r); return o; },
    shake: (f0, a, d = 8) => { const q = E.shake(F, f0, a, d); k.sh = k.sh.map((v, j) => v + q[j]); }, hit: (f0, d = 7, a = 0.8) => { k.flash = Math.max(k.flash, a * Math.max(0, 1 - Math.abs(F - f0) / d)); } };
  s.go(k);
  const c = s.c, off = (p) => [p[0] + x0, p[1], p[2]], cam = E.camAt(F, [{ f: s.f, pos: off(c[0]), look: off(c[1]), fov: s.fov || 42, roll: s.r0 || 0 }, { f: s.ce || n, pos: off(c[2] || c[0]), look: off(c[3] || c[1]), fov: s.fov2 || s.fov || 42, roll: s.r1 || 0 }], { creep: s.creep ?? 0.08 });
  cam.pos = cam.pos.map((v, j) => v + k.sh[j]);
  const overlay = (g, w, h, sc) => { pill(g, w, 235, `GİZEMLİ TAMİRHANE · ${ep}/18`, 34); if (k.ov) k.ov(g, w, h, sc); if (F > end) pill(g, w, 1420, ep < 18 ? `Devamı ${ep + 1}. Bölümde` : "SON", 54, X.span(F, end, end + 8), "#ffcf4a", "#1d1622"); };
  return { cam, light: k.light, dof: { focus: off(s.foc || c[3] || c[1]), amount: s.dof ?? 5 }, actors: A, fx: FX, flash: Math.min(1, k.flash), overlay, grade: k.grade, focusPt: s.fp ? off(s.fp) : off([...(s.foc || c[1])]) };
}
// ---------- sık kullanılan çekim parçaları ----------
/** masada açılan kutudan çıkan eşya; f0: kapak, up(k, p) eşyayı yerleştirir */
export const unbox = (k, f0, up) => { k.put("box", 0, 0, -0.2, 1.25); const o = k.e(f0, f0 + 14); R.lid.position.set(0.95 * o, 0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, o * 0.9)) - 0.35 * o, -0.35 * o); R.lid.rotation.z = -1.5 * o; R.glow.visible = true; k.hit(f0 + 12, 7, 0.3); if (k.f > f0 + 9) up(k, k.b(f0 + 11, f0 + 32)); k.fx("sparkle", 0.5, 1.9, 0.1, 0.45); };
/** kapı önündeki kutu ve kapıdaki Kuzey */
export const doorstep = (k, open0, face = "think") => { R.outDoor.rotation.y = -1.9 * k.e(open0, open0 + 11); k.put("box", 0.1, 0.14, 1.0, 0.85, [0, -0.35, 0]); k.A("kuzey", -0.1, 0.12, k.kf([[open0, -0.7], [open0 + 16, -0.15]]), { face, arms: "think", look: 0.2, headTilt: 6 }); k.fx("sparkle", 0.62, 0.95, 1.3, 0.45); };
export const DOORCAM = [[-0.5, 1.75, 4.5], [0, 1.35, 0], [0.5, 1.25, 3.7], [0.05, 0.95, 0.6]];
export const BOXCAM = [[-0.3, 1.9, 4.4], [0, 0.95, 0], [0, 1.65, 3.2], [0, 1.3, 0]];
export const MED = [[0.5, 2.1, 2.6], [0.03, 1.78, -1.6], [0.3, 2.05, 1.9], [0.03, 1.75, -1.6]];
export const bench = (k, st, x = 0) => k.A("kuzey", x, 0.38, -1.6, st);
export const working = (k) => ({ face: "determined", arms: Math.floor(k.f / 4) % 2 ? [[40, 60], [22, 96]] : [[22, 96], [40, 60]], headTilt: k.sin(3, 4), bob: k.sin(2, 5) });
export const sparks = (k, y = 1.55) => { for (let i = 0; i < 3; i++) { const q = ((k.t) / 11 + i / 3) % 1; k.fx("stars", (i - 1) * 0.3, y + q * 0.4, -0.35, 0.3 + 0.2 * q, q); } };
