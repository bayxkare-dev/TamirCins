// street.js: night street set for Shorts 46 (3-D trial). A motorcycle built from primitives, a wall,
// a pole, a streetlight, a security camera, a disc lock with a reminder cord, a chain. update() is a
// pure function of (t, u, o): every animated property is set from o each call.
import * as G from '../lib/gl.js';
const { THREE } = G;

const M = {
  red: () => new THREE.MeshPhysicalMaterial({ color: 0xb3121c, metalness: 0.3, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
  chrome: () => new THREE.MeshStandardMaterial({ color: 0xd9dde4, metalness: 1, roughness: 0.18 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0x8a8f99, metalness: 0.9, roughness: 0.35 }),
  black: () => new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.2, roughness: 0.6 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.92 }),
  engine: () => new THREE.MeshStandardMaterial({ color: 0x3a3d45, metalness: 0.7, roughness: 0.4 }),
  yellow: () => new THREE.MeshPhysicalMaterial({ color: 0xe8b400, metalness: 0.2, roughness: 0.35, clearcoat: 0.8 }),
  orange: () => new THREE.MeshStandardMaterial({ color: 0xff6a10, roughness: 0.5, emissive: 0x401000 }),
};

function tube(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 14), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true; return m;
}

function wheel(mats, disc = false) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.095, 18, 48), mats.rubber); tire.castShadow = true; g.add(tire);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.02, 10, 48), mats.chrome); g.add(rim);
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.02), mats.black); s.rotation.z = (i * Math.PI) / 6; g.add(s);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 16), mats.chrome); hub.rotation.x = Math.PI / 2; g.add(hub);
  if (disc) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 40), mats.steel); d.rotation.x = Math.PI / 2; d.position.z = 0.07; d.castShadow = true; g.add(d);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8), mats.black);
      h.rotation.x = Math.PI / 2; h.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.071); g.add(h);
    }
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.05), M.red()); cal.position.set(0.12, 0.13, 0.08); cal.rotation.z = -0.8; g.add(cal);
  }
  return g;
}

function motorcycle() {
  const mats = { rubber: M.rubber(), chrome: M.chrome(), black: M.black(), steel: M.steel(), red: M.red(), engine: M.engine() };
  const bike = new THREE.Group();
  const R = 0.43, rx = -0.72, fx = 0.74;
  const rear = wheel(mats); rear.position.set(rx, R, 0); bike.add(rear);
  const front = wheel(mats, true); front.position.set(fx, R, 0); bike.add(front);
  // frame + swingarm
  [[[rx, R, 0.07], [-0.1, 0.55, 0.07]], [[rx, R, -0.07], [-0.1, 0.55, -0.07]], [[-0.1, 0.55, 0], [0.42, 1.02, 0]], [[-0.1, 0.55, 0], [0.38, 0.6, 0]],
    [[-0.25, 0.95, 0], [0.42, 1.02, 0]], [[rx + 0.1, 0.92, 0], [-0.25, 0.95, 0]]].forEach(([a, b]) => bike.add(tube(a, b, 0.028, mats.black)));
  // fork, bars, headlight
  [0.07, -0.07].forEach((z) => bike.add(tube([fx, R, z], [0.5, 1.12, z], 0.025, mats.chrome)));
  bike.add(tube([0.48, 1.2, -0.32], [0.48, 1.2, 0.32], 0.018, mats.chrome));
  [0.32, -0.32].forEach((z) => { const gr = tube([0.48, 1.2, z], [0.48, 1.2, z * 1.3], 0.03, mats.black); bike.add(gr); });
  bike.add(tube([0.5, 1.12, 0], [0.48, 1.2, 0], 0.03, mats.black));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), mats.chrome); head.position.set(0.63, 1.0, 0); head.scale.set(0.8, 1, 1); bike.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff2c0, emissiveIntensity: 0.4 }));
  lens.position.set(0.72, 1.0, 0); lens.rotation.y = Math.PI / 2; bike.add(lens);
  // tank, seat, tail
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.25, 32, 20), mats.red); tank.position.set(0.15, 1.02, 0); tank.scale.set(1.25, 0.62, 0.72); tank.castShadow = true; bike.add(tank);
  const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 16), mats.black); seat.rotation.z = Math.PI / 2 - 0.08; seat.position.set(-0.33, 0.98, 0); seat.scale.set(1, 1, 1.15); seat.castShadow = true; bike.add(seat);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a10, emissiveIntensity: 0.8 }));
  tail.position.set(-0.68, 0.95, 0); bike.add(tail);
  const fender = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 24, Math.PI * 0.6), mats.red); fender.position.set(fx, R, 0); fender.rotation.z = Math.PI * 0.2; bike.add(fender);
  // engine block + fins + exhaust
  const eng = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.26), mats.engine); eng.position.set(0.1, 0.55, 0); eng.castShadow = true; bike.add(eng);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.3), mats.steel); f.position.set(0.18, 0.72 + i * 0.03, 0); bike.add(f); }
  bike.add(tube([0.25, 0.45, 0.14], [-0.2, 0.36, 0.16], 0.035, mats.chrome));
  bike.add(tube([-0.2, 0.36, 0.16], [-0.78, 0.55, 0.17], 0.05, mats.chrome));
  // side stand: the bike leans a little on it
  bike.add(tube([-0.05, 0.45, -0.12], [-0.15, 0.02, -0.3], 0.018, mats.steel));
  bike.rotation.x = 0.06;
  bike.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  return { bike, front, rear, fx, rx, R, mats };
}

