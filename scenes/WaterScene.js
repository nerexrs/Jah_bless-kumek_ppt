import { SceneBase } from './SceneBase.js'

export class WaterScene extends SceneBase {
  draw(t, ctx) {
    const { W, H, cur } = this.getState()
    if (cur.waterAlpha <= 0.001) return

    const cx = W * 0.5
    const cy = H * 0.62 + 10

    // Pro, pero barato: 1 sola fuente + shimmer (sin multi-fuentes)
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    const rings = 7
    const srcPh = 1.2
    const localAlpha = cur.waterAlpha

    for (let i = 0; i < rings; i++) {
      const prog = ((t * 0.75 + i * 0.65) % 5) / 5
      const radius = 22 + prog * 245
      const ry = radius * (0.18 + 0.05 * Math.sin(t * 0.4 + srcPh))
      const alpha = Math.pow(1 - prog, 2) * 0.68 * localAlpha
      if (alpha <= 0.001) continue

      const x = cx + Math.sin(t * 0.65 + srcPh) * (5 * (1 - prog))
      const y = cy + 140 + Math.cos(t * 0.6 + srcPh) * (3 * (1 - prog))

      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.ellipse(x, y, radius, ry, 0, 0, Math.PI * 2)
      ctx.lineWidth = 1.5 + prog * 1.1
      ctx.strokeStyle = 'rgba(160,80,220,1)'
      ctx.shadowBlur = 9 * localAlpha
      ctx.shadowColor = 'rgba(160,80,220,0.9)'
      ctx.stroke()
    }


    // Caustics fake (líneas curvas)
    ctx.globalAlpha = 0.15 * cur.waterAlpha
    ctx.shadowBlur = 0
    ctx.strokeStyle = 'rgba(200,140,255,1)'
    ctx.lineWidth = 1
    // Caustics fake (menos coste)
    const strands = 5
    for (let s = 0; s < strands; s++) {
      const y0 = cy + 145 + s * 8
      ctx.beginPath()
      for (let x = cx - W * 0.22; x <= cx + W * 0.22; x += W * 0.07) {
        const n = Math.sin((x * 0.02) + t * 1.2 + s * 0.8) * 8
        const yy = y0 + n * (0.25 + 0.75 * Math.sin(t * 0.5 + s))
        ctx.lineTo(x, yy)
      }
      ctx.stroke()
    }


    ctx.restore()
  }
}


