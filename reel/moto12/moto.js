// Motosiklet sahnesi (12 teknik): displacement, high poly (LoopSubdivision), normal map, PBR, shadow map,
// ambient occlusion (N8AO), hacimli bulut (takram clouds), hava perspektifi (takram atmosphere),
// hacimli duman (yumuşak billboard yığını), parçacık (yağmur), bloom, renk düzenleme (LUT).
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, LUT3DEffect, LookupTexture, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import FastNoiseLite from 'fastnoise-lite';
import { LoopSubdivision } from 'three-subdivide';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { Ellipsoid, Geodetic, radians, STBNLoader, DataTextureLoader, parseUint8Array } from '@takram/three-geospatial';
import { AerialPerspectiveEffect, PrecomputedTexturesGenerator, getSunDirectionECEF } from '@takram/three-atmosphere';
import { CloudsEffect, CLOUD_SHAPE_TEXTURE_SIZE, CLOUD_SHAPE_DETAIL_TEXTURE_SIZE } from '@takram/three-clouds';

const P = new URLSearchParams(location.search);
const ON = (k) => !(P.get('off') || 'rain').split(',').includes(k);
const EXP = +(P.get('exp') || 6);
const W = +(P.get('w') || 540), H = +(P.get('h') || 960);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = ON('shadow'); renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 1, 1e6);

// Konum: Alpler. Yerel eksenler x=kuzey, y=yukarı, z=doğu (metre).
const origin = new Geodetic(radians(8.0), radians(46.5), 1200).toECEF();
const worldToECEF = new THREE.Matrix4(); Ellipsoid.WGS84.getNorthUpEastFrame(origin, worldToECEF);
const date = new Date('2026-07-01T07:30:00Z');
const sunECEF = getSunDirectionECEF(date, new THREE.Vector3());
const sunLocal = sunECEF.clone().applyMatrix4(new THREE.Matrix4().extractRotation(worldToECEF).invert()).normalize();

const tl = new THREE.TextureLoader();
function pbr(id, rep, opts = {}) {
  const b = `/assets/pbr/${id}/${id}_`, L = (s, srgb) => { const t = tl.load(b + s + '_2k.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshStandardMaterial({ map: L('diff', true), normalMap: ON('normal') ? L('nor_gl') : null, roughnessMap: L('rough'),
    aoMap: L('ao'), displacementMap: ON('disp') ? L('disp') : null, displacementScale: opts.disp || 0, ...opts.m });
}

// Arazi: yüksek segmentli düzlem + gürültüden dağlar
const noise = new FastNoiseLite(7); noise.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2); noise.SetFractalType(FastNoiseLite.FractalType.Ridged); noise.SetFractalOctaves(6); noise.SetFrequency(0.00035);
const SEG = ON('highpoly') ? 400 : 60;
const terr = new THREE.PlaneGeometry(16000, 16000, SEG, SEG); terr.rotateX(-Math.PI / 2);
const pa = terr.attributes.position;
for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); const d = Math.hypot(x, z + 3000);
  const valley = THREE.MathUtils.smoothstep(Math.abs(z - 0.25 * x + 800), 300, 2200);
  pa.setY(i, (noise.GetNoise(x, z) * 0.5 + 0.5) ** 1.6 * 1900 * valley * THREE.MathUtils.smoothstep(d, 1500, 5000)); }
terr.computeVertexNormals(); terr.setAttribute('uv2', terr.attributes.uv);
const rock = pbr(P.get('terr') || 'aerial_grass_rock', 24, { disp: 0 });
const ground = new THREE.Mesh(terr, rock); ground.receiveShadow = ground.castShadow = true; scene.add(ground);

// Ön plan: yol (asfalt, displacement) + yüksek poligon kayalar + metal plaka kutusu
const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 400, 140, 4000 / 10).rotateX(-Math.PI / 2), pbr('asphalt_02', 1, { disp: 0.04 }));
road.material.map.repeat.set(2, 60); for (const k of ['normalMap', 'roughnessMap', 'aoMap', 'displacementMap']) road.material[k]?.repeat.set(2, 60);
road.position.set(0, 0.05, -150); road.receiveShadow = true; scene.add(road);
let rockGeo = new THREE.IcosahedronGeometry(1, 1);
if (ON('highpoly')) rockGeo = LoopSubdivision.modify(rockGeo, 3, { split: false });
const rp = rockGeo.attributes.position; const rn = new FastNoiseLite(3); rn.SetFrequency(1.4);
for (let i = 0; i < rp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(rp, i); v.multiplyScalar(1 + 0.25 * rn.GetNoise(v.x * 3, v.y * 3, v.z * 3)); rp.setXYZ(i, v.x, v.y * 0.7, v.z); }
rockGeo.computeVertexNormals();
const rockM = pbr('rock_face', 1);
for (const [x, z, s] of [[-11, -20, 2.2], [-9, -34, 1.4], [12, -28, 3], [10, -45, 1.8], [-14, -60, 3.5]]) {
  const m = new THREE.Mesh(rockGeo, rockM); m.position.set(x, s * 0.4, z); m.scale.setScalar(s); m.rotation.y = x; m.castShadow = m.receiveShadow = true; scene.add(m); }
