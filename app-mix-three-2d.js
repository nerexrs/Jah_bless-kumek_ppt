import * as THREE from 'three';

// Reutilizamos TODA la lógica 2D que ya existe (click/levels/lerp/draw)
// pero pasando a dibujar sobre un <canvas id="c2d"> encima del WebGL.

import { RendererScene } from './scenes/RendererScene.js'

const canvas2d = document.getElementById('c2d')
const ctx2d = canvas2d.getContext('2d', { alpha: true })

const uiLevel = document.getElementById('uiLevel')
const bar0 = document.getElementById('bar0')
const bar1 = document.getElementById('bar1')
const bar2 = document.getElementById('bar2')
const hint = document.getElementById('uiHint')

const DPR = Math.min(window.devicePixelRatio || 1, 2)

const LevelConfig = [
  {
    fogAlpha: 0.92,
    coinAlpha: 0,
    coinGlow: 0,
    coinScale: 0.55,
    kumekAlpha: 1.0,
    eyeGlow: 0,
    waterAlpha: 0,
    particleAlpha: 0,
    cameraZoom: 0.7,
    ambientBrightness: 0.04,
    title: 'I. La Nimiedad / algo apenas existe',
    subtitle: ''
  },
  {
    fogAlpha: 0.45,
    coinAlpha: 0.85,
    coinGlow: 0.7,
    coinScale: 1.0,
    kumekAlpha: 0.55,
    eyeGlow: 0.65,
    waterAlpha: 0.65,
    particleAlpha: 0,
    cameraZoom: 0.88,
    ambientBrightness: 0.22,
    title: 'II. Una Luz en la Oscuridad / la nimiedad cobra forma',
    subtitle: ''
  },
  {
    fogAlpha: 0.08,
    coinAlpha: 1.0,
    coinGlow: 1.0,
    coinScale: 1.0,
    kumekAlpha: 1.0,
    eyeGlow: 1.0,
    waterAlpha: 1.0,
    particleAlpha: 1.0,
    cameraZoom: 1.0,
    ambientBrightness: 0.55,
    title: 'III. El Festival de lo Pequeño / todo grita en silencio',
    subtitle: ''
  }
]

const cur = {
  fogAlpha: LevelConfig[0].fogAlpha,
  coinAlpha: LevelConfig[0].coinAlpha,
  coinGlow: LevelConfig[0].coinGlow,
  coinScale: LevelConfig[0].coinScale,
  kumekAlpha: LevelConfig[0].kumekAlpha,
  eyeGlow: LevelConfig[0].eyeGlow,
  waterAlpha: LevelConfig[0].waterAlpha,
  particleAlpha: LevelConfig[0].particleAlpha,
  cameraZoom: LevelConfig[0].cameraZoom,
  ambientBrightness: LevelConfig[0].ambientBrightness
}
const target = { ...cur }

let level = 0
let isTransitioning = false
let tPrev = performance.now()

let W2d = 0
let H2d = 0

function setCanvas2dSize() {
  W2d = canvas2d.clientWidth
  H2d = canvas2d.clientHeight
  canvas2d.width = Math.floor(W2d * DPR)
  canvas2d.height = Math.floor(H2d * DPR)
  ctx2d.setTransform(DPR, 0, 0, DPR, 0, 0)
}

window.addEventListener('resize', () => {
  setCanvas2dSize()
  resizeThree()
})

// ------------------ THREE background only (A) ------------------
const canvasWebgl = document.getElementById('c-webgl')
const renderer = new THREE.WebGLRenderer({ canvas: canvasWebgl, antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio ?? 1, 2))
renderer.setClearColor(0x050208, 0)

const scene = new THREE.Scene()
scene.background = null



const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 100)

camera.position.set(0, 0.9, 2.7)

// Lights
scene.add(new THREE.HemisphereLight(0xffffff, 0x223355, 0.9))
const dir = new THREE.DirectionalLight(0xffffff, 1.2)
dir.position.set(3, 4, 2)
scene.add(dir)

// Simple object to show depth, plus 3D fog.
const kulaGeo = new THREE.BoxGeometry(0.65, 0.65, 0.65)
const kulaMat = new THREE.MeshStandardMaterial({
  color: 0x4cc9f0,
  metalness: 0.25,
  roughness: 0.35,
  emissive: 0x220022,
  emissiveIntensity: 0.25
})
const kula = new THREE.Mesh(kulaGeo, kulaMat)
scene.add(kula)

