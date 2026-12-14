import * as THREE from 'three';
import {
  BRAND_COLORS,
  createPaverTexture,
  createDarkPadPaverTexture,
  loadImageTexture,
} from '../branding/textures.js';

function buildAutoRickshaw() {
  const auto = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.25 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.15, metalness: 0.65 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.68, 2.35), yellowMat);
  lower.position.y = 0.54;
  lower.castShadow = true;
  auto.add(lower);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.82, 1.95), blackMat);
  upper.position.set(0, 1.28, -0.15);
  upper.castShadow = true;
  auto.add(upper);

  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.55, 0.08), glassMat);
  shield.position.set(0, 1.22, 0.84);
  shield.rotation.x = -0.18;
  auto.add(shield);

  const wGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14);
  [
    [0, 0.24, 0.96],
    [-0.62, 0.24, -0.78],
    [0.62, 0.24, -0.78],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    auto.add(w);
  });

  return auto;
}

function buildCar(bodyColor = 0x71717a, nightMaterials = []) {
  const car = new THREE.Group();
  const paintMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.28, metalness: 0.55 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.7 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.3, metalness: 0.8 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.65, 3.95), paintMat);
  lower.position.y = 0.55;
  lower.castShadow = true;
  car.add(lower);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.58, 2.05), cabinMat);
  cabin.position.set(0, 1.12, -0.15);
  cabin.castShadow = true;
  car.add(cabin);

  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: new THREE.Color(0xfef08a),
    emissiveIntensity: 0.15,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xdc2626),
    emissiveIntensity: 0.2,
  });
  nightMaterials.push(
    { mat: headMat, dayIntensity: 0.15, nightIntensity: 2.2 },
    { mat: tailMat, dayIntensity: 0.2, nightIntensity: 1.8 }
  );

  [-0.64, 0.64].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), headMat);
    hl.position.set(lx, 0.62, 1.98);
    car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), tailMat);
    tl.position.set(lx, 0.66, -1.98);
    car.add(tl);
  });

  const tGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
  const rGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.24, 12);
  [
    [-0.86, 0.32, 1.22],
    [0.86, 0.32, 1.22],
    [-0.86, 0.32, -1.22],
    [0.86, 0.32, -1.22],
  ].forEach(([wx, wy, wz]) => {
    const t = new THREE.Mesh(tGeo, tireMat);
    t.rotation.z = Math.PI / 2;
    t.position.set(wx, wy, wz);
    t.castShadow = true;
    car.add(t);

    const r = new THREE.Mesh(rGeo, rimMat);
    r.rotation.z = Math.PI / 2;
    r.position.set(wx, wy, wz);
    car.add(r);
  });

  return car;
}

function buildPerson(shirtColor = 0xd6d3d1, pantsColor = 0x334155) {
  const person = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6a384, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85 });

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.84, 0.22), pantsMat);
  legs.position.y = 0.42;
  legs.castShadow = true;
  person.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.24), shirtMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  person.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skinMat);
  head.position.y = 1.62;
  head.castShadow = true;
  person.add(head);

  return person;
}

function buildTree(scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 })
  );
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageMat1 = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88 });
  const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.88 });
  [
    [0, 2.5, 0, 1.25, foliageMat1],
    [-0.55, 2.2, 0.35, 0.92, foliageMat2],
    [0.55, 2.25, -0.35, 0.95, foliageMat2],
    [0.15, 3.1, 0.15, 0.88, foliageMat1],
  ].forEach(([cx, cy, cz, r, mat]) => {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    crown.position.set(cx, cy, cz);
    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);
  });

  tree.scale.setScalar(scale);
  return tree;
}

function buildStreetlight(nightMaterials, lights) {
  const poleGroup = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.4, metalness: 0.4 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 6.8, 10), poleMat);
  shaft.position.y = 3.4;
  shaft.castShadow = true;
  poleGroup.add(shaft);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.45, 8), poleMat);
  arm.rotation.z = Math.PI / 2 - 0.22;
  arm.position.set(0.65, 6.9, 0);
  poleGroup.add(arm);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.24), poleMat);
  head.position.set(1.32, 7.05, 0);
  poleGroup.add(head);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xe0f2fe),
    emissiveIntensity: 0.15,
  });
  nightMaterials.push({ mat: bulbMat, dayIntensity: 0.15, nightIntensity: 3.0 });

  const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.18), bulbMat);
  bulb.rotation.x = Math.PI / 2;
  bulb.position.set(1.32, 6.99, 0);
  poleGroup.add(bulb);

  const pt = new THREE.PointLight(0xe0f2fe, 0, 16, 1.7);
  pt.position.set(1.32, 6.75, 0);
  poleGroup.add(pt);
  lights.push(pt);

  return poleGroup;
}

