import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './style.css';
import { buildCanopySystem } from './station/canopy.js';
import { buildMonolithAndLounge } from './station/monolithAndLounge.js';
import { buildSalesOfficeAndCascade } from './station/salesOfficeAndCascade.js';
import { buildEnvironment } from './station/environment.js';
import { buildAnnotations } from './station/annotations.js';

const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();

// Gradient Sky Dome
function createSkyTexture(isNight) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  if (isNight) {
    g.addColorStop(0.0, '#040814');
    g.addColorStop(0.45, '#0f172a');
    g.addColorStop(0.72, '#1e293b');
    g.addColorStop(1.0, '#0f172a');
  } else {
    g.addColorStop(0.0, '#3b82f6');
    g.addColorStop(0.48, '#93c5fd');
    g.addColorStop(0.75, '#dbeafe');
    g.addColorStop(1.0, '#f1f5f9');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const daySkyTex = createSkyTexture(false);
const nightSkyTex = createSkyTexture(true);
const skyGeo = new THREE.SphereGeometry(160, 24, 16);
const skyMat = new THREE.MeshBasicMaterial({ map: daySkyTex, side: THREE.BackSide, depthWrite: false });
const skyDome = new THREE.Mesh(skyGeo, skyMat);
scene.add(skyDome);

scene.fog = new THREE.FogExp2(0xdbeafe, 0.0045);

// Starfield for Night Mode
const starCount = 350;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI * 0.42;
  const r = 140;
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.cos(phi) + 8;
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.7, transparent: true, opacity: 0.0 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// Camera & OrbitControls
const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.25, 350);
camera.position.set(24, 12.5, 35);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(-0.5, 2.5, 1.0);
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.minDistance = 5;
controls.maxDistance = 85;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.45;

// Global Lighting
const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.1);
sunLight.position.set(26, 34, 24);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 110;
sunLight.shadow.camera.left = -34;
sunLight.shadow.camera.right = 34;
sunLight.shadow.camera.top = 34;
sunLight.shadow.camera.bottom = -34;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Build Station Modules
const canopy = buildCanopySystem();
const monolithLounge = buildMonolithAndLounge();
const salesCascade = buildSalesOfficeAndCascade();
const env = buildEnvironment();

scene.add(canopy.group);
scene.add(monolithLounge.group);
scene.add(salesCascade.group);
scene.add(env.group);

const annotations = buildAnnotations(scene);

// Collect dynamic night emissives & point lights
const allNightMaterials = [
  ...canopy.nightMaterials,
  ...monolithLounge.nightMaterials,
  ...salesCascade.nightMaterials,
  ...env.nightMaterials,
];
const allCanopyLights = [...canopy.canopyLights, ...monolithLounge.localLights, ...salesCascade.localLights];
const allStreetLights = [...env.streetLights];

// Day / Night Transition State
let isNight = false;
function applyLightingMode(night) {
  isNight = night;
  if (night) {
    skyMat.map = nightSkyTex;
    skyMat.needsUpdate = true;
    scene.fog.color.setHex(0x0b1222);
    scene.fog.density = 0.0065;
    starMat.opacity = 0.85;
    hemiLight.color.setHex(0x3b82f6);
    hemiLight.groundColor.setHex(0x0f172a);
    hemiLight.intensity = 0.42;
    sunLight.color.setHex(0x93c5fd);
    sunLight.intensity = 0.48;
    sunLight.position.set(-22, 28, -18);
    renderer.toneMappingExposure = 1.18;

    allNightMaterials.forEach((item) => {
      item.mat.emissiveIntensity = item.nightIntensity;
    });
    allCanopyLights.forEach((pt) => {
      pt.intensity = 22;
    });
    allStreetLights.forEach((pt) => {
      pt.intensity = 18;
    });
  } else {
    skyMat.map = daySkyTex;
    skyMat.needsUpdate = true;
    scene.fog.color.setHex(0xdbeafe);
    scene.fog.density = 0.0042;
    starMat.opacity = 0.0;
    hemiLight.color.setHex(0xe0f2fe);
    hemiLight.groundColor.setHex(0x94a3b8);
    hemiLight.intensity = 0.95;
    sunLight.color.setHex(0xfffbeb);
    sunLight.intensity = 2.1;
    sunLight.position.set(26, 34, 24);
    renderer.toneMappingExposure = 1.08;

    allNightMaterials.forEach((item) => {
      item.mat.emissiveIntensity = item.dayIntensity;
    });
    allCanopyLights.forEach((pt) => {
      pt.intensity = 0;
    });
    allStreetLights.forEach((pt) => {
      pt.intensity = 0;
    });
  }
}
applyLightingMode(false);

