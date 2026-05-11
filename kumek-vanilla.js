// Vanilla JS + Canvas 2D (NO Three.js, NO WebGL)
// Implements 3-level animated experience migrated from the 2D spec.

// (Se deja el motor por escenas, pero el flujo principal sigue usando el archivo antiguo para mantener compatibilidad con el click/loop)
import { RendererScene } from './scenes/RendererScene.js'

const canvas = document.getElementById('c')
const ctx = canvas.getContext('2d', { alpha: true })


const uiLevel = document.getElementById('uiLevel')
const bar0 = document.getElementById('bar0')
const bar1 = document.getElementById('bar1')
const bar2 = document.getElementById('bar2')
const hint = document.getElementById('uiHint')

const DPR = Math.min(window.devicePixelRatio || 1, 2)


function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}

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
];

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
};

const target = { ...cur };

let level = 0;
let isHintHidden = false;
let isTransitioning = false;
let tPrev = performance.now();

let W = 0;
let H = 0;

function setCanvasSize() {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

window.addEventListener('resize', () => {
  setCanvasSize();
  initParticles();
});

function bg(ambientBrightness) {
  // Base palette from spec
  const b = ambientBrightness * 18;
  const c0 = `rgb(${Math.floor(b + 6)}, ${Math.floor(b + 2)}, ${Math.floor(b + 12)})`;
  const c1 = 'rgb(5,2,8)';
  const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H));
  g.addColorStop(0, c0);
  g.addColorStop(1, c1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Floor band
  const floorY = H * 0.62;
  const lg = ctx.createLinearGradient(0, floorY, 0, H);
  lg.addColorStop(0, 'rgba(0,0,0,0)');
  lg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, floorY, W, H - floorY);
}

function drawWater(cx, waterAlpha, t) {
  if (waterAlpha <= 0.001) return;

  const cy = H * 0.62 + 10; // slightly below Kumek center area

  const rings = 8;
  ctx.save();
  for (let i = 0; i < rings; i++) {
    const prog = ((t * 0.6 + i * 0.7) % 5) / 5;
    const radius = 30 + prog * 240;
    const ry = radius * 0.22;
    const alpha = Math.pow(1 - prog, 2) * 0.7 * waterAlpha;
    if (alpha <= 0.001) continue;

    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 140, radius, ry, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2 + prog * 1.5;
    ctx.strokeStyle = 'rgba(160,80,220,1)';
    ctx.shadowBlur = 12 * waterAlpha;
    ctx.shadowColor = 'rgba(160,80,220,0.9)';
    ctx.stroke();
  }
  ctx.restore();
}

function initParticles() {
  const count = 280;
  particles = new Array(count).fill(0).map((_, idx) => {
    const phase = Math.random() * Math.PI * 2;
    const r = 60 + Math.random() * 200;
    const a = Math.random() * Math.PI * 2;
    return {
      phase,
      baseR: r,
      ang: a,
      y: Math.random() * H * 0.6,
      speed: 35 + Math.random() * 60,
      xJ: Math.random() * 2 * Math.PI,
      aliveSeed: idx
    };
  });
}

let particles = [];

