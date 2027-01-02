// sunset.js: Shorts 59 (marş basıyor, çalışmıyor). A country road at sunset, built with the new tool set:
//  - atmospheric scattering sky (three/addons Sky, Preetham) + an environment map baked from it
//  - procedural ground and hill textures (fastnoise-lite) and displaced hills (procedural terrain)
//  - fractal roadside trees (@dgreenheck/ez-tree, fixed seeds)
//  - deterministic particle systems: spark at the plug, fuel drops in the hose, exhaust puffs (pure functions of t)
//  - bloom on the sun and the spark (lib/gl.js UnrealBloomPass)
// The bike is street.js's motorcycle(), turned so its left side (fuel tap, side stand, clutch) faces the camera (+z).
// update(t, u, o) is a pure function of time and o. o: cam, target, fov, crank, tap, fuel, plug, wet, spark, stand,
// clutch, run, hi (which part glows: 'tap' | 'plug' | 'stand').
import * as THREE from 'three';
import * as G from '../lib/gl.js';
import { Sky } from 'three/addons/objects/Sky.js';
import FastNoiseLite from 'fastnoise-lite';
import { Tree } from '@dgreenheck/ez-tree';
import { motorcycle, tube, pbr } from './street.js';

const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

function noiseTex(size, seed, freq, paint) {
  const n = new FastNoiseLite(seed); n.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2); n.SetFractalType(FastNoiseLite.FractalType.FBm);
  n.SetFractalOctaves(5); n.SetFrequency(freq);
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const v = n.GetNoise(x, y) * 0.5 + 0.5, [r, gg, b] = paint(v, x, y), i = (y * size + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export async function sunsetSet() {
  const scene = new THREE.Scene();
  const cam = G.camera(34, 0.05, 400);
  // ---------------------------------------------------------------- sky (atmospheric scattering)
  const sky = new Sky(); sky.scale.setScalar(300); scene.add(sky);
  const U = sky.material.uniforms;
  U.rayleigh.value = 2.2; U.mieCoefficient.value = 0.008; U.mieDirectionalG.value = 0.86; U.cloudCoverage.value = 0.25;
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(87.5), THREE.MathUtils.degToRad(-150));
  U.sunPosition.value.copy(sunDir);
  // bake an environment map from the sky (no sun disc)
  U.showSunDisc.value = 0;
  const envScene = new THREE.Scene(); const sky2 = new Sky(); sky2.scale.setScalar(300); Object.keys(U).forEach((k) => { if (sky2.material.uniforms[k]) sky2.material.uniforms[k].value = U[k].value; }); envScene.add(sky2);
  scene.environment = new THREE.PMREMGenerator(G.R).fromScene(envScene, 0.02).texture; scene.environmentIntensity = 0.55;
  U.showSunDisc.value = 1;
  scene.fog = new THREE.Fog(0xe0a27a, 30, 150);
  // ---------------------------------------------------------------- lights
  const sun = new THREE.DirectionalLight(0xffb070, 3.2); sun.position.copy(sunDir).multiplyScalar(20); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -2, near: 1, far: 60 }); sun.shadow.bias = -0.0004; scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffc9a0, 0x3a3020, 0.85));
  const fillL = new THREE.PointLight(0xffe0c0, 1.3, 3.5, 1.6); fillL.position.set(0.0, 1.6, 1.4); // (fill light removed: it hot-spotted the asphalt)
  // ---------------------------------------------------------------- ground: road + procedural shoulder (fastnoise)
  const grassTex = noiseTex(512, 7, 0.012, (v) => mix3([96, 92, 40], [168, 140, 70], v).map((c) => c | 0)); grassTex.repeat.set(14, 14);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true; scene.add(ground);
  const roadMat = await pbr('asphalt_02', 'diff', [40, 2], { rough: 0.7, color: 0x9a9088, normalScale: 1.1 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 5), roadMat); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.002, -0.6); road.receiveShadow = true; scene.add(road);
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xeeeadd, roughness: 0.6 });
  [-3.0, 1.8].forEach((z) => { const e = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.1), edgeMat); e.rotation.x = -Math.PI / 2; e.position.set(0, 0.004, z); scene.add(e); });
  // ---------------------------------------------------------------- hills: displaced plane (procedural terrain)
  const hn = new FastNoiseLite(42); hn.SetFractalType(FastNoiseLite.FractalType.FBm); hn.SetFractalOctaves(4); hn.SetFrequency(0.03);
  const hg = new THREE.PlaneGeometry(320, 80, 160, 40); const pos = hg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); const k = THREE.MathUtils.smoothstep(y, -40, 10);
    pos.setZ(i, (hn.GetNoise(x, y) * 0.5 + 0.5) * 14 * k); }
  hg.computeVertexNormals();
  const hillTex = noiseTex(512, 3, 0.02, (v) => mix3([70, 72, 40], [150, 120, 70], v).map((c) => c | 0)); hillTex.repeat.set(6, 2);
  const hills = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ map: hillTex, roughness: 1 })); hills.rotation.x = -Math.PI / 2; hills.position.set(0, -0.5, -70); scene.add(hills);
  // ---------------------------------------------------------------- fractal trees (ez-tree)
  const TREES = [['Oak Medium', -5.5, -7.5, 11], ['Ash Medium', 3.8, -9.0, 23], ['Oak Large', 12, -14, 5], ['Pine Medium', -14, -12, 31], ['Ash Small', 8.5, -6.5, 17]];
  for (const [preset, x, z, seed] of TREES) {
    const tr = new Tree(); tr.loadPreset(preset); tr.options.seed = seed; tr.generate();
    const bb = new THREE.Box3().setFromObject(tr); const hgt = bb.max.y - bb.min.y; tr.scale.setScalar(5.5 / hgt);
    tr.position.set(x, 0, z); tr.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(tr);
  }
  // ---------------------------------------------------------------- the bike (left side to camera)
  const MB = motorcycle(); MB.bike.rotation.y = Math.PI; scene.add(MB.bike);
  // remove the old side stand (we animate our own) and keep the chain as is
  let oldStand = null;
  MB.bike.traverse((m) => { if (m.geometry?.type === 'CylinderGeometry' && m.geometry.parameters.radiusTop === 0.018 && m.position.y < 0.3 && m.position.z < -0.15) oldStand = m; });
  if (oldStand) oldStand.visible = false;
  const glow = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.3, emissive: 0xffd040, emissiveIntensity: 0 });
  // fuel tap under the tank (left) + transparent hose to the carb with drops
  const tapMat = glow(0x2a2a2e), leverMat = glow(0xd03020);
  const tap = new THREE.Group(); tap.position.set(0.02, 0.8, -0.14); MB.bike.add(tap);
  const tapBody = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 14), tapMat); tap.add(tapBody);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.012), leverMat); lever.position.set(0, 0, -0.035); tap.add(lever);
  const hoseCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.76, -0.14), new THREE.Vector3(0.0, 0.68, -0.16), new THREE.Vector3(-0.08, 0.64, -0.15), new THREE.Vector3(-0.1, 0.6, -0.12)]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 30, 0.01, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.6, roughness: 0.2, transparent: true, opacity: 0.55 }));
  MB.bike.add(hose);
  const dropMat = new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0xff9a10, emissiveIntensity: 1.6, roughness: 0.2 });
  const drops = Array.from({ length: 10 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), dropMat); MB.bike.add(d); return d; });
  // spark plug on the left of the cylinder head
  const plug = new THREE.Group(); plug.position.set(0.12, 0.74, -0.16); plug.rotation.x = 0.9; plug.scale.setScalar(1.8); MB.bike.add(plug);
  const cerMat = glow(0xf2f0ea), tipMat = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, metalness: 0.8, roughness: 0.3 });
  const cer = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.07, 14), cerMat); cer.position.y = 0.04; plug.add(cer);
  const hexN = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 6), tipMat); plug.add(hexN);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 14), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.6 })); cap.position.y = 0.09; plug.add(cap);
  plug.add(tube([0, 0.11, 0], [0, 0.2, 0.08], 0.006, new THREE.MeshStandardMaterial({ color: 0x111111 })));
  const wetMat = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0 });
  const wet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), wetMat); wet.position.y = -0.016; wet.scale.set(1, 0.6, 1); plug.add(wet);
  // spark: particle burst at the plug tip (bright, blooms)
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const sparkCore = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), sparkMat.clone()); sparkCore.position.y = -0.02; plug.add(sparkCore);
  const sparks = Array.from({ length: 24 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 6, 4), sparkMat.clone()); plug.add(s); return s; });
  // side stand: pivot at the frame, swings up/down; safety switch box glows
  const standG = new THREE.Group(); standG.position.set(-0.05, 0.45, -0.12); MB.bike.add(standG);
  const standLeg = tube([0, 0, 0], [-0.1, -0.43, -0.18], 0.024, new THREE.MeshStandardMaterial({ color: 0x8a8e96, metalness: 0.7, roughness: 0.35 })); standG.add(standLeg);
  const swMat = glow(0x303034); const sw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.045), swMat); sw.position.set(0.02, 0.02, -0.01); standG.add(sw);
  // clutch lever highlight (left bar)
  const clMat = glow(0xc8c8cc); const clutch = tube([0.5, 1.2, -0.24], [0.6, 1.17, -0.36], 0.01, clMat); MB.bike.add(clutch);
  // exhaust puffs (deterministic particles), exhaust end is on the right side (local +z)
  const puffMat = new THREE.MeshStandardMaterial({ color: 0xd8d0c8, transparent: true, opacity: 0, depthWrite: false, roughness: 1 });
  const puffs = Array.from({ length: 14 }, () => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), puffMat.clone()); MB.bike.add(p); return p; });
  const bodyParts = []; MB.bike.children.forEach((c) => bodyParts.push(c));

  return {
    scene, camera: cam, bloom: 0.32, bloomThreshold: 0.92, bloomRadius: 0.45,
    update(t, u, o = {}) {
      G.lookFrom(cam, o.cam || [1, 1.3, 4.6], o.target || [0, 0.6, 0], o.roll || 0);
      cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      U.time.value = 0; // clouds frozen (pure function of t)
      // cranking: the bike shivers
      const cr = o.crank ?? 0;
      MB.bike.position.set(Math.sin(t * 61) * 0.004 * cr, Math.abs(Math.sin(t * 47)) * 0.004 * cr, 0);
      const run = o.run ?? 0;
      if (run > 0) MB.bike.position.y += Math.sin(t * 90) * 0.0015 * run;
      // highlight pulses
      const pulse = 0.7 + 0.3 * Math.sin(t * 7), hi = o.hi || '';
      tapMat.emissiveIntensity = hi === 'tap' ? 0.35 * pulse : 0; cerMat.emissiveIntensity = hi === 'plug' ? 0.6 * pulse : 0;
      swMat.emissiveIntensity = hi === 'stand' ? 1.2 * pulse : 0; clMat.emissiveIntensity = (o.clutch ?? 0) * 1.2 * pulse;
      // fuel tap: lever OFF (vertical, red) .. ON (horizontal, green)
      const tp = o.tap ?? 1; lever.rotation.z = (1 - tp) * Math.PI / 2;
      leverMat.color.setRGB(0.82 - 0.65 * tp, 0.2 + 0.55 * tp, 0.14); leverMat.emissive.copy(leverMat.color); leverMat.emissiveIntensity = hi === 'tap' ? 0.5 : 0.1;
      const fl = o.fuel ?? tp;
      drops.forEach((d, i) => { const ph = (t * 0.9 + i / drops.length) % 1; d.visible = fl > 0.05; d.position.copy(hoseCurve.getPoint(ph)); d.scale.setScalar(fl); });
      // plug wet / spark strength
      const wt = o.wet ?? 0; wetMat.opacity = wt * 0.85;
      const sp = o.spark ?? 0, beat = Math.max(0, Math.sin(t * 14)) ** 6;
      sparkCore.material.opacity = sp * beat; sparkCore.scale.setScalar(0.5 + 1.5 * sp);
      sparks.forEach((s, i) => { const a = h(i, 1) * Math.PI * 2, e = h(i, 2) * 0.9, ph = (t * 3 + h(i, 3)) % 1;
        const r = 0.005 + ph * 0.05 * sp; s.position.set(Math.cos(a) * Math.cos(e) * r, -0.02 - Math.sin(e) * r * 0.6, Math.sin(a) * Math.cos(e) * r);
        s.material.opacity = sp * beat * (1 - ph); });
      // side stand: 1 down, 0 up
      const st = o.stand ?? 0; standG.rotation.x = 0; standG.rotation.z = (1 - st) * 1.35;
      // exhaust puffs when running
      puffs.forEach((p, i) => { const ph = (t * 0.8 + i / puffs.length) % 1; p.visible = run > 0.02;
        p.position.set(-0.86 - ph * 0.6, 0.55 + ph * 0.35, 0.2 + Math.sin(i * 2.3 + t) * 0.05 * ph); p.scale.setScalar(0.4 + ph * 2.2);
        p.material.opacity = run * 0.45 * (1 - ph); });
    },
  };
}
