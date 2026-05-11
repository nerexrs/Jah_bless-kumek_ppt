import { SceneBase } from './SceneBase.js'

function rand(min, max) {
  return min + Math.random() * (max - min)
}

export class ParticlesScene extends SceneBase {
  constructor({ getState, api }) {
    super({ getState, api })
    this.particles = []
    this.initialized = false
  }

  init() {
    const { H } = this.getState()
    const count = 280
    this.particles = new Array(count).fill(0).map((_, idx) => {
      return {
        phase: Math.random() * Math.PI * 2,
        baseR: rand(60, 260),
        ang: rand(0, Math.PI * 2),
        // vertical seed only
        aliveSeed: idx,
      }
    })
    this.initialized = true
  }

  update(_t) {
    if (!this.initialized) this.init()
  }

  draw(t, ctx) {
    const { W, H, cur } = this.getState()
    if (cur.particleAlpha <= 0.001) return
    if (!this.initialized) this.init()

    const cx = W * 0.5
    const cy = H * 0.62 + 20

    // Limitar coste en baja alpha (mantener calidad visual aceptable)
    const alphaScale = Math.max(0, Math.min(1, cur.particleAlpha))
    const effectiveCount = Math.floor(this.particles.length * (0.45 + 0.55 * alphaScale))

    ctx.save()
    ctx.globalAlpha = cur.particleAlpha

    for (let i = 0; i < effectiveCount; i++) {
      const p = this.particles[i]

      // “3 capas” fake según id (sin triplicar el bucle)
      const layer = i % 3 // 0 chispas, 1 polvo, 2 afterglow

      const vy = (t * 45 + p.aliveSeed * 0.1) % (H + 200)
      const y = cy - vy * 0.18 - layer * 2
      const lateral = Math.sin(t + p.phase) * (8 + p.baseR * 0.02) + Math.cos(t * 0.6 + p.phase) * (layer * 2)
      const x = cx + Math.cos(p.ang) * p.baseR * 0.15 + lateral

      const pulse = 0.5 + 0.5 * Math.sin(t * 0.7 + p.phase)
      let s = 0.28 + pulse * 0.55
      let glow = 6
      let satBoost = 0

      if (layer === 0) {
        s *= 1.15
        glow = 10
        satBoost = 10
      } else if (layer === 1) {
        s *= 0.85
        glow = 5
        satBoost = -5
      } else {
        s *= 1.0
        glow = 3
        satBoost = -10
      }

      // Afterglow se dibuja un poquito más “ancho” con alpha menor (fake bloom)
      const hue = 28 + Math.sin(p.phase) * 20 + (i % 11)
      const a = cur.particleAlpha * (layer === 2 ? 0.55 : 1.0)

      ctx.fillStyle = `hsla(${hue + satBoost}, 85%, 65%, ${a})`
      ctx.shadowBlur = glow * alphaScale
      ctx.shadowColor = `hsla(${hue + satBoost}, 85%, 65%, 0.9)`

      ctx.beginPath()
      ctx.arc(x, y, s, 0, Math.PI * 2)
      ctx.fill()

      if (layer === 2 && alphaScale > 0.15) {
        ctx.shadowBlur = 0
        ctx.globalAlpha = Math.min(1, a * 0.35)
        ctx.beginPath()
        ctx.arc(x, y, s * 1.9, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = cur.particleAlpha
      }
    }

    ctx.restore()
  }
}

