import * as THREE from 'three';

// Scene #1 (only): three.js + 3D fog (robusta) compatible con index.html.

const canvas = document.getElementById('c');
const uiLevel = document.getElementById('uiLevel');
const hint = document.getElementById('uiHint');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setClearColor(0x0b1020, 1);

renderer.setPixelRatio(Math.min(window.devicePixelRatio ?? 1, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);

const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 100);
camera.position.set(0, 0.9, 2.7);

// Lights
scene.add(new THREE.HemisphereLight(0xffffff, 0x223355, 0.9));
const dir = new THREE.DirectionalLight(0xffffff, 1.2);
dir.position.set(3, 4, 2);
scene.add(dir);

// Subtle grid
const grid = new THREE.GridHelper(20, 20, 0x334155, 0x334155);
grid.position.y = -1;
grid.material.opacity = 0.25;
grid.material.transparent = true;
scene.add(grid);

// Target "kuma-like" proxy for the first scene.
const kulaGeo = new THREE.SphereGeometry(0.35, 64, 64);
const kulaMat = new THREE.MeshStandardMaterial({
  color: 0x4cc9f0,
  metalness: 0.25,
  roughness: 0.35,
  emissive: 0x220022,
  emissiveIntensity: 0.25,
});
const kula = new THREE.Mesh(kulaGeo, kulaMat);
kula.position.set(0, -0.05, 0);
scene.add(kula);

// Fog 3D nativa de three (evita TSL/webgpu).
scene.fog = new THREE.FogExp2(0x050208, 0.9);

// Animation
let start = performance.now();
function animate() {
  const t = (performance.now() - start) / 1000;

  kula.rotation.y = t * 0.6;
  kula.rotation.x = Math.sin(t * 0.5) * 0.15;

  if (kula.material && 'emissiveIntensity' in kula.material) {
    kula.material.emissiveIntensity = 0.18 + 0.08 * Math.sin(t * 0.7);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// UI (scene #1 only)
if (uiLevel) uiLevel.textContent = 'I. La Nimiedad / algo apenas existe';
if (hint) hint.style.display = 'none';

animate();

