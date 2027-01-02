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
import { Reflector } from 'three/addons/objects/Reflector.js';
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
  // ENV 'garage': TamirCins atölyesi (Poly Haven "garage", CC0) — kanal sahibi 30 Aralık: "bizim rakunun tamirhanesini kullansak"
  // ENV 'studio': sinematik karanlık stüdyo — kanal sahibi 30 Aralık: "Vazgeçtim sinematik görünüm motorlar için daha güzel birşey tasarla"
  const ENV = window.MARS_ENV || 'studio', G1 = ENV === 'garage', ST = ENV === 'studio';
  let beams = [], motes = null;
  if (ST) {
    // ---- cinematic studio: black cyclorama, glossy wet floor with a real planar reflection, softbox strip reflections,
    // warm key, teal + amber rim lights, light shafts through haze, floating dust
    scene.background = new THREE.Color(0x040507); scene.fog = new THREE.FogExp2(0x07080b, 0.06);
    const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x020203);
    const strip = (w, h, c, i, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(...pos); m.rotation.set(...rot); envScene.add(m); };
    strip(6, 0.6, 0xffffff, 6, [0, 4.5, 0], [Math.PI / 2, 0, 0]);          // overhead softbox
    strip(0.5, 3, 0xfff0dd, 5, [-4, 1.6, 2.5], [0, 0.9, 0]);              // key strip
    strip(0.4, 3, 0x7fd8ff, 1.6, [3.5, 1.4, -3], [0, -0.8, 0]);             // teal rim strip
    strip(0.4, 3, 0xffb066, 4, [-3.5, 1.4, -3.2], [0, 0.8, 0]);           // amber rim strip
    const pm = new THREE.PMREMGenerator(G.R); scene.environment = pm.fromScene(envScene, 0.02).texture; scene.environmentIntensity = 1.0;
    // reflective floor: real mirror under a dark, slightly rough coat
    const refl = new Reflector(new THREE.PlaneGeometry(30, 30), { textureWidth: 1080, textureHeight: 1920, color: 0x777777 });
    refl.rotation.x = -Math.PI / 2; refl.position.y = -0.002; scene.add(refl);
    const fl = document.createElement('canvas'); fl.width = fl.height = 512; const fg = fl.getContext('2d');
    fg.fillStyle = '#101113'; fg.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) { const gr = fg.createRadialGradient(h(i, 5) * 512, h(i, 6) * 512, 0, h(i, 5) * 512, h(i, 6) * 512, 40 + h(i, 7) * 120);
      gr.addColorStop(0, `rgba(30,31,34,${0.25 + h(i, 8) * 0.3})`); gr.addColorStop(1, 'rgba(30,31,34,0)'); fg.fillStyle = gr; fg.fillRect(0, 0, 512, 512); }
    const id = fg.getImageData(0, 0, 512, 512); for (let i = 0; i < 512 * 512; i++) { const n = (h(i, 3) - 0.5) * 10; id.data[i * 4] += n; id.data[i * 4 + 1] += n; id.data[i * 4 + 2] += n; } fg.putImageData(id, 0, 0);
    const ft = new THREE.CanvasTexture(fl); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(3, 3); ft.colorSpace = THREE.SRGBColorSpace;
    const coat = new THREE.Mesh(new THREE.CircleGeometry(15, 64), new THREE.MeshStandardMaterial({ map: ft, roughnessMap: ft, color: 0xb0b0b0, roughness: 0.6, metalness: 0, transparent: true, opacity: 0.62, envMapIntensity: 0.25 }));
    coat.rotation.x = -Math.PI / 2; coat.receiveShadow = true; scene.add(coat);
    // lights
    const key = new THREE.SpotLight(0xffe6c8, 95, 14, 0.55, 0.6, 1.6); key.position.set(-2.6, 3.6, 3.2); key.target.position.set(0, 0.5, 0);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0002; key.shadow.radius = 4; scene.add(key, key.target);
    const rimT = new THREE.SpotLight(0x58c8ff, 70, 14, 0.3, 0.6, 1.6); rimT.position.set(2.8, 2.6, -3.2); rimT.target.position.set(0, 0.95, 0); scene.add(rimT, rimT.target);
    const rimA = new THREE.SpotLight(0xff9a3c, 55, 14, 0.42, 0.5, 1.6); rimA.position.set(-3.0, 2.4, -2.8); rimA.target.position.set(0, 0.6, 0); scene.add(rimA, rimA.target);
    const top = new THREE.SpotLight(0xffffff, 30, 10, 0.7, 0.8, 1.5); top.position.set(0, 5, 0.3); top.target.position.set(0, 0, 0); scene.add(top, top.target);
    scene.add(new THREE.HemisphereLight(0x223040, 0x050505, 0.25));
    // light shafts: additive cones with a soft radial falloff, aimed like the rim and key lights
    const beamMat = (c, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { c: { value: new THREE.Color(c) }, a: { value: a } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 c; uniform float a; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge=pow(abs(dot(vN,vV)),2.0); float along=smoothstep(0.0,0.25,1.0-vUv.y)*(1.0-vUv.y*0.2)*smoothstep(1.0,0.75,1.0-vUv.y+0.0); gl_FragColor=vec4(c*a*edge*(0.35+0.65*(vUv.y)),1.0); }' });
    const beam = (from, to, r, c, a) => { const f = new THREE.Vector3(...from), t2 = new THREE.Vector3(...to), len = f.distanceTo(t2);
      const g = new THREE.CylinderGeometry(0.03, r, len, 48, 1, true); g.translate(0, -len / 2, 0);
      const m = new THREE.Mesh(g, beamMat(c, a)); m.position.copy(f); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), t2.clone().sub(f).normalize()); scene.add(m); beams.push(m); return m; };
    beam([2.8, 2.6, -3.2], [0.2, 0, 0.1], 1.1, 0x58c8ff, 0.06); beam([-3.0, 2.4, -2.8], [-0.2, 0, 0.0], 1.0, 0xff9a3c, 0.05); beam([0, 5, 0.3], [0, 0, 0.2], 1.9, 0xffffff, 0.025);
    // dust motes drifting through the beams (pure functions of t)
    const N = 260, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    motes = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfff1d8, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    motes.userData.N = N; scene.add(motes);
    const sun = key; void sun;
  } else {
  const YW = G1 ? (window.GYAW ?? -2.5) : YAW;
  const hdr = await new HDRLoader().loadAsync(PH + (G1 ? 'garage_4k.hdr' : 'camdeboo_road_4k.hdr'));
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr; scene.environmentIntensity = G1 ? 0.9 : 0.6; scene.environmentRotation.y = YW;
  const photo = await new THREE.TextureLoader().loadAsync(PH + (G1 ? 'garage_8k.jpg' : 'camdeboo_road_8k.jpg'));
  photo.colorSpace = THREE.SRGBColorSpace; photo.mapping = THREE.EquirectangularReflectionMapping; photo.anisotropy = 8;
  const camH = G1 ? 1.5 : 1.7;
  const sky = new GroundedSkybox(photo, camH, G1 ? 9 : 80, 192); sky.position.y = camH - 0.005; sky.rotation.y = YW;
  sky.material.toneMapped = false; scene.add(sky);
  const sunDir = G1 ? new THREE.Vector3(0.25, 1, 0.45).normalize()
    : new THREE.Vector3(Math.cos(SUN_AZ), 0.16, Math.sin(SUN_AZ)).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), YAW);
  const sun = new THREE.DirectionalLight(G1 ? 0xfff2e0 : 0xffc48a, G1 ? 1.5 : 2.6); sun.position.copy(sunDir).multiplyScalar(20); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 50 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = G1 ? 6 : 3; scene.add(sun);
  if (G1) {
    // workshop sign with the mascot on the back wall
    const mk = await new THREE.TextureLoader().loadAsync('assets/maskot.png');
    const c = document.createElement('canvas'); c.width = 1600; c.height = 400; const g = c.getContext('2d');
    g.fillStyle = '#20242f'; g.fillRect(0, 0, 1600, 400); g.strokeStyle = '#ffcf2e'; g.lineWidth = 14; g.strokeRect(14, 14, 1572, 372);
    g.drawImage(mk.image, 40, 30, 340, 340); g.fillStyle = '#ffcf2e'; g.font = '900 150px Anton, Impact, sans-serif'; g.textBaseline = 'middle';
    g.fillText('TAMİRCİNS', 420, 150); g.fillStyle = '#ffffff'; g.font = '800 96px Anton, Impact, sans-serif'; g.fillText('ATÖLYE', 425, 300);
    const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ map: st, roughness: 0.6, metalness: 0.1 }));
    sign.position.set(-1.25, 1.55, -2.6); sign.scale.setScalar(0.55); sign.rotation.y = 0.35; scene.add(sign);
  }
  }
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: ST ? 0.0 : G1 ? 0.5 : 0.55, color: 0x1a120a }));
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
  // real model: "Classic Motorcycle" by MoraAzul (Sketchfab 4b76c94d…, CC BY 4.0, via Objaverse). Credit in the description. Hides the code-built bike.
  MB.bike.traverse((m) => { if (m.isMesh) m.visible = false; });
  const gl = await new GLTFLoader().loadAsync('assets/models/classic_moto.glb');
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

  const junk = new THREE.Group(); junk.visible = false; MB.bike.add(junk);
  [...MB.bike.children].forEach((c) => { if (c !== holder && c !== junk) junk.add(c); });
  return {
    scene, camera: cam, MB, bloom: 0.12, bloomThreshold: 0.98, bloomRadius: 0.4,
    update(t, u, o = {}) {
      if (motes) { const P = motes.geometry.attributes.position; for (let i = 0; i < motes.userData.N; i++) {
        P.setXYZ(i, (h(i, 11) - 0.5) * 5 + Math.sin(t * 0.3 + i) * 0.15, ((h(i, 12) + t * 0.02 * (0.5 + h(i, 13))) % 1) * 3.2, (h(i, 14) - 0.5) * 5 + Math.cos(t * 0.25 + i * 1.7) * 0.15); }
        P.needsUpdate = true; }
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