export function streetSet() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b16);
  scene.fog = new THREE.Fog(0x070b16, 7, 18);
  scene.environment = G.ENV; scene.environmentIntensity = 0.12;
  const cam = G.camera(34, 0.05, 60);

  // ground + curb + wall
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.85, metalness: 0.05 }));
  asphalt.rotation.x = -Math.PI / 2; asphalt.receiveShadow = true; scene.add(asphalt);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(40, 0.14, 1.4), new THREE.MeshStandardMaterial({ color: 0x3a3c42, roughness: 0.9 }));
  curb.position.set(0, 0.07, -1.6); curb.receiveShadow = true; scene.add(curb);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.95 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(40, 6, 0.3), wallMat); wall.position.set(0, 3, -2.4); wall.receiveShadow = true; scene.add(wall);
  for (let row = 0; row < 18; row++) {   // brick courses: thin dark lines
    const l = new THREE.Mesh(new THREE.BoxGeometry(40, 0.012, 0.02), new THREE.MeshBasicMaterial({ color: 0x15110f }));
    l.position.set(0, 0.2 + row * 0.18, -2.24); scene.add(l);
  }
  // parking line
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 2.4), new THREE.MeshStandardMaterial({ color: 0xc9c9c0, roughness: 0.7 }));
  line.rotation.x = -Math.PI / 2; line.position.set(-1.25, 0.003, -0.2); scene.add(line);
  const line2 = line.clone(); line2.position.x = 1.35; scene.add(line2);

  // lights: moonlight + hemisphere (night), streetlight spot (switches on in scene 3, on in the hook)
  const hemi = new THREE.HemisphereLight(0x7d96d4, 0x0a0a10, 0.5); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9db4ff, 0.45); moon.position.set(4, 7, 5); moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2 }); scene.add(moon);
  const lampX = -1.75, lampH = 3.4;
  const post = tube([lampX, 0, -1.6], [lampX, lampH, -1.6], 0.05, M.engine()); scene.add(post);
  scene.add(tube([lampX, lampH, -1.6], [lampX + 0.9, lampH, -1.2], 0.035, M.engine()));
  const lampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.14, 20), new THREE.MeshStandardMaterial({ color: 0x222428, metalness: 0.6, roughness: 0.4 }));
  lampHead.position.set(lampX + 0.9, lampH - 0.05, -1.2); scene.add(lampHead);
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 2 });
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), bulbMat); bulb.rotation.x = Math.PI / 2; bulb.position.set(lampX + 0.9, lampH - 0.125, -1.2); scene.add(bulb);
  const spot = new THREE.SpotLight(0xffd59a, 40, 12, 0.75, 0.55, 1.6); spot.position.copy(bulb.position);
  spot.target.position.set(0, 0, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005;
  scene.add(spot); scene.add(spot.target);

  // security camera on the wall (scene 3)
  const camG = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.16), new THREE.MeshStandardMaterial({ color: 0xe6e8ee, roughness: 0.4 }));
  const lensC = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), M.black()); lensC.rotation.z = Math.PI / 2; lensC.position.x = 0.19;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 0 }));
  led.position.set(-0.1, 0.04, 0.085);
  camG.add(body, lensC, led); camG.add(tube([-0.12, 0, -0.08], [-0.12, 0, -0.32], 0.02, M.steel()));
  camG.position.set(0.55, 1.55, -2.05); camG.rotation.set(0, -2.1, -0.3); scene.add(camG);

  // the motorcycle, parked between the lines
  const MB = motorcycle(); scene.add(MB.bike);

  // disc lock on the front disc + orange reminder cord to the left grip (scene 1)
  const lock = new THREE.Group();
  const lb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.07), M.yellow()); lb.castShadow = true;
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 10), M.chrome()); pin.rotation.x = Math.PI / 2;
  pin.position.set(0, 0.04, -0.02); lock.add(lb, pin);
  scene.add(lock);
  const cordMat = M.orange();
  let cordMesh = null;
  const cordCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0)]);
  const lockHome = new THREE.Vector3(MB.fx - 0.02, MB.R + 0.19, 0.1);
  const gripPt = new THREE.Vector3(0.48, 1.2, 0.36);

  // the pole and the chain (scene 2): links laid out at build time, revealed by count in update()
  const poleX = -1.5;
  const poleMesh = tube([poleX, 0, 0.35], [poleX, 1.1, 0.35], 0.06, M.steel()); scene.add(poleMesh);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 10), M.steel()); cap.position.set(poleX, 1.1, 0.35); scene.add(cap);
  const NL = 34;
  const chainA = new THREE.Vector3(poleX + 0.05, 0.62, 0.35), chainB = new THREE.Vector3(MB.rx + 0.05, MB.R + 0.05, 0.12);
  const links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.035, 0.011, 8, 16), M.chrome(), NL);
  links.castShadow = true; scene.add(links);
  const linkPos = [];
  for (let i = 0; i < NL; i++) {
    const s = i / (NL - 1); const p = chainA.clone().lerp(chainB, s);
    p.y -= Math.sin(s * Math.PI) * 0.08;   // a slight sag, well clear of the ground
    linkPos.push(p);
  }
  const dir = chainB.clone().sub(chainA).normalize();
  const tmp = new THREE.Object3D();

  // alarm module on the frame (scene 3): small box with a blinking LED
  const alarm = new THREE.Group();
  const ab = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.06), M.black());
  const aled = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshStandardMaterial({ color: 0x002000, emissive: 0x20ff40, emissiveIntensity: 0 }));
  aled.position.set(0, 0.035, 0.02); alarm.add(ab, aled); alarm.position.set(-0.45, 0.9, 0.13); scene.add(alarm);

  return {
    scene, camera: cam, bloom: 0,
    update(t, u, o = {}) {
      G.lookFrom(cam, o.cam || [3, 1.5, 5], o.target || [0, 0.7, 0], o.roll || 0);
      cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      // streetlight level (0 off .. 1 on) with a flicker as it starts
      const L = o.lamp ?? 1;
      spot.intensity = 40 * L; bulbMat.emissiveIntensity = 0.15 + 2 * L;
      hemi.intensity = 0.5; moon.intensity = 0.45;
      // the bike can vanish (hook): scale it into the ground
      const gone = o.gone ?? 0;
      MB.bike.visible = gone < 0.999; MB.bike.position.y = -gone * 1.4; MB.bike.scale.setScalar(1 - gone * 0.15);
      // lock: slides in from the side to the disc
      const lk = o.lock ?? 0;
      lock.visible = lk > 0 && gone < 0.5;
      lock.position.set(lockHome.x, lockHome.y, lockHome.z + (1 - lk) * 0.6);
      lock.rotation.set(0, 0, -0.25);
      // cord: grows from the lock to the grip
      const cd = o.cord ?? 0;
      if (cordMesh) { scene.remove(cordMesh); cordMesh.geometry.dispose(); cordMesh = null; }
      if (cd > 0.01 && lock.visible) {
        const p0 = lock.position.clone().add(new THREE.Vector3(0, 0.08, 0.02));
        const p3 = p0.clone().lerp(gripPt, cd);
        const mid1 = p0.clone().lerp(p3, 0.33).add(new THREE.Vector3(0.05, 0.12 * cd, 0.12));
        const mid2 = p0.clone().lerp(p3, 0.66).add(new THREE.Vector3(0, 0.1 * cd, 0.1));
        cordCurve.points = [p0, mid1, mid2, p3];
        cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 40, 0.008, 8, false), cordMat);
        scene.add(cordMesh);
      }
      // chain: links revealed one by one from the pole
      const ch = o.chain ?? 0, shown = Math.floor(ch * NL);
      for (let i = 0; i < NL; i++) {
        tmp.position.copy(linkPos[i]);
        tmp.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
        tmp.rotateX(i % 2 ? Math.PI / 2 : 0);
        tmp.scale.setScalar(i < shown && gone < 0.5 ? 1 : 0);
        tmp.updateMatrix(); links.setMatrixAt(i, tmp.matrix);
      }
      links.instanceMatrix.needsUpdate = true;
      poleMesh.visible = cap.visible = (o.pole ?? 0) > 0;
      // camera LED and alarm LED blink (pure functions of t)
      led.material.emissiveIntensity = (o.camOn ?? 0) * ((t * 1.5) % 1 < 0.5 ? 3 : 0.3);
      alarm.visible = (o.alarm ?? 0) > 0 && gone < 0.5;
      aled.material.emissiveIntensity = (t * 2) % 1 < 0.4 ? 3 : 0.2;
    },
  };
}