// Camera Presets aligned to the reference Site Plan
const CAMERA_PRESETS = {
  hero: { pos: new THREE.Vector3(24, 12.5, 35), target: new THREE.Vector3(-0.5, 2.5, 1.0) },
  front: { pos: new THREE.Vector3(0, 4.2, 34), target: new THREE.Vector3(-1.0, 3.2, 2.0) },
  aerial: { pos: new THREE.Vector3(0, 44, 24), target: new THREE.Vector3(0, 0.5, -1.0) },
  monolith: { pos: new THREE.Vector3(-12.5, 4.4, 24.5), target: new THREE.Vector3(0, 3.8, 16.5) },
  islands: { pos: new THREE.Vector3(17.5, 4.2, 23.0), target: new THREE.Vector3(-1.0, 2.2, 4.5) },
  office: { pos: new THREE.Vector3(-14.2, 3.4, -3.5), target: new THREE.Vector3(-14.2, 2.4, -17.5) },
  cascade: { pos: new THREE.Vector3(11.5, 7.0, 2.5), target: new THREE.Vector3(13.8, 1.5, -14.8) },
};

let camAnim = null;
function flyToPreset(key) {
  const preset = CAMERA_PRESETS[key];
  if (!preset) return;
  camAnim = {
    startPos: camera.position.clone(),
    endPos: preset.pos.clone(),
    startTarget: controls.target.clone(),
    endTarget: preset.target.clone(),
    progress: 0,
  };
}

// UI Bindings
const btnDayNight = document.getElementById('btn-day-night');
const lightingLabel = document.getElementById('lighting-label');
btnDayNight.addEventListener('click', () => {
  applyLightingMode(!isNight);
  btnDayNight.classList.toggle('active-day', !isNight);
  btnDayNight.classList.toggle('active-night', isNight);
  lightingLabel.textContent = isNight ? 'Night Mode' : 'Day Mode';
});

const btnAnnotations = document.getElementById('btn-annotations');
let showAnnotations = false;
btnAnnotations.addEventListener('click', () => {
  showAnnotations = !showAnnotations;
  annotations.setVisible(showAnnotations);
  btnAnnotations.classList.toggle('active', showAnnotations);
});

const btnAutoRotate = document.getElementById('btn-autorotate');
btnAutoRotate.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  btnAutoRotate.classList.toggle('active', controls.autoRotate);
});

const specsDrawer = document.getElementById('specs-drawer');
const btnPanelToggle = document.getElementById('btn-panel-toggle');
const btnCloseDrawer = document.getElementById('btn-close-drawer');
btnPanelToggle.addEventListener('click', () => {
  const open = specsDrawer.classList.toggle('open');
  btnPanelToggle.classList.toggle('active', open);
});
btnCloseDrawer.addEventListener('click', () => {
  specsDrawer.classList.remove('open');
  btnPanelToggle.classList.remove('active');
});

document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    flyToPreset(btn.dataset.cam);
  });
});

const rateInput = document.getElementById('rate-input');
document.getElementById('btn-update-rate').addEventListener('click', () => {
  monolithLounge.updateRate(rateInput.value);
});
rateInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') monolithLounge.updateRate(rateInput.value);
});

// Cancel fly-to if user grabs orbit controls
controls.addEventListener('start', () => {
  camAnim = null;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (camAnim) {
    camAnim.progress = Math.min(1, camAnim.progress + dt * 1.8);
    const t = 1 - Math.pow(1 - camAnim.progress, 3); // easeOutCubic
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
    if (camAnim.progress >= 1) camAnim = null;
  }

  // Gently drive highway cars along front road
  env.movingCars.forEach((c) => {
    c.mesh.position.x += c.speed * c.dir * dt;
    if (c.dir > 0 && c.mesh.position.x > c.maxX) c.mesh.position.x = c.minX;
    if (c.dir < 0 && c.mesh.position.x < c.minX) c.mesh.position.x = c.maxX;
  });

  controls.update();
  annotations.update(camera);
  renderer.render(scene, camera);
}
animate();
