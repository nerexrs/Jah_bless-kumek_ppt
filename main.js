import * as THREE from 'three';

const canvas = document.getElementById('c-webgl') || document.getElementById('c');
if (!canvas) throw new Error('No canvas found. Expected #c-webgl or #c');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio ?? 1, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);

const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 100);
camera.position.set(2.2, 1.4, 2.8);

// Luces
const hemi = new THREE.HemisphereLight(0xffffff, 0x223355, 0.9);
scene.add(hemi);

const dir = new THREE.DirectionalLight(0xffffff, 1.2);
dir.position.set(3, 4, 2);
scene.add(dir);

// Geometría
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({
  color: 0x4cc9f0,
  metalness: 0.25,
  roughness: 0.35,
});

const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Fundo con cuadrícula sutil
const grid = new THREE.GridHelper(20, 20, 0x334155, 0x334155);
grid.position.y = -1;
grid.material.opacity = 0.25;
grid.material.transparent = true;
scene.add(grid);

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

let t0 = performance.now();
function animate() {
  const t = performance.now();
  const dt = (t - t0) / 1000;
  t0 = t;

  cube.rotation.x += dt * 0.8;
  cube.rotation.y += dt * 1.0;

  // ligeros ajustes de cámara
  camera.position.x = 2.2 * Math.cos(t / 2000);
  camera.position.z = 2.8 * Math.sin(t / 2000);
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();

