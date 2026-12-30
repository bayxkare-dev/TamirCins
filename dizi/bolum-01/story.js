// Gizemli Tamirhane · 1. Bölüm: Gece Yarısı Paketi (cizgi-short kiti ile)
export const meta = { fps: 30, tail: 1.95 };
const SHOTS = [[0, "hook"], [88, "intro"], [141, "skills"], [197, "midnight"], [249, "knock"], [277, "nobody"], [323, "box"], [379, "watch"], [456, "note"],
  [533, "laugh"], [583, "repair"], [630, "fixed"], [674, "back"], [728, "worry"], [766, "lid"], [797, "freeze"], [821, "photo"], [917, "girl"]];
const shotAt = (f) => { let i = 0; while (i < SHOTS.length - 1 && f >= SHOTS[i + 1][0]) i++; return { name: SHOTS[i][1], t: f - SHOTS[i][0] }; };
const PX = 200, NX = 400;   // dış sahne, yakın plan masası
const R = {};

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
  return { g, set: (h, mn) => { hh.rotation.z = -h; mm.rotation.z = -mn; } };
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
function drawPhoto(E, g, w, h, look, blink, face) {
  g.save(); g.filter = "sepia(0.62) saturate(0.85)";
  g.fillStyle = "#b99b6b"; g.fillRect(0, 0, w, h); g.fillStyle = "#8f7448"; g.fillRect(0, h * 0.8, w, h * 0.2);
  g.fillStyle = "#a58656"; for (let i = 0; i < 9; i++) g.fillRect(i * w / 9, 0, 4, h * 0.8);
  g.fillStyle = "#7a5c36"; g.fillRect(w * 0.1, h * 0.17, w * 0.8, h * 0.1); g.fillStyle = "#f0deb0"; g.font = `900 ${h * 0.075}px CizgiFont, Nunito`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TAMİRHANE", w / 2, h * 0.222);
  const ch = (x, spec, st) => { g.save(); g.translate(x - 300 * 0.86, h * 0.98 - 975 * 0.86); g.scale(0.86, 0.86); E.CAST.drawChar(g, spec, st); g.restore(); };
  ch(w * 0.69, { build: "kid", skin: "#f6dcc0", shirt: "#4f7fb0", pants: "#3b3f52", hat: "cap", hatCol: "#4a6a8a", apron: "#6b8f9a", seed: 21 }, { face: "grin", arms: "hip", look: 0.2 });
  g.restore(); g.save(); g.filter = "sepia(0.25)";
  ch(w * 0.31, { build: "kid", skin: "#fbf5ea", dress: "#c2323c", shirt: "#c2323c", pants: "#fbf5ea", hair: "long", hairCol: "#3a241a", seed: 44 }, { face, arms: "hang", look, blink });
  g.restore();
}