export function buildEnvironment() {
  const group = new THREE.Group();
  group.name = 'Environment';

  const nightMaterials = [];
  const streetLights = [];
  const movingCars = [];

  // 1. Extended Ground Backdrop
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.95 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  outerGround.receiveShadow = true;
  group.add(outerGround);

  // 2. Forecourt Interlocking Pavers (46m x 41m: X -23..+23, Z -21.5..+19.5)
  const paverTex = createPaverTexture();
  const forecourt = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 41),
    new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.85, metalness: 0.04 })
  );
  forecourt.rotation.x = -Math.PI / 2;
  forecourt.position.set(0, 0, -1.0);
  forecourt.receiveShadow = true;
  group.add(forecourt);

  // Dark Charcoal Under-Canopy Pad (18.4m x 18.4m centered at Canopy X=-2.5, Z=+0.5)
  const darkPadTex = createDarkPadPaverTexture();
  const canopyPad = new THREE.Mesh(
    new THREE.PlaneGeometry(18.4, 18.4),
    new THREE.MeshStandardMaterial({ map: darkPadTex, roughness: 0.88 })
  );
  canopyPad.rotation.x = -Math.PI / 2;
  canopyPad.position.set(-2.5, 0.006, 0.5);
  canopyPad.receiveShadow = true;
  group.add(canopyPad);

  // Storm Drain Trench Grate along Front Road Apron (Exit & Entry Driveways)
  const drain = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.03, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.3 })
  );
  drain.position.set(0, 0.01, 19.35);
  group.add(drain);

  // 3. 2-Lane Asphalt Road in Front (Z = 19.7..30.1)
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 10.4),
    new THREE.MeshStandardMaterial({ color: 0x2f3238, roughness: 0.9 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.005, 24.9);
  road.receiveShadow = true;
  group.add(road);

  const lineMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  [-0.14, 0.14].forEach((dz) => {
    const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.11), lineMat);
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.position.set(0, 0.012, 24.9 + dz);
    group.add(centerLine);
  });
  for (let x = -60; x <= 60; x += 6.5) {
    [-2.5, 2.5].forEach((dz) => {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.11), lineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.012, 24.9 + dz);
      group.add(dash);
    });
  }

  // 4. Perimeter Compound Wall on 3 Sides ONLY (Rear, Left, Right — open frontage facing the road)
  const wallMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.steelStone, roughness: 0.82 });
  const wallCapMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.citadelBlue, roughness: 0.55 });

  const addWall = (x, z, w, d, h = 1.85) => {
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    wMesh.position.set(x, h / 2, z);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    group.add(wMesh);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.22, d + 0.06), wallCapMat);
    cap.position.set(x, h + 0.11, z);
    group.add(cap);
  };
  addWall(0, -21.5, 46.4, 0.35);    // Rear Wall
  addWall(-23.0, -1.0, 0.35, 41.4); // Left Wall
  addWall(23.0, -1.0, 0.35, 41.4);  // Right Wall

  // 5. Vegetation ONLY along Left Side (away from Upper-Right Process Area!)
  // Process Area (Upper-Right Corner) is kept 100% vegetation-free per user requirement & sketch.
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.95 });
  const leftLawn = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 29.0), lawnMat);
  leftLawn.position.set(-21.7, 0.07, 3.2);
  leftLawn.receiveShadow = true;
  group.add(leftLawn);

  for (let z = -11.0; z <= 17.5; z += 1.2) {
    const isWhite = Math.round(z * 2) % 2 === 0;
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 1.18),
      new THREE.MeshStandardMaterial({ color: isWhite ? 0xf8fafc : 0x1e293b, roughness: 0.8 })
    );
    curb.position.set(-20.5, 0.09, z);
    group.add(curb);
  }

  // Trees only on the Left perimeter (south of Sales Office)
  [-9.5, -2.5, 4.5, 11.5].forEach((tz, i) => {
    const t = buildTree(0.92 + (i % 3) * 0.12);
    t.position.set(-21.7, 0.12, tz);
    group.add(t);
  });

  // 6. Welcome Billboard ("SGL SABARMATI CNG STATION") along Lower-Right Drive Lane (below Process Area)
  const bbTex = loadImageTexture('./assets/billboard.png');
  const bbGroup = new THREE.Group();
  bbGroup.position.set(20.8, 0, 5.5);
  bbGroup.rotation.y = -Math.PI / 2;
  group.add(bbGroup);

  const bbFrameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 });
  [-2.2, 2.2].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 3.6, 10), bbFrameMat);
    leg.position.set(px, 1.8, 0);
    leg.castShadow = true;
    bbGroup.add(leg);
  });
  const bbMat = new THREE.MeshStandardMaterial({
    map: bbTex,
    emissiveMap: bbTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.05,
    roughness: 0.35,
  });
  nightMaterials.push({ mat: bbMat, dayIntensity: 0.05, nightIntensity: 0.75 });
  const bbBoard = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.1, 0.16), [
    bbFrameMat, bbFrameMat, bbFrameMat, bbFrameMat, bbMat, bbFrameMat,
  ]);
  bbBoard.position.y = 3.15;
  bbBoard.castShadow = true;
  bbGroup.add(bbBoard);

  // 7. Perimeter LED Streetlights (LP positions along Left & Right walls per Sketch)
  [
    [-21.8, -10.5, 0],
    [-21.8, 0.5, 0],
    [-21.8, 12.5, 0],
    [21.8, -4.5, Math.PI],
    [21.8, 6.5, Math.PI],
    [21.8, 16.5, Math.PI],
  ].forEach(([sx, sz, rot]) => {
    const sl = buildStreetlight(nightMaterials, streetLights);
    sl.position.set(sx, 0, sz);
    sl.rotation.y = rot;
    group.add(sl);
  });

  // 8. Scale Vehicles & People (India Left-Hand Traffic Flow: Enter Left -> Fuel -> Exit Right)
  // CNG Auto-Rickshaw fueling at Bay 2 facing toward Exit (+X)
  const auto = buildAutoRickshaw();
  auto.position.set(3.2, 0, 3.0);
  auto.rotation.y = Math.PI / 2;
  group.add(auto);

  // Hatchback entering from Left Entry toward Bay 1
  const hatch = buildCar(0x64748b, nightMaterials);
  hatch.position.set(-12.5, 0, 8.8);
  hatch.rotation.y = 0.65;
  group.add(hatch);

  // Passing Highway Cars — India Keep-Left Traffic (Near lane Z=22.5 moves +X, Far lane Z=27.3 moves -X)
  const roadCar1 = buildCar(0x94a3b8, nightMaterials);
  roadCar1.position.set(-18, 0, 22.5);
  roadCar1.rotation.y = Math.PI / 2;
  group.add(roadCar1);
  movingCars.push({ mesh: roadCar1, speed: 6.5, minX: -55, maxX: 55, dir: 1 });

  const roadCar2 = buildCar(0x334155, nightMaterials);
  roadCar2.position.set(22, 0, 27.3);
  roadCar2.rotation.y = -Math.PI / 2;
  group.add(roadCar2);
  movingCars.push({ mesh: roadCar2, speed: 7.5, minX: -55, maxX: 55, dir: -1 });

  // Scale People
  const p1 = buildPerson(0xe2e8f0, 0x3f3f46);
  p1.position.set(-4.8, 0, 3.2);
  p1.rotation.y = 0.5;
  group.add(p1);

  const p2 = buildPerson(0x1f2937, 0x334155);
  p2.position.set(-16.5, 0, -12.5);
  p2.rotation.y = 0.2;
  group.add(p2);

  const p3 = buildPerson(BRAND_COLORS.blue, 0x1e293b);
  p3.position.set(1.8, 0, 3.3);
  p3.rotation.y = 1.2;
  group.add(p3);

  return { group, nightMaterials, streetLights, movingCars };
}
