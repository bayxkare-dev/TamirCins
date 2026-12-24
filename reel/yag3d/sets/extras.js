// Shorts 49 (yağ lekesi): oil puddle + falling drops, drain plug with washer, fork seal with an oil film,
// engine gasket line with a wet sheen, chain lube drops, oil warning on the rear tyre / front disc. Pure function of (t, o).
export function yagExtras({ scene, MB, tube, M, THREE }) {
  const bike = MB.bike;
  const oilMat = () => new THREE.MeshPhysicalMaterial({ color: 0x120b04, metalness: 0.2, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0 });
  // puddle on the ground under the engine (scene space, not tilted with the bike)
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48), oilMat()); puddle.rotation.x = -Math.PI / 2; puddle.position.set(0.08, 0.004, 0.02);
  puddle.renderOrder = 1; puddle.receiveShadow = true; scene.add(puddle);
  const sheen = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 48), new THREE.MeshBasicMaterial({ color: 0x6a5a8a, transparent: true, opacity: 0, depthWrite: false }));
  sheen.rotation.x = -Math.PI / 2; sheen.position.set(0.08, 0.005, 0.02); scene.add(sheen);
  // drops
  const dropMat = oilMat(); dropMat.opacity = 1; dropMat.transparent = false;
  const drops = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), dropMat); d.scale.set(1, 1.5, 1); scene.add(d); return d; });

  // drain plug under the engine (hex bolt + copper washer)
  const plugG = new THREE.Group(); plugG.position.set(0.04, 0.385, 0.02); bike.add(plugG);
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 6), new THREE.MeshStandardMaterial({ color: 0xb8bcc6, metalness: 1, roughness: 0.3 })); hex.position.y = -0.03; plugG.add(hex);
  const washerMat = new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 1, roughness: 0.35, emissive: 0xff7a20, emissiveIntensity: 0 });
  const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.006, 24), washerMat); washer.position.y = -0.012; plugG.add(washer);
  const wetPlug = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), oilMat()); wetPlug.position.y = -0.045; plugG.add(wetPlug);

  // fork: seal ring + oil film on the left tube (z +0.07)
  const fz = 0.07, A = new THREE.Vector3(MB.fx, MB.R, fz), B = new THREE.Vector3(0.5, 1.12, fz);
  const at = (h) => A.clone().lerp(B, h);
  const sealMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5, emissive: 0xff6a10, emissiveIntensity: 0 });
  const seal = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.009, 8, 24), sealMat); seal.position.copy(at(0.32));
  seal.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), B.clone().sub(A).normalize()); bike.add(seal);
  const lower = tube(at(0.05).toArray(), at(0.32).toArray(), 0.034, new THREE.MeshStandardMaterial({ color: 0x2a2c31, metalness: 0.6, roughness: 0.4 })); bike.add(lower);
  const film = tube(at(0.12).toArray(), at(0.45).toArray(), 0.029, oilMat()); bike.add(film);

  // engine gasket line (between the top and bottom halves) + a wet patch under it
  const gasketMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, emissive: 0xff8a20, emissiveIntensity: 0 });
  const gasket = new THREE.Mesh(new THREE.BoxGeometry(0.435, 0.012, 0.275), gasketMat); gasket.position.set(0.1, 0.6, 0); bike.add(gasket);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.12), oilMat()); wet.position.set(0.12, 0.54, 0.132); bike.add(wet);

  // chain lube (light amber) drops on the lower chain run, -z side
  const lubeMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a040, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0 });
  const lube = [0, 1, 2, 3].map((i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), lubeMat); d.position.set(MB.rx + 0.12 + i * 0.14, MB.R - 0.13 + i * 0.012, -0.1); bike.add(d); return d; });

  // warnings: oil on the rear tyre tread, red glow ring on the front disc
  const tyreOil = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.098, 12, 40, Math.PI * 0.5), oilMat()); tyreOil.position.set(MB.rx, MB.R, 0); tyreOil.rotation.z = Math.PI * 1.2; bike.add(tyreOil);
  const discRing = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.012, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff2a20, transparent: true, opacity: 0, depthWrite: false }));
  discRing.position.set(MB.fx, MB.R, 0.08); bike.add(discRing);

  const SRC = { plug: () => plugG.localToWorld(new THREE.Vector3(0, -0.06, 0)), fork: () => bike.localToWorld(at(0.06)), gasket: () => bike.localToWorld(new THREE.Vector3(0.12, 0.47, 0.14)) };
  return (t, u, o) => {
    bike.updateMatrixWorld(true);
    const pd = o.puddle ?? 0;
    puddle.scale.set(0.05 + pd * 0.38, 0.05 + pd * 0.26, 1); puddle.material.opacity = pd > 0 ? 0.92 : 0;
    sheen.scale.copy(puddle.scale); sheen.material.opacity = pd * 0.18;
    const dr = o.drip ?? 0, src = SRC[o.src || 'plug']();
    drops.forEach((d, i) => {
      const ph = (t * 0.9 + i / 3) % 1;
      const fall = Math.max(0, (ph - 0.45) / 0.55);
      d.visible = dr > 0;
      d.position.set(src.x, src.y - fall * fall * (src.y - 0.01), src.z);
      d.scale.set(0.6 + (ph < 0.45 ? ph / 0.45 : 1) * 0.4, (0.6 + (ph < 0.45 ? ph / 0.45 : 1) * 0.4) * (1 + fall * 0.8), 1);
    });
    hex.rotation.y = (o.plugTurn ?? 0) * Math.PI * 1.5;
    plugG.position.y = 0.385 - (o.plugLoose ?? 0) * 0.012;
    washerMat.emissiveIntensity = (o.washer ?? 0) * (0.6 + 0.4 * Math.sin(t * 8)) * 2.5;
    wetPlug.material.opacity = (o.plugWet ?? 0) * 0.9;
    sealMat.emissiveIntensity = (o.seal ?? 0) * (0.6 + 0.4 * Math.sin(t * 8)) * 2.5;
    film.material.opacity = (o.forkOil ?? 0) * 0.85;
    gasketMat.emissiveIntensity = (o.gasket ?? 0) * (0.6 + 0.4 * Math.sin(t * 8)) * 2.5;
    wet.material.opacity = (o.wet ?? 0) * 0.9;
    lubeMat.opacity = o.lube ?? 0;
    tyreOil.material.opacity = (o.tyre ?? 0) * 0.85;
    discRing.material.opacity = (o.disc ?? 0) * (0.55 + 0.35 * Math.sin(t * 9));
  };
}
