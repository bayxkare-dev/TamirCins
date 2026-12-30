// realroad.js: Shorts 59 (marş basıyor, çalışmıyor), photoreal pass. Kanal sahibi 30 Aralık: "çok yapmacık ... gerçekçi yap",
// "Ücretsiz olanla devam et, gerçek dokularla yap".
//  - real photographed environment: Poly Haven HDRI "camdeboo_road" (CC0) — 4k HDR for lighting/reflections and the 8k
//    tonemapped photo projected onto a ground dome (three/addons GroundedSkybox), so the bike stands on the real road
//  - shadow catcher: the bike casts a real shadow onto the photographed road (ShadowMaterial), low golden-hour sun
//  - physically based bike materials: clear-coated paint, mirror chrome, brushed aluminium engine, rubber, leather
//  - deterministic particles: weak spark at the plug, fuel in the clear hose, exhaust puffs (pure functions of t)
// update(t, u, o): o: cam, target, fov, crank, tap, fuel, wet, spark, stand, clutch, run, hi ('tap' | 'plug' | 'stand').
import * as THREE from 'three';
import * as G from '../lib/gl.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js';
import { motorcycle, tube } from './street.js';
import { detailedEngine } from './engine.js';

const PH = 'assets/ph/';
const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// sun in the photo: equirect u≈0.60, on the horizon -> azimuth atan2(z, x) = 0.2·2π. Yaw the world so the sun sits
// behind-left of the bike (camera looks toward -z).
const SUN_AZ = 0.2 * Math.PI * 2, YAW = Math.PI / 2 + SUN_AZ - 0.55;