function drawParticles(particleAlpha, t) {
  if (particleAlpha <= 0.001) return;

  const cx = W * 0.5;
  const cy = H * 0.62 + 20;

  ctx.save();
  ctx.globalAlpha = particleAlpha;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    // y moves up (negative) so we need time-based progression
    const vy = (t * 45 + p.aliveSeed * 0.1) % (H + 200);
    const y = cy - vy * 0.18;

    const lateral = Math.sin(t + p.phase) * (10 + p.baseR * 0.02);

    const x = cx + Math.cos(p.ang) * p.baseR * 0.15 + lateral;

    const s = 0.35 + (particleAlpha * 0.45) * (0.5 + 0.5 * Math.sin(t * 0.7 + p.phase));

    const hue = 30 + Math.sin(p.phase) * 20 + (i % 11);
    ctx.fillStyle = `hsla(${hue}, 85%, 65%, ${particleAlpha})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = `hsla(${hue}, 85%, 65%, 0.9)`;

    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function kumek(cx, kumekAlpha, eyeGlow, cameraZoom, ambientBrightness, t) {
  if (kumekAlpha <= 0.001) return;

  const zoom = cameraZoom;

  // Dark value from spec
  const darkVal = Math.floor(ambientBrightness * 40);

  const baseX = cx;
  const baseY = H * 0.62;

  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(zoom, zoom);

  // Idle
  const yOsc = Math.sin(t * 0.22) * 3;
  const rot = Math.sin(t * 0.18) * 0.08;
  ctx.translate(0, yOsc);
  ctx.rotate(rot);

  const alpha = kumekAlpha;
  ctx.globalAlpha = alpha;

  function rgb(r, g, b, a = 1) {
    return `rgba(${r|0},${g|0},${b|0},${a})`;
  }

  const bodyW = 56;
  const bodyH = 130;

  const bodyColorTop = [darkVal + 8, darkVal + 5, darkVal + 12];
  const bodyColor = rgb(bodyColorTop[0], bodyColorTop[1], bodyColorTop[2], alpha);

  // Purple aura behind head when eyeGlow > 0.1
  if (eyeGlow > 0.1) {
    const aura = ctx.createRadialGradient(0, -62, 0, 0, -62, 90);
    aura.addColorStop(0, `rgba(160,80,220,${0.35 * eyeGlow})`);
    aura.addColorStop(1, `rgba(160,80,220,0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -62, 90, 0, Math.PI * 2);
    ctx.fill();
  }

  // Body
  ctx.fillStyle = bodyColor;
  roundRect(ctx, -bodyW / 2, -bodyH / 2, bodyW, bodyH, 20, true);

  // Shoulders
  ctx.fillStyle = rgb(bodyColorTop[0] + 6, bodyColorTop[1] + 3, bodyColorTop[2] + 6, alpha);
  ctx.beginPath();
  ctx.ellipse(-bodyW * 0.34, -bodyH * 0.22, bodyW * 0.22, bodyW * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(bodyW * 0.34, -bodyH * 0.22, bodyW * 0.22, bodyW * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.strokeStyle = rgb(bodyColorTop[0] + 3, bodyColorTop[1] + 1, bodyColorTop[2] + 5, alpha);
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;

  // Left
  ctx.beginPath();
  ctx.moveTo(-bodyW * 0.35, -20);
  ctx.quadraticCurveTo(-bodyW * 0.55, 30, -bodyW * 0.35, 70);
  ctx.stroke();
  // Right
  ctx.beginPath();
  ctx.moveTo(bodyW * 0.35, -20);
  ctx.quadraticCurveTo(bodyW * 0.55, 30, bodyW * 0.35, 70);
  ctx.stroke();

  // Legs
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-18, 70);
  ctx.lineTo(-18, 122);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, 70);
  ctx.lineTo(18, 122);
  ctx.stroke();

  // Neck
  ctx.fillStyle = rgb(bodyColorTop[0] + 2, bodyColorTop[1] + 0, bodyColorTop[2] + 4, alpha);
  roundRect(ctx, -10, -bodyH / 2 - 18, 20, 24, 8, true);

  // Head (elongated)
  const headW = 36;
  const headH = 42;
  const headY = -bodyH / 2 - 10;
  ctx.fillStyle = rgb(bodyColorTop[0] + 5, bodyColorTop[1] + 2, bodyColorTop[2] + 7, alpha);
  ctx.beginPath();
  ctx.ellipse(0, headY, headW / 2, headH / 2 * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = rgb(bodyColorTop[0] + 6, bodyColorTop[1] + 4, bodyColorTop[2] + 3, alpha);
  ctx.beginPath();
  ctx.moveTo(0, headY + 10);
  ctx.lineTo(14, headY + 22);
  ctx.lineTo(0, headY + 22);
  ctx.closePath();
  ctx.fill();

  // Crown feathers (7)
  for (let i = 0; i < 7; i++) {
    const spread = 46;
    const ang = lerp(-1.1, 1.1, i / 6);
    const px = Math.cos(ang) * 10;
    const py = headY - 18 + Math.sin(i) * 2;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang * 0.25);
    ctx.fillStyle = rgb(bodyColorTop[0] + 2, bodyColorTop[1] + 0, bodyColorTop[2] + 6, alpha);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Eyes
  const eyeX = 10;
  const eyeY = headY - 4;
  const eyeR = 5;
  const eyeColor = `rgba(255,180,20,${alpha})`;

  if (eyeGlow > 0.001) {
    ctx.shadowBlur = 20 * eyeGlow;
    ctx.shadowColor = 'rgba(255,180,20,1)';
  } else {
    ctx.shadowBlur = 0;
  }

  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.arc(-eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  if (fill) ctx.fill();
  else ctx.stroke();
}

function coin(cx, coinAlpha, coinGlow, coinScale, t) {
  if (coinAlpha <= 0.001) return;

  const coinY = H * 0.52 + 65 + Math.sin(t * 0.9) * 5;
  const r = 40 * coinScale;

  const squishX = Math.abs(Math.cos(t * 2.2)) * 0.2 + 0.85;

  ctx.save();
  ctx.globalAlpha = coinAlpha;
  ctx.translate(cx, coinY);
  ctx.scale(squishX, 1);

  // Base coin
  const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  grad.addColorStop(0, '#f0c84a');
  grad.addColorStop(0.55, '#c8922a');
  grad.addColorStop(1, '#7a5010');

  ctx.fillStyle = grad;

  // Glow layers
  if (coinGlow > 0.001) {
    ctx.shadowBlur = 30 * coinGlow;
    ctx.shadowColor = 'rgba(220,160,20,0.9)';
    for (let k = 0; k < 3; k++) {
      const rr = r * (1 + k * 0.15);
      ctx.globalAlpha = coinAlpha * (0.35 / (k + 1));
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = coinAlpha;
    ctx.shadowBlur = 0;
  }

  // Actual disc
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Outer rim
  ctx.strokeStyle = `rgba(220,160,20,${0.6 * coinAlpha})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawFog(fogAlpha) {
  if (fogAlpha <= 0.001) return;

  // Spec: radialGradient overlay drawn last
  const center = { x: W * 0.5, y: H * 0.5 };
  const fog = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, Math.max(W, H));
  fog.addColorStop(0, `rgba(6,3,10, ${fogAlpha * 0.4})`);
  fog.addColorStop(1, `rgba(5,2,8, ${fogAlpha * 0.98})`);

  ctx.fillStyle = fog;
  ctx.fillRect(0, 0, W, H);
}

function updateUI() {
  uiLevel.textContent = LevelConfig[level].title;

  bar0.classList.toggle('active', level === 0);
  bar1.classList.toggle('active', level === 1);
  bar2.classList.toggle('active', level === 2);
}

function goNext() {
  if (isTransitioning) return;
  if (level >= 2) return;
  isTransitioning = true;

  hint.style.display = 'none';
  isHintHidden = true;

  const next = level + 1;
  target.fogAlpha = LevelConfig[next].fogAlpha;
  target.coinAlpha = LevelConfig[next].coinAlpha;
  target.coinGlow = LevelConfig[next].coinGlow;
  target.coinScale = LevelConfig[next].coinScale;
  target.kumekAlpha = LevelConfig[next].kumekAlpha;
  target.eyeGlow = LevelConfig[next].eyeGlow;
  target.waterAlpha = LevelConfig[next].waterAlpha;
  target.particleAlpha = LevelConfig[next].particleAlpha;
  target.cameraZoom = LevelConfig[next].cameraZoom;
  target.ambientBrightness = LevelConfig[next].ambientBrightness;

  level = next;
  updateUI();

  // Transition completion flag when values converge
  // We'll clear flag when fogAlpha and kumekAlpha are close enough.
  window.setTimeout(() => {
    isTransitioning = false;
  }, 3200);
}

function handleInput() {
  // Avoid preventDefault() on click: can break pointer/click flow in some browsers.
  const on = (e) => {
    if (e?.type === 'keydown') e.preventDefault();
    goNext();
  };

  // Clicks/taps: capture in both window and canvas.
  window.addEventListener('click', on, { capture: true });
  canvas.addEventListener('click', on, { capture: true });

  // Extra support for touch devices (tap is not always recognized as click depending on CSS/browser).
  window.addEventListener('pointerdown', on, { capture: true });
  canvas.addEventListener('pointerdown', on, { capture: true });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'ArrowRight') on(e);
    // Allow “back” / return along the animation with ArrowLeft.
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (level > 0 && !isTransitioning) {
        isTransitioning = true;
        const prev = level - 1;
        hint.style.display = 'none';
        isHintHidden = true;
        target.fogAlpha = LevelConfig[prev].fogAlpha;
        target.coinAlpha = LevelConfig[prev].coinAlpha;
        target.coinGlow = LevelConfig[prev].coinGlow;
        target.coinScale = LevelConfig[prev].coinScale;
        target.kumekAlpha = LevelConfig[prev].kumekAlpha;
        target.eyeGlow = LevelConfig[prev].eyeGlow;
        target.waterAlpha = LevelConfig[prev].waterAlpha;
        target.particleAlpha = LevelConfig[prev].particleAlpha;
        target.cameraZoom = LevelConfig[prev].cameraZoom;
        target.ambientBrightness = LevelConfig[prev].ambientBrightness;
        level = prev;
        updateUI();
        window.setTimeout(() => {
          isTransitioning = false;
        }, 3200);
      }
    }
  });
}


function step(now) {
  const t = now / 1000;

  // Transition lerp speed based on spec.
  // “0.022 por frame” at ~60fps => about 1.32 per second; approximate with dt.
  const dt = Math.min(0.05, (now - tPrev) / 1000);
  tPrev = now;

  const base = 0.022 * (60 * dt); // convert from per-frame to per-dt
  const spd = Math.min(1, base);

  const mulParticle = 0.35;
  const mulWater = 0.7;
  const mulZoom = 0.65;

  cur.fogAlpha = lerp(cur.fogAlpha, target.fogAlpha, spd);
  cur.coinAlpha = lerp(cur.coinAlpha, target.coinAlpha, spd);
  cur.coinGlow = lerp(cur.coinGlow, target.coinGlow, spd);
  cur.coinScale = lerp(cur.coinScale, target.coinScale, spd);
  cur.kumekAlpha = lerp(cur.kumekAlpha, target.kumekAlpha, spd);
  cur.eyeGlow = lerp(cur.eyeGlow, target.eyeGlow, spd);
  cur.waterAlpha = lerp(cur.waterAlpha, target.waterAlpha, spd * mulWater);
  cur.particleAlpha = lerp(cur.particleAlpha, target.particleAlpha, spd * mulParticle);
  cur.cameraZoom = lerp(cur.cameraZoom, target.cameraZoom, spd * mulZoom);
  cur.ambientBrightness = lerp(cur.ambientBrightness, target.ambientBrightness, spd);

  // Draw order (spec)
  ctx.clearRect(0, 0, W, H);
  bg(cur.ambientBrightness);

  const cx = W * 0.5;
  drawWater(cx, cur.waterAlpha, t);
  drawParticles(cur.particleAlpha, t);
  kumek(cx, cur.kumekAlpha, cur.eyeGlow, cur.cameraZoom, cur.ambientBrightness, t);
  coin(cx, cur.coinAlpha, cur.coinGlow, cur.coinScale, t);
  drawFog(cur.fogAlpha);

  requestAnimationFrame(step);
}

function start() {
  setCanvasSize();
  initParticles();
  updateUI();
  handleInput();
  requestAnimationFrame(step);
}

start();