const crate = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2, 40, 40, 40), pbr('metal_plate', 1, { disp: 0.02, m: { metalness: 1 } }));
crate.visible = false;
// fener (bloom kaynağı)
const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.8, 0.5).multiplyScalar(40 / EXP) });
for (const x of [-6.5, 6.5]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), lampM); l.position.set(x, 4, -30); scene.add(l);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4), crate.material); pole.position.set(x, 2, -30); pole.castShadow = true; scene.add(pole); }

// Işık: güneş (gölge haritası) + gökyüzü
const sun = new THREE.DirectionalLight(0xfff1dc, 3.2 / EXP); sun.position.copy(sunLocal).multiplyScalar(200).add(new THREE.Vector3(0, 0, -30)); sun.target.position.set(0, 0, -30);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 600 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target, new THREE.HemisphereLight(0xbcd4ff, 0x4a4030, 0.5 / EXP));

// Hacimli duman: yumuşak gürültülü billboard yığını (derinlik testli, yumuşak kenar)
function smokeTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const n = new FastNoiseLite(11); n.SetFrequency(0.05); n.SetFractalType(FastNoiseLite.FractalType.FBm); n.SetFractalOctaves(4);
  const im = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const r = Math.hypot(x - 64, y - 64) / 64; const a = Math.max(0, 1 - r) ** 1.5 * (0.6 + 0.4 * n.GetNoise(x, y)); const i = (y * 128 + x) * 4; im.data.set([200, 200, 205, a * 255], i); }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const smoke = new THREE.Group(); if (ON('smoke')) { const st = smokeTex();
  for (let i = 0; i < 40; i++) { const k = i / 40; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: 0x8a8a90, transparent: true, opacity: 0.35 * (1 - k), depthWrite: false }));
    s.position.set(0.3 + Math.sin(i * 1.7) * k * 0.6 + k * 0.8, 0.35 + k * 1.6, -6.9 + k * 2.2 + Math.cos(i * 2.3) * k * 0.3); s.scale.setScalar(0.15 + k * 1.4); s.material.rotation = i; smoke.add(s); } }
scene.add(smoke);
// Parçacık sistemi: yağmur çizgileri
if (ON('rain')) { const N = 6000, pos = new Float32Array(N * 6); let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const x = (rnd() - .5) * 60, y = rnd() * 30, z = -rnd() * 70; pos.set([x, y, z, x + 0.08, y - 0.9, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcfd8e6, transparent: true, opacity: 0.35 }))); }

renderer.toneMappingExposure = EXP;
// Gerçek motosiklet modeli: "Classic Motorcycle" by MoraAzul (CC BY 4.0, Objaverse)
const env = await new RGBELoader().loadAsync('/mars3d/assets/ph/camdeboo_road_4k.hdr');
env.mapping = THREE.EquirectangularReflectionMapping; scene.environment = env; scene.environmentIntensity = 0.7 / EXP;
const gl = await new GLTFLoader().loadAsync('/mars3d/assets/models/classic_moto.glb');
const real = gl.scene; const bb = new THREE.Box3().setFromObject(real), sz = bb.getSize(new THREE.Vector3());
if (sz.x > sz.z) real.rotation.y = Math.PI / 2;
const bike = new THREE.Group(); bike.add(real); const b2 = new THREE.Box3().setFromObject(bike), s2 = b2.getSize(new THREE.Vector3());
bike.scale.setScalar(2.05 / Math.max(s2.x, s2.z)); const c2 = b2.getCenter(new THREE.Vector3()); real.position.set(-c2.x, -b2.min.y, -c2.z);
real.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
bike.position.set(0.6, 0.06, -8); bike.rotation.y = +(P.get('yaw') || 0); scene.add(bike);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.85).multiplyScalar(60 / EXP) }));
head.position.set(0.6, +(P.get('hy') || 0.95), -9.0 + +(P.get('hz') || 0)); if (P.get('head') === '1') scene.add(head);
const cp = (P.get('cam') || '3.0,1.05,-4.6,0.3,0.9,-8.6').split(',').map(Number);
camera.fov = 40; camera.updateProjectionMatrix(); camera.position.set(cp[0], cp[1], cp[2]); camera.lookAt(cp[3], cp[4], cp[5]);