export function build(E) {
  const { S, T, THREE } = E;
  const dialT = canvasTex(E, 768, 768, dial).t, dm = E.mat("#ffffff", { map: dialT }), gold = E.mat("#e0b04a"), goldD = E.mat("#b98a2e");
  // ============ tamirhane içi (0,0,0) ============
  S.room({ w: 9, d: 7, h: 4.2, wall: T.wallpaper("#5f8a86", "#56807c", "stripe"), floor: T.planks("#9a6a42"), window: false, door: false });
  R.inDoor = S.door(-2.9, -3.44, { col: "#a8503a" });
  // dolap (7. bölümün gizli kapısı bunun arkasında)
  const sh = E.group(null, [2.55, 0, -3.15]), wd = E.mat("#7a4a2a", { map: T.wood("#7a4a2a") });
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
  const wc = E.group(null, [-0.35, 3.05, -3.4]); E.cyl(0.62, 0.62, 0.12, E.mat("#5a3420"), [0, 0, 0], { parent: wc, center: true, rot: [Math.PI / 2, 0, 0], seg: 40 }); clock(E, wc, 0.53, dm, 0.07).set(0, 0);
  // alet panosu
  const pb = E.group(null, [-0.35, 1.45, -3.42]); E.box(2.5, 0.95, 0.05, E.mat("#c79a5b", { map: T.planks("#c79a5b", 4) }), [0, 0, 0], { parent: pb });
  for (let i = 0; i < 6; i++) { const x = -1.0 + i * 0.4; E.box(0.07, 0.36, 0.05, cols[i], [x, 0.12, 0.05], { parent: pb }); E.box(i % 2 ? 0.05 : 0.2, 0.26, 0.05, "#9aa3b2", [x, 0.5, 0.05], { parent: pb }); }
  // tezgâh
  S.counter(0, -0.7, { w: 4.6, col: "#8a5a36", top: "#c79a5b" }); S.hangLamp(0.1, 4.1, -0.9, { col: "#c2543f", i: 7 });
  R.fix = [];
  { // tezgâhtaki tamir edilmiş eşyalar
    const at = (x, z) => { const g = E.group(null, [x, 1.18, z]); R.fix.push(g); return g; };
    mantel(E, at(-1.12, -0.75), [0, 0, 0], "#7a4a2a", dm, 2, 1.35); miniClock(E, at(-0.62, -0.5), [0, 0.29, 0], 0.25, "#c2543f", dm, 10, true);
    const c = at(0.66, -0.5); hourglass(E, c, [0, 0, 0], "#3f7a5a", 1.15); mantel(E, at(1.12, -0.75), [0, 0, 0], "#3f7a9a", dm, 4, 1.35);
  }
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
  E.label(T.sign("KUZEY SAAT", { bg: "#2f4a3a", fg: "#ffe9b8", border: "#e0b04a", size: 128 }), 2.7, 0.8, [0, 3.42, 0.27], { parent: st });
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
  // ============ karakterler ============
  E.actor("kuzey", { shirt: "#d9a441", apron: "#3f5f8a", pants: "#4a4258", hat: "cap", hatCol: "#54708f", moustache: "#8f8a88", glasses: true, skin: "#f0d0b0", seed: 21, build: "stout" });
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
function setNote(f) {
  const a = f >= 470, b = f >= 492, key = `${a}${b}`; if (key === R.noteKey) return; R.noteKey = key;
  const g = R.noteC.c.getContext("2d"); g.fillStyle = "#f6e8c4"; g.fillRect(0, 0, 800, 560); g.fillStyle = "rgba(150,100,40,.16)"; for (const [x, y, r] of [[90, 480, 90], [720, 80, 110], [690, 500, 60]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(90,110,160,.35)"; g.lineWidth = 3; for (let y = 120; y < 540; y += 82) { g.beginPath(); g.moveTo(40, y); g.lineTo(760, y); g.stroke(); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2a2440"; g.save(); g.translate(400, 190); g.rotate(-0.035); g.font = "900 128px CizgiFont, Nunito"; if (a) g.fillText("Tamir et.", 0, 0); g.restore();
  g.save(); g.translate(400, 370); g.rotate(-0.03); g.fillStyle = "#b8262e"; g.font = "900 88px CizgiFont, Nunito"; if (b) g.fillText("Dokuz günün var.", 0, 0); g.restore(); R.noteC.t.needsUpdate = true;
}
function setPhoto(E, look, blink, face) { const key = `${Math.round(look * 10)}${blink}${face}`; if (key === R.phKey) return; R.phKey = key; const g = R.phC.c.getContext("2d"); drawPhoto(E, g, 900, 900, look, blink, face); R.phC.t.needsUpdate = true; }

// Zaman eşlemesi: [yeni ses karesi, sahne karesi]. Sahneler kelimelere bu tabloyla oturur.
const MAP = [[0, 0], [40.8, 39.0], [97.8, 90.0], [140.4, 142.8], [195.6, 198.6], [267.6, 278.4], [315.6, 324.6], [380.4, 380.4], [456.0, 457.8], [512.4, 494.4], [547.8, 534.0], [613.8, 583.8], [690.0, 676.2], [777.0, 768.0], [828.6, 820.8], [919.2, 918.6], [982.2, 981.0], [1132.2, 1131.0]];
const warp = (f) => { let i = 0; while (i < MAP.length - 2 && f > MAP[i + 1][0]) i++; const [a, b] = MAP[i], [c, d] = MAP[i + 1]; return b + ((f - a) * (d - b)) / (c - a); };

export function frame(realF, E) {
  const f = warp(realF);
  const X = E.X, { name, t } = shotAt(f), A = [], FX = [], TAU = Math.PI * 2;
  const st = (o = {}) => ({ blink: E.blink(f, 3), ...E.idle(f, 3), ...o });
  let cam, light = "interior", dof = { focus: 4, amount: 0 }, flash = 0, focusPt = null, fade = 1, ov = null;
  const shk = (f0, a, d) => { const s = E.shake(f, f0, a, d); cam.pos = cam.pos.map((v, i) => v + s[i]); };
  // varsayılanlar
  R.box.visible = false; R.box.scale.setScalar(1); R.box.rotation.set(0, 0, 0); R.lid.position.set(0, 0.62, 0); R.lid.rotation.set(0, 0, 0); R.glow.visible = false; R.note.visible = false; R.watch.visible = false; R.watch.rotation.set(0, 0, 0); R.watch.scale.setScalar(1);
  R.cover.rotation.y = 0; R.crack.visible = false; R.outDoor.rotation.y = 0; R.sclock.set(0, 0); R.inDoor.rotation.set(0, 0, 0); R.inDoor.position.x = -2.9; R.fix.forEach((g) => { g.position.y = 1.18; g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.visible = name === "intro" || name === "skills"; });
  R.wc.set(TAU * 0.86, TAU * 0.16); setPhoto(E, 0, 0, "neutral");
  // saat açıları (dakika turu): 634'ten sonra ileri, 690'dan sonra geri
  const fwd = Math.max(0, f - 634) / 30 * 0.12, bt = Math.max(0, f - 690) / 30, turns = 0.16 + Math.min(fwd, (690 - 634) / 30 * 0.12) - (0.35 * bt + 0.55 * bt * bt);
  const run = () => R.wc.set(TAU * (0.86 + turns / 6), TAU * turns);

  switch (name) {
    case "hook": {
      light = "night"; R.outDoor.rotation.y = -1.9;
      const j = f % 26 < 9 ? 1 : 0, hop = j * Math.abs(Math.sin(f * 1.05)) * 0.07;
      R.box.visible = true; R.box.position.set(PX + 0.1, 0.14 + hop, 0.95); R.box.scale.setScalar(0.85); R.box.rotation.set(0, -0.3, j * Math.sin(f * 1.3) * 0.06); R.lid.position.y = 0.62 + j * 0.09 * Math.abs(Math.sin(f * 1.6)); R.glow.visible = true;
      A.push({ id: "kuzey", pos: [PX - 0.05, 0.12, -0.25], st: st({ face: f < 40 ? "shock" : "scared", arms: f < 40 ? "up" : "shrug", look: 0 }) });
      cam = E.camAt(f, [{ f: 0, pos: [PX + 0.75, 1.55, 4.9], look: [PX, 1.12, 0], fov: 40 }, { f: 88, pos: [PX + 0.35, 1.35, 3.7], look: [PX, 1.1, 0], fov: 40 }]);
      FX.push({ kind: "sparkle", pos: [PX + 0.62, 1.0, 1.1], size: 0.55, t: t / 30 }, { kind: "sparkle", pos: [PX - 0.45, 0.85, 1.2], size: 0.45, t: t / 30 + 0.5 });
      dof = { focus: [PX, 1.2, 0.3], amount: 8 }; focusPt = [PX, 0, 0]; break;
    }
    case "intro": {
      A.push({ id: "kuzey", pos: [0, 0.38, -1.6], st: st({ face: "smug", arms: "cross", look: 0.1 }) });
      cam = E.camAt(f, [{ f: 88, pos: [-0.9, 2.1, 3.7], look: [-0.05, 1.9, -1.8], fov: 42 }, { f: 141, pos: [-0.3, 2.05, 2.5], look: [-0.02, 1.95, -1.8], fov: 42 }]);
      dof = { focus: [0, 1.7, -1.4], amount: 4 }; ov = (g, w) => nameCard(g, w, "Kuzey Usta", "Saat tamircisi", X.easeOut(X.span(f, 99, 110))); break;
    }
    case "skills": {
      A.push({ id: "kuzey", pos: [0.0, 0.38, -1.6], st: st({ face: f > 172 ? "laugh" : "determined", arms: f > 172 ? "cheer" : "hold", look: Math.sin(t / 6) }) });
      R.fix.forEach((g, i) => { const f0 = 145 + i * 9, p = X.span(f, f0, f0 + 14); g.position.y = 1.18 + 0.38 * Math.sin(Math.PI * p) + (f > f0 + 14 ? 0.035 * Math.abs(Math.sin(f / 5 + i)) : 0); g.rotation.z = 0.25 * Math.sin(p * TAU); if (f > f0 && f < f0 + 26) FX.push({ kind: "sparkle", pos: [g.position.x + 0.2, 2.0, -0.3], size: 0.4, t: (f - f0) / 26 }); });
      cam = E.camAt(f, [{ f: 141, pos: [-1.3, 2.3, 3.0], look: [-0.35, 1.72, -1], fov: 46 }, { f: 196, pos: [0.9, 2.25, 3.5], look: [0.12, 1.75, -1], fov: 46 }]);
      dof = { focus: [0, 1.4, -0.8], amount: 4 }; break;
    }
    case "midnight": {
      light = "night"; const tick = X.back(X.span(f, 231, 236)); R.sclock.set(-TAU / 12 / 60 * (1 - tick), -TAU / 60 * (1 - tick));
      cam = E.camAt(f, [{ f: 197, pos: [PX + 0.2, 2.2, 9.3], look: [PX + 0.5, 3.0, 0], fov: 46 }, { f: 249, pos: [PX + 1.2, 3.2, 6.1], look: [PX + 1.62, 3.3, 2.9], fov: 42 }]);
      dof = { focus: [PX + 1.7, 3.55, 3], amount: 6 }; focusPt = [PX, 0, 2]; shk(236, 0.04, 6); if (f >= 236) FX.push({ kind: "lines", pos: [PX + 1.2, 4.2, 3.2], size: 0.4, t: 0 }); break;
    }
    case "knock": {
      const k = [251, 258, 265].reduce((s, q) => s + (f >= q && f < q + 4 ? 1 : 0), 0); R.inDoor.position.x = -2.9 + k * 0.05 * (f % 2 ? 1 : -1);
      A.push({ id: "kuzey", pos: [-1.3, 0.38, -1.9], st: st({ face: f < 254 ? "neutral" : "shock", arms: f < 254 ? "hang" : "up", look: -0.9, bob: f < 254 ? 0 : -14 * X.back(X.span(f, 254, 260)) }) });
      cam = E.camAt(f, [{ f: 249, pos: [-1.6, 2.0, 2.2], look: [-1.95, 1.7, -3], fov: 46 }, { f: 277, pos: [-1.7, 1.95, 1.7], look: [-2.0, 1.72, -3], fov: 45 }]); shk(251, 0.05, 6); shk(258, 0.05, 6);
      if (k) FX.push({ kind: "lines", pos: [-2.25, 2.45, -3.0], size: 0.6, t: 0 }); FX.push({ kind: "exclaim", pos: [-0.95, 3.0, -1.7], size: 0.55 * X.back(X.span(f, 254, 261)) + 0.001 }); dof = { focus: [-1.6, 1.6, -2.2], amount: 3 }; break;
    }
    case "nobody": {
      light = "night"; R.outDoor.rotation.y = -1.9 * X.easeOut(X.span(f, 277, 288));
      const lk = X.keyed(f, [[290, 0], [297, -1], [306, -1], [313, 1], [322, 1]]);
      A.push({ id: "kuzey", pos: [PX, 0.12, X.keyed(f, [[277, -0.7], [292, 0.1]])], st: st({ face: "think", arms: f > 300 ? "shrug" : "hang", look: lk, headTilt: lk * 7 }) });
      cam = E.camAt(f, [{ f: 277, pos: [PX - 0.6, 1.9, 5.6], look: [PX, 1.55, 0], fov: 42 }, { f: 323, pos: [PX - 0.25, 1.8, 4.5], look: [PX, 1.55, 0], fov: 42 }]);
      if (f > 299) FX.push({ kind: "question", pos: [PX + 0.5, 2.62, 0.35], size: 0.5 * X.back(X.span(f, 299, 307)) + 0.001 }); dof = { focus: [PX, 1.5, 0], amount: 4 }; focusPt = [PX, 0, 0]; break;
    }
    case "box": {
      light = "night"; R.outDoor.rotation.y = -1.9; const p = X.back(X.span(f, 351, 360));
      R.box.visible = true; R.box.position.set(PX + 0.1, 0.14, 1.0); R.box.rotation.y = -0.35; R.box.scale.setScalar(0.85 + 0.06 * Math.sin(Math.PI * X.span(f, 351, 362)));
      A.push({ id: "kuzey", pos: [PX - 0.1, 0.12, -0.15], st: st({ face: "wow", arms: "think", look: 0.2, headTilt: 6 }) });
      cam = E.camAt(f, [{ f: 323, pos: [PX - 0.5, 1.75, 4.3], look: [PX, 1.35, 0], fov: 42 }, { f: 362, pos: [PX + 0.55, 1.15, 3.6], look: [PX + 0.05, 0.85, 0.7], fov: 42 }, { f: 379, pos: [PX + 0.55, 1.1, 3.4], look: [PX + 0.05, 0.82, 0.7], fov: 42 }]);
      FX.push({ kind: "sparkle", pos: [PX + 0.62, 0.95, 1.3], size: 0.45 * p + 0.001, t: t / 30 }); dof = { focus: [PX, 0.6, 1], amount: 7 }; focusPt = [PX, 0, 0]; break;
    }
    case "watch": {
      R.box.visible = true; R.box.position.set(NX, 0, -0.2); R.box.scale.setScalar(1.25); const o = X.easeOut(X.span(f, 381, 396)); R.lid.position.set(0.95 * o, 0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, o * 0.9)) - 0.35 * o, -0.35 * o); R.lid.rotation.z = -1.5 * o; R.glow.visible = true;
      const up = X.back(X.span(f, 394, 414)); R.watch.visible = f > 390; R.watch.scale.setScalar(0.72); R.watch.position.set(NX, 0.35 + 1.18 * up, 0.0); R.watch.rotation.set(0, 0.5 * Math.sin((f - 400) / 16) * (1 - X.span(f, 420, 440)), 0.12 * Math.sin(f / 9)); R.wc.set(TAU * 0.86, TAU * 0.47 + 0.06 * Math.sin(f / 3)); R.crack.visible = true;
      cam = E.camAt(f, [{ f: 379, pos: [NX - 0.3, 1.9, 4.4], look: [NX, 0.95, 0], fov: 42 }, { f: 415, pos: [NX, 1.8, 3.9], look: [NX, 1.25, 0], fov: 42 }, { f: 456, pos: [NX, 1.6, 2.5], look: [NX, 1.42, 0], fov: 40 }]);
      flash = 0.3 * Math.max(0, 1 - Math.abs(f - 394) / 7); FX.push({ kind: "sparkle", pos: [NX + 0.55, 1.95, 0.1], size: 0.5, t: t / 30 }); dof = { focus: [NX, 1.4, 0], amount: 6 }; break;
    }
    case "note": {
      setNote(f); const p = X.back(X.span(f, 456, 468)); R.note.visible = true; R.note.position.set(NX, 0.3 + 1.2 * p + 0.02 * Math.sin(f / 10), 0); R.note.scale.setScalar(0.8); R.note.rotation.set(-0.08, 0.05 * Math.sin(f / 14), 0.45 * (1 - p) + 0.03);
      cam = E.camAt(f, [{ f: 456, pos: [NX, 1.55, 3.7], look: [NX, 1.3, 0], fov: 42 }, { f: 492, pos: [NX, 1.55, 3.45], look: [NX, 1.3, 0], fov: 42 }, { f: 533, pos: [NX, 1.5, 3.1], look: [NX, 1.32, 0], fov: 42 }]);
      shk(470, 0.03, 6); shk(492, 0.06, 9); light = ["interior", "dramatic", 0.7 * X.span(f, 490, 510)]; dof = { focus: [NX, 1.5, 0], amount: 7 }; break;
    }
    case "laugh": {
      const l = f > 545; A.push({ id: "kuzey", pos: [0, 0.38, -1.6], st: st({ face: l ? "laugh" : "smug", arms: "holdR", look: 0.2, bob: l ? 12 * Math.abs(Math.sin(f / 3.2)) : 0, headTilt: l ? 6 * Math.sin(f / 5) : 0, prop: { kind: "paper", hand: "r" } }) });
      cam = E.camAt(f, [{ f: 533, pos: [0.5, 2.1, 2.4], look: [0.03, 1.78, -1.6], fov: 42 }, { f: 583, pos: [0.3, 2.05, 1.8], look: [0.03, 1.74, -1.6], fov: 42 }]); dof = { focus: [0, 1.7, -1.5], amount: 5 }; break;
    }
    case "repair": {
      R.watch.visible = true; R.watch.scale.setScalar(0.34); R.watch.position.set(0, 1.42 + 0.02 * Math.sin(f / 2), -0.65); R.watch.rotation.z = 0.12 * Math.sin(f / 4); R.crack.visible = f < 612;
      A.push({ id: "kuzey", pos: [0, 0.38, -1.6], st: st({ face: "determined", arms: Math.floor(f / 4) % 2 ? [[40, 60], [22, 96]] : [[22, 96], [40, 60]], look: 0, headTilt: 4 * Math.sin(f / 3), bob: 5 * Math.sin(f / 2) }) });
      for (let i = 0; i < 3; i++) { const q = ((f - 583) / 11 + i / 3) % 1; FX.push({ kind: "stars", pos: [(i - 1) * 0.3, 1.5 + q * 0.4, -0.4], size: 0.3 + 0.2 * q, t: q }); }
      cam = E.camAt(f, [{ f: 583, pos: [-0.7, 2.15, 2.4], look: [0, 1.85, -1.2], fov: 42 }, { f: 630, pos: [0.4, 2.1, 1.9], look: [0, 1.82, -1.2], fov: 42 }]); dof = { focus: [0, 1.55, -0.8], amount: 4 }; break;
    }
    case "fixed": {
      run(); R.watch.visible = true; R.watch.position.set(NX, 1.35, 0); R.watch.rotation.set(0, 0.35 * (1 - X.easeOut(X.span(f, 630, 646))), 0.03 * Math.sin(f / 8));
      cam = E.camAt(f, [{ f: 630, pos: [NX + 0.2, 1.5, 3.7], look: [NX, 1.42, 0], fov: 40 }, { f: 674, pos: [NX, 1.45, 2.9], look: [NX, 1.42, 0], fov: 40 }]);
      FX.push({ kind: "check", pos: [NX + 0.36, 1.98, 0.35], size: 0.42 * X.back(X.span(f, 640, 648)) + 0.001, t: 1 }, { kind: "sparkle", pos: [NX - 0.6, 1.85, 0.3], size: 0.5, t: t / 30 }); dof = { focus: [NX, 1.4, 0], amount: 6 }; break;
    }
    case "back": {
      run(); R.watch.visible = true; R.watch.position.set(NX, 1.35, 0); const s = X.span(f, 694, 728); R.watch.rotation.z = 0.05 * s * Math.sin(f * 1.4);
      cam = E.camAt(f, [{ f: 674, pos: [NX, 1.45, 2.9], look: [NX, 1.42, 0], fov: 40 }, { f: 728, pos: [NX, 1.42, 2.15], look: [NX, 1.4, 0], fov: 40, roll: 0.14 }]);
      light = ["interior", "dramatic", X.span(f, 688, 706)]; if (f > 694) FX.push({ kind: "exclaim", pos: [NX + 0.5, 2.0, 0.3], size: 0.45 * X.back(X.span(f, 694, 702)), t: 0 }); dof = { focus: [NX, 1.4, 0], amount: 7 }; break;
    }
    case "worry": {
      run(); light = "dramatic"; R.watch.visible = true; R.watch.scale.setScalar(0.38); R.watch.position.set(0.4, 1.62 + 0.03 * Math.sin(f / 5), -0.6); R.watch.rotation.set(0, 0.2, 0.08 * Math.sin(f));
      A.push({ id: "kuzey", pos: [-0.24, 0.38, -1.6], st: st({ face: "nervous", arms: "shrug", look: 0.7, sweat: true }) }); FX.push({ kind: "question", pos: [-0.62, 2.95, -1.4], size: 0.42 * X.back(X.span(f, 733, 741)) + 0.001 });
      cam = E.camAt(f, [{ f: 728, pos: [0.4, 2.1, 2.4], look: [0.02, 1.95, -1.5], fov: 42 }, { f: 766, pos: [0.25, 2.05, 1.9], look: [0.02, 1.95, -1.5], fov: 42 }]); dof = { focus: [0, 1.6, -1.2], amount: 5 }; break;
    }
    case "lid": {
      light = "dramatic"; R.watch.visible = true; R.watch.position.set(NX, 1.35, 0); R.watch.rotation.y = Math.PI * (0.4 + 0.6 * X.easeOut(X.span(f, 764, 777))); const o = X.smooth(X.span(f, 780, 800)); R.cover.rotation.y = -1.9 * o;
      cam = E.camAt(f, [{ f: 766, pos: [NX, 1.45, 2.9], look: [NX, 1.42, 0], fov: 40 }, { f: 797, pos: [NX + 0.1, 1.42, 2.5], look: [NX, 1.38, 0], fov: 40 }]); flash = 0.97 * X.smooth(X.span(f, 782, 791)); dof = { focus: [NX, 1.4, 0], amount: 6 }; break;
    }
    case "freeze": {
      light = "dramatic"; flash = 0.95 * (1 - X.span(f, 797, 803)); const fr = f >= 807;
      A.push({ id: "kuzey", pos: [0, 0.38, -1.6], tint: fr ? "#a9c8ff" : undefined, st: { face: "shock", arms: "up", look: 0, bob: fr ? 0 : 5 * Math.sin(f) } });
      cam = E.camAt(f, [{ f: 797, pos: [0, 2.1, 1.9], look: [0, 1.75, -1.6], fov: 42 }, { f: 821, pos: [0, 2.15, 0.9], look: [0, 1.7, -1.6], fov: 42 }]); shk(807, 0.05, 7); if (fr) FX.push({ kind: "exclaim", pos: [0.5, 3.0, -1.3], size: 0.5 * X.back(X.span(f, 807, 813)) + 0.001 }); dof = { focus: [0, 1.8, -1.6], amount: 7 }; break;
    }
    case "photo": case "girl": {
      const end = f >= 988; setPhoto(E, end ? 0 : f >= 917 ? 0.3 : 0, E.blink(f, 5) || (f >= 984 && f < 989) ? 1 : 0, f >= 988 ? "happy" : "neutral");
      light = ["dramatic", "night", 0.5 * X.span(f, 917, 960)]; R.watch.visible = true; R.watch.position.set(NX, 1.35, 0); R.watch.rotation.set(0, Math.PI + 0.03 * Math.sin(f / 17), 0.015 * Math.sin(f / 11)); R.cover.rotation.y = -1.9;
      cam = E.camAt(f, [{ f: 821, pos: [NX + 0.16, 1.42, 1.75], look: [NX + 0.16, 1.32, 0], fov: 32 }, { f: 911, pos: [NX + 0.17, 1.38, 1.3], look: [NX + 0.17, 1.28, 0], fov: 30 }, { f: 944, pos: [NX - 0.17, 1.38, 1.25], look: [NX - 0.17, 1.29, 0], fov: 30 }, { f: 1026, pos: [NX - 0.17, 1.38, 1.08], look: [NX - 0.17, 1.31, 0], fov: 30 }], { creep: 0.03 });
      flash = 0.7 * Math.max(0, 1 - t / 7) * (name === "photo" ? 1 : 0); dof = { focus: [NX, 1.35, 0.1], amount: 2 }; shk(988, 0.02, 8);
      if (f >= 984) ov = (g, w) => pill(g, w, 1420, "Devamı 2. Bölümde", 54, X.span(f, 984, 992), "#ffcf4a", "#1d1622"); break;
    }
  }
  const overlay = (g, w, h, s) => { pill(g, w, 235, "GİZEMLİ TAMİRHANE · 1/9", 34); if (ov) ov(g, w, h, s); };
  return { cam, light, dof, actors: ["hook", "nobody", "box"].includes(name) ? A.map((a) => ({ ...a, tint: "#f2d2b4" })) : A, fx: FX, flash, fade, overlay, focusPt };
}
