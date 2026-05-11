import { SceneBase } from './SceneBase.js'

export class CoinScene extends SceneBase {
  draw(t, ctx) {
    const { H, W, cur } = this.getState()
    if (cur.coinAlpha <= 0.001) return

    const cx = W * 0.5

    // User requested: coin sits below the character (offset)
    const coinY = H * 0.52 + 65 + Math.sin(t * 0.9) * 5
    const r = 40 * cur.coinScale
    const squishX = Math.abs(Math.cos(t * 2.2)) * 0.2 + 0.85

    ctx.save()
    ctx.globalAlpha = cur.coinAlpha
    ctx.translate(cx, coinY)
    ctx.scale(squishX, 1)

    const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r)
    grad.addColorStop(0, '#f0c84a')
    grad.addColorStop(0.55, '#c8922a')
    grad.addColorStop(1, '#7a5010')

    ctx.fillStyle = grad

    if (cur.coinGlow > 0.001) {
      ctx.shadowBlur = 30 * cur.coinGlow
      ctx.shadowColor = 'rgba(220,160,20,0.9)'
      for (let k = 0; k < 3; k++) {
        const rr = r * (1 + k * 0.15)
        ctx.globalAlpha = cur.coinAlpha * (0.35 / (k + 1))
        ctx.beginPath()
        ctx.arc(0, 0, rr, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = cur.coinAlpha
      ctx.shadowBlur = 0
    }

    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = `rgba(220,160,20,${0.6 * cur.coinAlpha})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2)
    ctx.stroke()

    ctx.restore()
  }
}