export async function realroadSet() {
  const scene = new THREE.Scene();
  const cam = G.camera(34, 0.05, 400);
  // ---------------------------------------------------------------- real environment
  const hdr = await new HDRLoader().loadAsync(PH + 'camdeboo_road_4k.hdr');
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr; scene.environmentIntensity = 0.6; scene.environmentRotation.y = YAW;
  const photo = await new THREE.TextureLoader().loadAsync(PH + 'camdeboo_road_8k.jpg');
  photo.colorSpace = THREE.SRGBColorSpace; photo.mapping = THREE.EquirectangularReflectionMapping; photo.anisotropy = 8;
  const sky = new GroundedSkybox(photo, 1.7, 80, 192); sky.position.y = 1.7 - 0.005; sky.rotation.y = YAW;
  sky.material.toneMapped = false; scene.add(sky);
  // ---------------------------------------------------------------- golden-hour sun (raised a little so shadows stay readable)
  const sunDir = new THREE.Vector3(Math.cos(SUN_AZ), 0.16, Math.sin(SUN_AZ)).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), YAW);
  const sun = new THREE.DirectionalLight(0xffc48a, 2.6); sun.position.copy(sunDir).multiplyScalar(20); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 50 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3; scene.add(sun);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.55, color: 0x1a120a }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.001; catcher.receiveShadow = true; scene.add(catcher);
  // soft contact shadow under the tyres (ambient occlusion where rubber meets road)
  const aoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  // ---------------------------------------------------------------- the bike, physically based materials
  const MB = motorcycle(); MB.bike.rotation.y = Math.PI; MB.bike.rotation.x = 0; scene.add(MB.bike);
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x8e0d0d, metalness: 0.25, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 1, roughness: 0.12 });
  const gloss = new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, metalness: 0.4, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const alu = new THREE.MeshStandardMaterial({ color: 0x8e8b86, metalness: 0.75, roughness: 0.55 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x75787c, metalness: 0.85, roughness: 0.45 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x141414, metalness: 0, roughness: 0.88 });
  const swap = new Map([[MB.mats.red, paint], [MB.mats.chrome, chrome], [MB.mats.black, gloss], [MB.mats.engine, alu], [MB.mats.steel, steel], [MB.mats.rubber, rubber]]);
  MB.bike.traverse((m) => { if (m.isMesh) { const r = swap.get(m.material); if (r) m.material = r; m.castShadow = true; m.receiveShadow = true; } });
  [[MB.rx, 0], [MB.fx, 0]].forEach(([x]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.32), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.position.set(-x, 0.002, 0); scene.add(s); });
  let oldStand = null;
  MB.bike.traverse((m) => { if (m.geometry?.type === 'CylinderGeometry' && m.geometry.parameters.radiusTop === 0.018 && m.position.y < 0.3 && m.position.z < -0.15) oldStand = m; });
  if (oldStand) oldStand.visible = false;
  // replace the box engine + flat fins with the detailed engine
  MB.bike.traverse((m) => { const q = m.geometry?.parameters; if (m.geometry?.type === 'BoxGeometry' && q && ((q.width === 0.42 && q.height === 0.32) || (q.width === 0.3 && q.height === 0.012))) m.visible = false; });
  // real model: "Teal Graphite Street Motorcycle" (Summer Engine asset store, license: Free). Hides the code-built bike.
  MB.bike.traverse((m) => { if (m.isMesh) m.visible = false; });
  const gl = await new GLTFLoader().loadAsync('assets/models/street_bike.glb');
  const real = gl.scene; const bb = new THREE.Box3().setFromObject(real), sz = bb.getSize(new THREE.Vector3());
  if (sz.z > sz.x) real.rotation.y = Math.PI / 2;
  const holder = new THREE.Group(); holder.add(real); const b2 = new THREE.Box3().setFromObject(holder), s2 = b2.getSize(new THREE.Vector3());
  const k = 2.05 / Math.max(s2.x, s2.z); holder.scale.setScalar(k); const c2 = b2.getCenter(new THREE.Vector3());
  real.position.set(-c2.x, -b2.min.y, -c2.z);
  holder.rotation.y = Math.PI * (window.BIKE_FLIP ? 1 : 0);
  real.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material) m.material.envMapIntensity = 1; } });
  MB.bike.add(holder);
  const hiMat = (c, e = 0xffc040) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.5, emissive: e, emissiveIntensity: 0 });
  // fuel tap (petcock) under the tank, left side: alloy body, black lever with a coloured tip
  const tap = new THREE.Group(); tap.position.set(0.02, 0.8, -0.14); MB.bike.add(tap);
  const tapMat = hiMat(0xb0aca4); const tapBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 16), tapMat); tap.add(tapBody);
  const lever = new THREE.Group(); lever.position.z = -0.028; tap.add(lever);
  lever.add(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.01), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 })));
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xc02018, roughness: 0.45, emissive: 0xc02018, emissiveIntensity: 0.15 });
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 0.012), tipMat); tip.position.x = 0.03; lever.add(tip);
  const hoseCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.77, -0.14), new THREE.Vector3(0.0, 0.69, -0.16), new THREE.Vector3(-0.08, 0.64, -0.15), new THREE.Vector3(-0.1, 0.6, -0.12)]);
  MB.bike.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 32, 0.007, 10), new THREE.MeshPhysicalMaterial({ color: 0xf0f0e8, transmission: 0.85, roughness: 0.15, thickness: 0.004, transparent: true })));
  const fuelMat = new THREE.MeshStandardMaterial({ color: 0xd89a28, roughness: 0.15, emissive: 0x6a3a00, emissiveIntensity: 0.4, transparent: true, opacity: 0.9 });
  const drops = Array.from({ length: 12 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), fuelMat); MB.bike.add(d); return d; });
  // spark plug on the cylinder head, left side
  const plug = new THREE.Group(); plug.position.set(0.2, 0.84, -0.1); plug.rotation.x = -1.1; plug.scale.setScalar(1.3); MB.bike.add(plug);
  const cerMat = hiMat(0xefece4, 0xfff0c0); cerMat.metalness = 0; cerMat.roughness = 0.25;
  const cer = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.065, 16), cerMat); cer.position.y = 0.04; plug.add(cer);
  plug.add(new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.02, 6), steel));
  const capM = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.55 })); capM.position.y = 0.09; plug.add(capM);
  plug.add(tube([0, 0.11, 0], [0, 0.22, 0.09], 0.006, new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.5 })));
  const wetMat = new THREE.MeshPhysicalMaterial({ color: 0x15110c, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0 });
  const wet = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 10), wetMat); wet.position.y = -0.014; wet.scale.set(1, 0.55, 1); plug.add(wet);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const sparkCore = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), sparkMat.clone()); sparkCore.position.y = -0.02; plug.add(sparkCore);
  const sparks = Array.from({ length: 20 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 6, 4), sparkMat.clone()); plug.add(s); return s; });
  // side stand with its safety switch
  const standG = new THREE.Group(); standG.position.set(-0.05, 0.45, -0.12); MB.bike.add(standG);
  standG.add(tube([0, 0, 0], [-0.1, -0.43, -0.18], 0.02, steel));
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.04), steel); foot.position.set(-0.1, -0.43, -0.18); standG.add(foot);
  const swMat = hiMat(0x2a2a2c); const sw = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.035), swMat); sw.position.set(0.02, 0.02, -0.01); standG.add(sw);
  const clMat = hiMat(0xd0d0d4); MB.bike.add(tube([0.5, 1.2, -0.24], [0.6, 1.17, -0.36], 0.009, clMat));
  // exhaust puffs (right side, local +z)
  const puffs = Array.from({ length: 16 }, () => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xcfc8c0, transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); MB.bike.add(p); return p; });

  return {
    scene, camera: cam, MB, bloom: 0.12, bloomThreshold: 0.98, bloomRadius: 0.4,
    update(t, u, o = {}) {
      G.lookFrom(cam, o.cam || [1, 1.3, 4.6], o.target || [0, 0.6, 0], o.roll || 0);
      cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      const cr = o.crank ?? 0, run = o.run ?? 0;
      MB.bike.position.set(Math.sin(t * 61) * 0.003 * cr, Math.abs(Math.sin(t * 47)) * 0.003 * cr + Math.sin(t * 90) * 0.001 * run, 0);
      const pulse = 0.6 + 0.4 * Math.sin(t * 6), hi = o.hi || '';
      tapMat.emissiveIntensity = hi === 'tap' ? 0.12 * pulse : 0; cerMat.emissiveIntensity = hi === 'plug' ? 0.12 * pulse : 0;
      swMat.emissiveIntensity = hi === 'stand' ? 0.5 * pulse : 0; clMat.emissiveIntensity = (o.clutch ?? 0) * 0.3 * pulse;
      // fuel tap OFF (lever vertical, red tip) .. ON (horizontal, green tip)
      const tp = o.tap ?? 1; lever.rotation.z = (1 - tp) * Math.PI / 2;
      tipMat.color.setRGB(0.75 - 0.6 * tp, 0.13 + 0.55 * tp, 0.1); tipMat.emissive.copy(tipMat.color);
      const fl = o.fuel ?? tp;
      drops.forEach((d, i) => { const ph = (t * 0.8 + i / drops.length) % 1; d.visible = fl > 0.05; d.position.copy(hoseCurve.getPoint(ph)); d.scale.setScalar(fl); });
      wetMat.opacity = (o.wet ?? 0) * 0.9;
      const sp = o.spark ?? 0, beat = Math.max(0, Math.sin(t * 14)) ** 6;
      sparkCore.material.opacity = sp * beat; sparkCore.scale.setScalar(0.6 + 1.2 * sp);
      sparks.forEach((s, i) => { const a = h(i, 1) * Math.PI * 2, e = h(i, 2) * 0.9, ph = (t * 3 + h(i, 3)) % 1, r = 0.004 + ph * 0.035 * sp;
        s.position.set(Math.cos(a) * Math.cos(e) * r, -0.02 - Math.sin(e) * r * 0.6, Math.sin(a) * Math.cos(e) * r); s.material.opacity = sp * beat * (1 - ph); });
      standG.rotation.z = (1 - (o.stand ?? 0)) * 1.35;
      puffs.forEach((p, i) => { const ph = (t * 0.7 + i / puffs.length) % 1; p.visible = run > 0.02;
        p.position.set(-0.86 - ph * 0.7, 0.55 + ph * 0.3, 0.2 + Math.sin(i * 2.3) * 0.06 * ph); p.scale.setScalar(0.35 + ph * 2.4);
        p.material.opacity = run * 0.32 * (1 - ph) * Math.min(1, ph * 6); });
    },
  };
}
