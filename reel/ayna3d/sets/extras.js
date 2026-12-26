// Shorts 48 (ayna + kör nokta): a second motorcycle in the left lane, ground wedges for what the mirror sees
// (yellow) and the blind spot (red), and the left mirror's aim / wobble / droop. Pure function of (t, o).
export function aynaExtras({ scene, MB, tube, M, motorcycle, THREE }) {
  // second motorcycle (blue), riding in the next lane on the left (+z)
  const G2 = motorcycle(); const ghost = G2.bike;
  ghost.traverse((m) => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0xb3121c) { m.material = m.material.clone(); m.material.color.setHex(0x1f5fd0); } });
  ghost.rotation.x = 0; scene.add(ghost);
  // its rider: a simple helmeted figure, so it reads as traffic
  const rider = new THREE.Group(); ghost.add(rider);
  const jacket = new THREE.MeshStandardMaterial({ color: 0x20242e, roughness: 0.8 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.32, 6, 12), jacket); torso.position.set(-0.15, 1.38, 0); torso.rotation.z = -0.35; rider.add(torso);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, roughness: 0.2, clearcoat: 1 }));
  helmet.position.set(-0.02, 1.72, 0); rider.add(helmet);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.142, 20, 14, Math.PI - 0.9, 1.8, 1.1, 0.7), new THREE.MeshStandardMaterial({ color: 0x0a0c12, metalness: 0.6, roughness: 0.15 }));
  visor.position.copy(helmet.position); rider.add(visor);
  const glove = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.7 }), pants = new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.85 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 12), jacket); neck.position.set(-0.04, 1.6, 0); rider.add(neck);
  [0.17, -0.17].forEach((z) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), jacket); sh.position.set(-0.08, 1.52, z * 0.85); rider.add(sh);
    rider.add(tube([-0.08, 1.52, z * 0.85], [0.18, 1.34, z * 1.2], 0.045, jacket));
    rider.add(tube([0.18, 1.34, z * 1.2], [0.44, 1.22, z * 1.55], 0.04, jacket));
    const gl2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), glove); gl2.position.set(0.46, 1.21, z * 1.6); rider.add(gl2);
    rider.add(tube([-0.25, 1.12, z * 0.7], [0.05, 1.0, z * 1.0], 0.07, pants));
    rider.add(tube([0.05, 1.0, z * 1.0], [-0.1, 0.5, z * 1.05], 0.055, pants));
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), glove); boot.position.set(-0.06, 0.47, z * 1.05); rider.add(boot);
  });
  rider.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  // its headlight throws light ahead
  const gl = new THREE.SpotLight(0xfff0d0, 0, 8, 0.45, 0.6, 1.2); gl.position.set(0.75, 1.0, 0); ghost.add(gl); gl.target.position.set(4, 0, 0); ghost.add(gl.target);

  // ground wedges around the rider (local circle: angle π = backwards (-x), 3π/2 = left (+z))
  const C0 = new THREE.Vector3(-0.15, 0.02, 0.38);
  const wedge = (col) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48, 0, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.copy(C0); m.renderOrder = 2; scene.add(m); return m;
  };
  const view = wedge(0xffd23a), blind = wedge(0xff2a20);
  const setW = (m, a0, a1, r) => { m.geometry.dispose(); m.geometry = new THREE.CircleGeometry(r, 48, a0, a1 - a0); };
  // edge line of the blind spot (brighter)
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xff5040, transparent: true, opacity: 0, depthWrite: false });
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.0, 48, 1, 0, 1), edgeMat); edge.rotation.x = -Math.PI / 2; edge.position.copy(C0).setY(0.025); scene.add(edge);

  // the left mirror + a glowing bolt at its stem
  const mir = MB.mirrors[0]; const base = mir.rotation.z;
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 6), new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 1, roughness: 0.3, emissive: 0xffb020, emissiveIntensity: 0 }));
  bolt.position.set(0.47, 1.22, 0.3); MB.bike.add(bolt);
  // mirror glass: a bright face so the aim reads
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshStandardMaterial({ color: 0xaac4ff, metalness: 1, roughness: 0.05, emissive: 0x2a3a66, emissiveIntensity: 0.6 }));
  glass.position.y = -0.009; glass.rotation.x = Math.PI / 2; mir.add(glass);

  return (t, u, o) => {
    // ghost bike: x along the lane, z in the left lane
    const gx = o.ghostX ?? -9;
    ghost.visible = gx > -8.5; ghost.position.set(gx, 0, o.ghostZ ?? 1.45);
    G2.front.rotation.z = G2.rear.rotation.z = -gx / 0.43;
    gl.intensity = ghost.visible ? 14 : 0;
    // mirror: aim 0 = at own shoulder, 1 = out at the road; wobble shakes it, droop tips it down
    const aim = o.aim ?? 1, wob = o.wobble ?? 0, dr = o.droop ?? 0;
    mir.rotation.set(0, -0.15 + (1 - aim) * 0.9 + wob * 0.22 * Math.sin(t * 31) + wob * 0.12 * Math.sin(t * 17.3), base + dr * 0.75);
    bolt.material.emissiveIntensity = (o.bolt ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 3;
    // wedges
    const vz = o.zones ?? 0, r = 2.6;
    const a0 = Math.PI - 0.1 + aim * 0.32, a1 = a0 + 0.42;          // what the mirror shows
    setW(view, a0, a1, r); view.material.opacity = 0.32 * vz;
    const b0 = a1, b1 = Math.PI * 1.5 - 0.18;                        // the gap up to side vision
    setW(blind, b0, b1, r); blind.material.opacity = (o.blind ?? 0) * (0.3 + 0.12 * Math.sin(t * 7));
    edge.geometry.dispose(); edge.geometry = new THREE.RingGeometry(r - 0.03, r, 48, 1, b0, b1 - b0); edgeMat.opacity = (o.blind ?? 0) * 0.9;
  };
}
