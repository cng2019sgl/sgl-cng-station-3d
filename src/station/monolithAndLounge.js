import * as THREE from 'three';
import {
  BRAND_COLORS,
  createMonolithTextures,
  createLoungeFasciaTexture,
  createAirShedFasciaTexture,
  createEntryExitTexture,
  loadImageTexture,
} from '../branding/textures.js';

function createDShapePlanter(width, depth, radius) {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw, hd);
  const s = new THREE.Shape();
  s.moveTo(-hw, -hd);
  s.lineTo(hw, -hd);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.closePath();
  return s;
}

/**
 * Builds the Central Buffer Strip (Black Granite D-Area + Monolith + High-Mast + Waiting Lounge),
 * Air Filling Shed at the Exit lane, and Entry/Exit Totems per the reference site plan.
 */
export function buildMonolithAndLounge() {
  const group = new THREE.Group();
  group.name = 'MonolithAndLounge';

  const nightMaterials = [];
  const localLights = [];
  const logoTex = loadImageTexture('./assets/sgl_logo.png');

  // --- 1. CENTRAL BUFFER STRIP at Road Frontage Center (X = 0, Z = +17.4) ---
  const bufferGroup = new THREE.Group();
  bufferGroup.position.set(0, 0, 17.4);
  group.add(bufferGroup);

  // Symmetrical Black Granite D-Area Buffer Strip (8.2m x 3.4m)
  const dWidth = 8.2;
  const dDepth = 3.4;
  const dShape = createDShapePlanter(dWidth, dDepth, 1.55);
  const graniteMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.blackGranite,
    roughness: 0.35,
    metalness: 0.15,
  });

  const dCurbGeo = new THREE.ExtrudeGeometry(dShape, { depth: 0.42, bevelEnabled: false, curveSegments: 16 });
  dCurbGeo.rotateX(Math.PI / 2);
  const dCurb = new THREE.Mesh(dCurbGeo, graniteMat);
  dCurb.position.y = 0.42;
  dCurb.castShadow = true;
  dCurb.receiveShadow = true;
  bufferGroup.add(dCurb);

  const dGrassGeo = new THREE.ExtrudeGeometry(dShape, { depth: 0.04, bevelEnabled: false, curveSegments: 16 });
  dGrassGeo.rotateX(Math.PI / 2);
  const dGrass = new THREE.Mesh(
    dGrassGeo,
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.95 })
  );
  dGrass.scale.set(0.93, 1, 0.87);
  dGrass.position.y = 0.44;
  dGrass.receiveShadow = true;
  bufferGroup.add(dGrass);

  // Ornamental shrubs inside Central Buffer Strip
  const bushGeo = new THREE.DodecahedronGeometry(0.26, 1);
  const shrubPalette = [0x65a30d, 0x4d7c0f, 0x84cc16, 0xa3e635];
  for (let i = 0; i < 22; i++) {
    const px = -3.3 + (i / 21) * 6.6;
    if (Math.abs(px + 1.35) < 1.15 || Math.abs(px - 1.65) < 0.6) continue;
    [-0.85, 0.65].forEach((pz, row) => {
      const bush = new THREE.Mesh(
        bushGeo,
        new THREE.MeshStandardMaterial({
          color: shrubPalette[(i + row) % shrubPalette.length],
          roughness: 0.9,
        })
      );
      bush.position.set(px, 0.54 + ((i + row) % 2) * 0.07, pz);
      bush.scale.set(1.1, 0.78, 1.1);
      bush.castShadow = true;
      bufferGroup.add(bush);
    });
  }

  // --- 2. Official 3-Band Curved S-Wave Monolith inside Central Buffer Strip (X = -1.35) ---
  // Facing perpendicular to the road (rotation.y = Math.PI / 2) for oncoming & departing traffic visibility
  const monolith = new THREE.Group();
  monolith.position.set(-1.35, 0.42, 0.15);
  monolith.rotation.y = Math.PI / 2;
  bufferGroup.add(monolith);

  const pedMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blackGranite, roughness: 0.4 });
  const ped = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.35, 0.82), pedMat);
  ped.position.y = 0.175;
  ped.castShadow = true;
  monolith.add(ped);

  let currentRate = '82.00';
  let loadedLogoImg = null;
  const monoTexInit = createMonolithTextures(currentRate, null);

  const monoFaceMat = new THREE.MeshStandardMaterial({
    map: monoTexInit.map,
    emissiveMap: monoTexInit.emissiveMap,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.15,
    roughness: 0.28,
    metalness: 0.12,
  });
  nightMaterials.push({ mat: monoFaceMat, dayIntensity: 0.15, nightIntensity: 1.5 });

  const sideCanvas = document.createElement('canvas');
  sideCanvas.width = 64;
  sideCanvas.height = 512;
  const sctx = sideCanvas.getContext('2d');
  sctx.fillStyle = BRAND_COLORS.white;
  sctx.fillRect(0, 0, 64, 154);
  sctx.fillStyle = BRAND_COLORS.blue;
  sctx.fillRect(0, 154, 64, 168);
  sctx.fillStyle = BRAND_COLORS.green;
  sctx.fillRect(0, 322, 64, 190);
  const sideTex = new THREE.CanvasTexture(sideCanvas);
  sideTex.colorSpace = THREE.SRGBColorSpace;
  const monoSideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.32 });

  const monoBody = new THREE.Mesh(new THREE.BoxGeometry(1.80, 7.00, 0.60), [
    monoSideMat,
    monoSideMat,
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.white, roughness: 0.3 }),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.35 }),
    monoFaceMat,
    monoFaceMat,
  ]);
  monoBody.position.y = 3.50;
  monoBody.castShadow = true;
  monoBody.receiveShadow = true;
  monolith.add(monoBody);

  const imgLoader = new Image();
  imgLoader.onload = () => {
    loadedLogoImg = imgLoader;
    updateRate(currentRate);
  };
  imgLoader.src = './assets/sgl_logo.png';

  // --- 3. High-Mast Pole (14.5m tall) inside Central Buffer Strip (X = +1.65), perpendicular to road ---
  const mastGroup = new THREE.Group();
  mastGroup.position.set(1.65, 0.42, 0.15);
  mastGroup.rotation.y = Math.PI / 2;
  bufferGroup.add(mastGroup);

  const mastPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.2, 14.5, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.45 })
  );
  mastPole.position.y = 7.25;
  mastPole.castShadow = true;
  mastGroup.add(mastPole);

  const logoBoxMat = new THREE.MeshStandardMaterial({
    map: logoTex,
    emissiveMap: logoTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.08,
    roughness: 0.25,
  });
  nightMaterials.push({ mat: logoBoxMat, dayIntensity: 0.08, nightIntensity: 1.15 });
  const logoFrameMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.35 });

  const mastSign = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.1, 0.28), [
    logoFrameMat, logoFrameMat, logoFrameMat, logoFrameMat, logoBoxMat, logoBoxMat,
  ]);
  mastSign.position.y = 14.2;
  mastSign.castShadow = true;
  mastGroup.add(mastSign);

  // --- 4. Waiting / Customer Lounge directly behind Central Buffer Strip (Z = -3.15 relative to buffer) ---
  const lounge = new THREE.Group();
  lounge.position.set(0, 0, -3.15);
  bufferGroup.add(lounge);

  const loungeDeck = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.20, 2.7),
    new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.85 })
  );
  loungeDeck.position.y = 0.10;
  loungeDeck.receiveShadow = true;
  loungeDeck.castShadow = true;
  lounge.add(loungeDeck);

  const postMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.white, roughness: 0.38 });
  [
    [-2.15, -1.0],
    [2.15, -1.0],
    [-2.15, 1.0],
    [2.15, 1.0],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 0.16), postMat);
    p.position.set(px, 1.52, pz);
    p.castShadow = true;
    lounge.add(p);
  });

  const loungeFasciaTex = createLoungeFasciaTexture();
  const loungeBlueMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blue, roughness: 0.3 });
  const loungeFrontMat = new THREE.MeshStandardMaterial({ map: loungeFasciaTex, roughness: 0.3 });
  const loungeRoof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.50, 2.9), [
    loungeBlueMat,
    loungeBlueMat,
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.6 }),
    loungeFrontMat,
    loungeFrontMat,
  ]);
  loungeRoof.position.y = 3.05;
  loungeRoof.castShadow = true;
  lounge.add(loungeRoof);

  const loungeOrangeCap = new THREE.Mesh(
    new THREE.BoxGeometry(5.58, 0.12, 3.08),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.orange, roughness: 0.3 })
  );
  loungeOrangeCap.position.y = 3.36;
  lounge.add(loungeOrangeCap);

  const loungeGreenTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.44, 0.05, 2.94),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.32 })
  );
  loungeGreenTrim.position.y = 2.78;
  lounge.add(loungeGreenTrim);

  const loungePt = new THREE.PointLight(0xfef3c7, 0, 9, 1.6);
  loungePt.position.set(0, 2.6, 0);
  lounge.add(loungePt);
  localLights.push(loungePt);

  const benchMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5, metalness: 0.5 });
  [-1.15, 1.15].forEach((bx) => {
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.72), benchMat);
    top.position.set(bx, 0.88, 0);
    top.castShadow = true;
    lounge.add(top);
    [-0.62, 0.62].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.6), benchMat);
      leg.position.set(bx + lx, 0.54, 0);
      lounge.add(leg);
    });
  });

  const bollardMetal = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.4, metalness: 0.5 });
  const bollardRed = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  [
    [-2.8, -1.4], [-1.4, -1.4], [0, -1.4], [1.4, -1.4], [2.8, -1.4],
    [-2.8, 0], [2.8, 0],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 10), bollardMetal);
    b.position.set(bx, 0.45, bz);
    b.castShadow = true;
    lounge.add(b);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.14, 10), bollardRed);
    tip.position.set(bx, 0.84, bz);
    lounge.add(tip);
  });

  // --- 5. Dedicated Air Filling Shed AT THE EXIT (India LHT -> Right Side Exit Lane, X = +18.2, Z = +13.5) ---
  const airShed = new THREE.Group();
  airShed.position.set(18.2, 0, 13.5);
  airShed.rotation.y = -Math.PI / 2; // Faces into the Right Exit driveway lane (-X)
  group.add(airShed);

  const airPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.1, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.85 })
  );
  airPad.position.y = 0.05;
  airPad.receiveShadow = true;
  airShed.add(airPad);

  [-0.5, 0.5].forEach((ax) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.20, 2.0, 0.20), postMat);
    col.position.set(ax, 1.05, -0.35);
    col.castShadow = true;
    airShed.add(col);
  });

  const airTex = createAirShedFasciaTexture();
  const airFrontMat = new THREE.MeshStandardMaterial({
    map: airTex.map,
    emissiveMap: airTex.emissiveMap,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.0,
    roughness: 0.3,
  });
  nightMaterials.push({ mat: airFrontMat, dayIntensity: 0.0, nightIntensity: 1.35 });

  const airBlueMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blue, roughness: 0.3 });
  const airMain = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.40, 1.58), [
    airBlueMat, airBlueMat,
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.5 }),
    airFrontMat, airFrontMat,
  ]);
  airMain.position.set(0, 2.35, 0);
  airMain.castShadow = true;
  airShed.add(airMain);

  const airOrange = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.125, 1.68),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.orange, roughness: 0.3 })
  );
  airOrange.position.set(0, 2.61, 0);
  airShed.add(airOrange);

  const airGreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.075, 1.52),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.3 })
  );
  airGreen.position.set(0, 2.11, 0);
  airShed.add(airGreen);

  const inflator = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 1.25, 0.30),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blue, roughness: 0.35 })
  );
  inflator.position.set(0, 0.72, 0.18);
  inflator.castShadow = true;
  airShed.add(inflator);

  const inflatorCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.34),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.orange, roughness: 0.35 })
  );
  inflatorCap.position.set(0, 1.38, 0.18);
  airShed.add(inflatorCap);

  // --- 6. Entry & Exit Totems flanking the Central Buffer Strip & Exit/Entry Lanes ---
  const buildEntryExitTotem = (label, arrowDir, x, z, rotY) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(x, 0, z);
    tGroup.rotation.y = rotY;

    const texPair = createEntryExitTexture(label, arrowDir);
    const faceMat = new THREE.MeshStandardMaterial({
      map: texPair.map,
      emissiveMap: texPair.emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.0,
      roughness: 0.28,
    });
    nightMaterials.push({ mat: faceMat, dayIntensity: 0.0, nightIntensity: 1.3 });

    const sideBlue = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blue, roughness: 0.3 });
    const whiteCore = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.white, roughness: 0.32 });

    const blueLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.35), sideBlue);
    blueLeg.position.set(arrowDir === 'left' ? 0.16 : -0.16, 0.46, 0);
    blueLeg.castShadow = true;
    tGroup.add(blueLeg);

    const whiteInner = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.90, 0.28), whiteCore);
    whiteInner.position.set(arrowDir === 'left' ? -0.05 : 0.05, 0.45, 0);
    tGroup.add(whiteInner);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.35), [
      sideBlue, sideBlue, sideBlue, sideBlue, faceMat, faceMat,
    ]);
    head.position.set(0, 1.04, 0);
    head.castShadow = true;
    tGroup.add(head);

    group.add(tGroup);
  };

  // India Left-Hand Drive System: Entry on Left (-X), Exit on Right (+X)
  buildEntryExitTotem('ENTRY', 'left', -4.9, 17.5, 0);
  buildEntryExitTotem('EXIT', 'right', 4.9, 17.5, 0);

  function updateRate(newRate) {
    currentRate = (newRate || '82.00').trim().slice(0, 6);
    const updated = createMonolithTextures(currentRate, loadedLogoImg);
    monoFaceMat.map.dispose();
    monoFaceMat.emissiveMap.dispose();
    monoFaceMat.map = updated.map;
    monoFaceMat.emissiveMap = updated.emissiveMap;
    monoFaceMat.needsUpdate = true;
  }

  return { group, nightMaterials, localLights, updateRate };
}
