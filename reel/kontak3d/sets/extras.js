// Shorts 53 (kontak / gidon kilidi): the front end (bars, fork, headlight, front wheel) re-parented onto a steering
// pivot so the bars can sit locked and wiggle; an ignition barrel with a key that strains, snaps (hook) or turns;
// a worn key vs a spare key; a lock-spray can with mist and dirt specks that clear; the headlight switching on.
// Pure function of (t, o).
export function kontakExtras({ scene, MB, tube, M, motorcycle, THREE }) {
  const bike = MB.bike;
  // ---- steering pivot: everything ahead of x = 0.42 turns about the steering axis
  let lens = null;
  bike.children.forEach((c) => { if (c.isMesh && Math.abs(c.position.x - 0.72) < 0.01 && Math.abs(c.position.y - 1.0) < 0.01) lens = c; });
  const P = new THREE.Vector3(0.49, 1.16, 0), AX = new THREE.Vector3(-0.24, 0.69, 0).normalize();
  const steer = new THREE.Group(); steer.position.copy(P);
  const move = [];
  bike.children.forEach((c) => {
    let cx = c.position.x;
    if (c.isMesh && c.geometry) { c.geometry.computeBoundingBox(); c.updateMatrix(); cx = c.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(c.matrix).x; }
    if (cx > 0.42) move.push(c);
  });
  move.forEach((c) => { bike.remove(c); c.position.sub(P); steer.add(c); });
  bike.add(steer);
  // ---- ignition barrel on top of the headstock + the key
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x202228, metalness: 0.6, roughness: 0.35, emissive: 0xff2a20, emissiveIntensity: 0 });
  const ign = new THREE.Group(); ign.position.set(0.4, 1.19, 0); bike.add(ign);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.05, 24), M.black()); ign.add(body);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.006, 24), new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 1, roughness: 0.25 })); face.position.y = 0.027; ign.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.005, 8, 32), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.028; ign.add(ring);
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x5a4126, roughness: 1, transparent: true, opacity: 0 });
  for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.004 + (i % 3) * 0.002, 6, 5), dirtMat); const a = i * 2.4, r = 0.012 + (i % 4) * 0.005; d.position.set(Math.cos(a) * r, 0.031, Math.sin(a) * r); ign.add(d); }
  function keyModel(worn, tint) {
    const k = new THREE.Group();
    const bow = new THREE.Group(); k.add(bow);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.042, 0.011), new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.55 })); head.position.y = 0.043; bow.add(head);
    const hole = new THREE.Mesh(new THREE.TorusGeometry(0.007, 0.002, 6, 16), M.chrome()); hole.position.set(0, 0.055, 0.006); bow.add(hole);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xc9cdd6, metalness: 1, roughness: 0.25, emissive: tint, emissiveIntensity: 0 });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.004), bladeMat); blade.position.y = -0.008; k.add(blade);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, 0.006), bladeMat); neck.position.y = 0.024; k.add(neck);
    [0.9, 0.5, 1.0, 0.6, 0.85].forEach((h, i) => { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.006 * (worn ? h * 0.35 : h), 0.007, 0.004), bladeMat);
      tooth.position.set(0.006 + 0.003 * (worn ? h * 0.35 : h), 0.012 - i * 0.01, 0); k.add(tooth); });
    k.userData = { bow, bladeMat };
    return k;
  }
  const key = keyModel(false, 0x000000); key.position.set(0, 0.03, 0); ign.add(key);
  // loose keys for the close-up: worn (red) and spare (green)
  const worn = keyModel(true, 0xff2a20), spare = keyModel(false, 0x30ff70);
  [worn, spare].forEach((k) => { k.scale.setScalar(4); k.rotation.z = -Math.PI / 2; scene.add(k); });
  // lock spray: can + nozzle + mist
  const can = new THREE.Group(); scene.add(can);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 20), new THREE.MeshStandardMaterial({ color: 0x1f6fe0, roughness: 0.35, metalness: 0.3 })); can.add(cyl);
  const capm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.03, 16), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 })); capm.position.y = 0.095; can.add(capm);
  const straw = tube([0, 0.1, 0], [-0.1, 0.1, 0], 0.003, new THREE.MeshStandardMaterial({ color: 0xd8262e })); can.add(straw);
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0, depthWrite: false });
  const mist = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 5), mistMat); scene.add(m); return m; });

  return (t, u, o) => {
    const ang = (o.steer ?? 0) + (o.wig ?? 0) * 0.09 * Math.sin(t * 9);
    steer.quaternion.setFromAxisAngle(AX, ang);
    if (lens) lens.material.emissiveIntensity = 0.4 + (o.on ?? 0) * 2.6;
    // key: strain jitter, snap, turn
    const st = o.strain ?? 0, cr = o.crack ?? 0;
    key.rotation.set(0, (o.keyTurn ?? 0) * Math.PI / 2 + st * 0.06 * Math.sin(t * 40), 0);
    key.userData.bow.position.set(cr * 0.02, cr * 0.05, cr * 0.03); key.userData.bow.rotation.set(cr * 0.5, 0, cr * 0.7);
    ringMat.emissive.setHex(o.ok ? 0x30ff70 : 0xff2a20);
    ringMat.emissiveIntensity = Math.max(st, o.ok ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 2.5;
    dirtMat.opacity = o.dirt ?? 0;
    // loose keys
    const wv = o.worn ?? 0, sp = o.spare ?? 0;
    worn.visible = wv > 0.01; spare.visible = sp > 0.01;
    worn.position.set(0.5, 1.5 + (1 - wv) * 0.3 - sp * 0.12, 0.35); worn.rotation.set(0, Math.sin(t * 1.3) * 0.25, -Math.PI / 2);
    spare.position.set(0.5 + (1 - sp) * 0.6, 1.38 + sp * 0.06, 0.35); spare.rotation.set(0, Math.sin(t * 1.3 + 1) * 0.25, -Math.PI / 2);
    worn.userData.bladeMat.emissiveIntensity = (o.wornGlow ?? 0) * 0.8; spare.userData.bladeMat.emissiveIntensity = (o.spareGlow ?? 0) * 0.8;
    // spray can and mist
    const cn = o.can ?? 0;
    can.visible = cn > 0.01; can.position.set(0.52 + (1 - cn) * 0.3, 1.33, 0.08); can.rotation.set(0, 0, -0.35);
    const ms = o.mist ?? 0;
    mistMat.opacity = ms * 0.55;
    mist.forEach((m, i) => { const ph = (t * 1.8 + i / mist.length) % 1;
      m.visible = ms > 0.01; m.position.set(0.47 - ph * 0.07, 1.36 - ph * 0.14, 0.04 - ph * 0.04 + Math.sin(i * 7.1) * 0.012 * ph); m.scale.setScalar(0.6 + ph * 1.6); });
  };
}