scene.fog = new THREE.FogExp2(new THREE.Color(0x050208), 0.9)

// Hace la niebla más visible: el clearColor ya existe, pero fog ayuda en fragmentos.
renderer.setClearColor(0x050208, 0)

function resizeThree() {
  const w = window.innerWidth
  const h = window.innerHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}

window.addEventListener('resize', resizeThree)

// ------------------ 2D rendering via existing scene classes ------------------
const getState = () => ({ W: W2d, H: H2d, cur })
const api = {}
const rendererScene2d = new RendererScene(getState, api)

function updateUI() {
  uiLevel.textContent = LevelConfig[level].title
  bar0.classList.toggle('active', level === 0)
  bar1.classList.toggle('active', level === 1)
  bar2.classList.toggle('active', level === 2)
}

function goNext(dir) {
  if (isTransitioning) return

  const next = level + dir
  if (next < 0 || next > 2) return

  isTransitioning = true
  hint.style.display = 'none'

  const cfg = LevelConfig[next]
  target.fogAlpha = cfg.fogAlpha
  target.coinAlpha = cfg.coinAlpha
  target.coinGlow = cfg.coinGlow
  target.coinScale = cfg.coinScale
  target.kumekAlpha = cfg.kumekAlpha
  target.eyeGlow = cfg.eyeGlow
  target.waterAlpha = cfg.waterAlpha
  target.particleAlpha = cfg.particleAlpha
  target.cameraZoom = cfg.cameraZoom
  target.ambientBrightness = cfg.ambientBrightness

  level = next
  updateUI()

  window.setTimeout(() => {
    isTransitioning = false
  }, 3200)
}

function handleInput() {
  const on = (e) => {
    if (e && e.type === 'keydown') e.preventDefault()
    goNext(1)
  }

  window.addEventListener('click', on, { capture: true })
  canvas2d.addEventListener('click', on, { capture: true })

  window.addEventListener('pointerdown', on, { capture: true })
  canvas2d.addEventListener('pointerdown', on, { capture: true })

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'ArrowRight') on(e)
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goNext(-1)
    }
  })
}

function step(now) {
  const t = now / 1000

  const dt = Math.min(0.05, (now - tPrev) / 1000)
  tPrev = now

  const base = 0.022 * (60 * dt)
  const spd = Math.min(1, base)

  const mulParticle = 0.35
  const mulWater = 0.7
  const mulZoom = 0.65

  // lerps (igual al original)
  cur.fogAlpha = cur.fogAlpha + (target.fogAlpha - cur.fogAlpha) * spd
  cur.coinAlpha = cur.coinAlpha + (target.coinAlpha - cur.coinAlpha) * spd
  cur.coinGlow = cur.coinGlow + (target.coinGlow - cur.coinGlow) * spd
  cur.coinScale = cur.coinScale + (target.coinScale - cur.coinScale) * spd
  cur.kumekAlpha = cur.kumekAlpha + (target.kumekAlpha - cur.kumekAlpha) * spd
  cur.eyeGlow = cur.eyeGlow + (target.eyeGlow - cur.eyeGlow) * spd
  cur.waterAlpha = cur.waterAlpha + (target.waterAlpha - cur.waterAlpha) * (spd * mulWater)
  cur.particleAlpha = cur.particleAlpha + (target.particleAlpha - cur.particleAlpha) * (spd * mulParticle)
  cur.cameraZoom = cur.cameraZoom + (target.cameraZoom - cur.cameraZoom) * (spd * mulZoom)
  cur.ambientBrightness = cur.ambientBrightness + (target.ambientBrightness - cur.ambientBrightness) * spd

  // THREE background: “niebla” según fogAlpha
  // Ajusta densidad para que acompañe a la capa 2D.
  if (scene.fog) {
    scene.fog.density = 0.35 + cur.fogAlpha * 1.1
  }

  kula.rotation.y = t * 0.6
  kula.rotation.x = Math.sin(t * 0.5) * 0.15
  kula.material.emissiveIntensity = 0.18 + 0.08 * Math.sin(t * 0.7)

  // debug: asegurar que el cubo está en una zona visible
  kula.position.set(0, 0, 0)

  renderer.render(scene, camera)



  // 2D overlay
  ctx2d.clearRect(0, 0, W2d, H2d)
  rendererScene2d.draw(t, ctx2d)

  requestAnimationFrame(step)
}

function start() {
  setCanvas2dSize()
  resizeThree()
  updateUI()
  handleInput()
  requestAnimationFrame(step)
}

start()