// Post: AO → bulut → hava perspektifi (+gökyüzü) → bloom + LUT + ton eşleme + SMAA
const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
composer.addPass(new RenderPass(scene, camera));
if (ON('ao')) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.6; ao.configuration.distanceFalloff = 1; ao.configuration.intensity = 3; composer.addPass(ao); }
const gen = new PrecomputedTexturesGenerator(renderer); await gen.update();
const aerial = new AerialPerspectiveEffect(camera, { sky: true, sun: true, ...gen.textures }); aerial.worldToECEFMatrix.copy(worldToECEF); aerial.sunDirection.copy(sunECEF);
if (!ON('aerial')) { aerial.transmittance = false; aerial.inscatter = false; }
let clouds = null;
if (ON('clouds')) {
  clouds = new CloudsEffect(camera); Object.assign(clouds, gen.textures); clouds.worldToECEFMatrix.copy(worldToECEF); clouds.sunDirection.copy(sunECEF);
  clouds.temporalUpscale = false; clouds.qualityPreset = 'medium'; clouds.coverage = 0.5;
  clouds.localWeatherTexture = tl.load('/node_modules/@takram/three-clouds/assets/local_weather.png', (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; });
  const d3 = (u, n) => new DataTextureLoader(THREE.Data3DTexture, parseUint8Array, { width: n, height: n, depth: n, format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace }).load(u);
  clouds.shapeTexture = d3('/node_modules/@takram/three-clouds/assets/shape.bin', CLOUD_SHAPE_TEXTURE_SIZE);
  clouds.shapeDetailTexture = d3('/node_modules/@takram/three-clouds/assets/shape_detail.bin', CLOUD_SHAPE_DETAIL_TEXTURE_SIZE);
  clouds.turbulenceTexture = tl.load('/node_modules/@takram/three-clouds/assets/turbulence.png', (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; });
  clouds.stbnTexture = new STBNLoader().load('/assets/takram/stbn.bin');
  const sync = () => { aerial.overlay = clouds.atmosphereOverlay; aerial.shadow = clouds.atmosphereShadow; aerial.shadowLength = clouds.atmosphereShadowLength; };
  clouds.events.addEventListener('change', sync); sync();
  composer.addPass(new EffectPass(camera, clouds));
}
composer.addPass(new EffectPass(camera, aerial));
const fx = [];
if (ON('bloom')) fx.push(new BloomEffect({ intensity: 1.2, luminanceThreshold: 1.0, mipmapBlur: true, radius: 0.7 }));
fx.push(new ToneMappingEffect({ mode: ToneMappingMode.AGX }));
if (ON('grade')) { const lut = LookupTexture.createNeutral(32); const d = lut.image.data; // teal-orange
  for (let i = 0; i < d.length; i += 4) { let r = d[i], g = d[i + 1], b = d[i + 2]; if (d.BYTES_PER_ELEMENT === 1) { r /= 255; g /= 255; b /= 255; }
    const l = 0.3 * r + 0.59 * g + 0.11 * b; const sh = 1 - l, hi = l; r += 0.06 * hi - 0.03 * sh; g += 0.01 * hi + 0.01 * sh; b += -0.05 * hi + 0.06 * sh;
    const c = (x) => Math.min(1, Math.max(0, (x - 0.5) * 1.12 + 0.5)); r = c(r); g = c(g); b = c(b);
    if (d.BYTES_PER_ELEMENT === 1) { r *= 255; g *= 255; b *= 255; } d[i] = r; d[i + 1] = g; d[i + 2] = b; }
  lut.needsUpdate = true; fx.push(new LUT3DEffect(lut)); }
fx.push(new SMAAEffect());
composer.addPass(new EffectPass(camera, ...fx));

await Promise.race([new Promise((r) => THREE.DefaultLoadingManager.onLoad = r), new Promise((r) => setTimeout(r, 60000))]);
window.renderFrames = async (n = 8) => { for (let i = 0; i < n; i++) composer.render(1 / 30); return true; };
window.ready = true;
