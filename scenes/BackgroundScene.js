import { SceneBase } from './SceneBase.js'

export class BackgroundScene extends SceneBase {
  draw(_t, ctx) {
    const { W, H, cur } = this.getState()

    const b = cur.ambientBrightness * 18
    const c0 = `rgb(${(b + 6) | 0}, ${(b + 2) | 0}, ${(b + 12) | 0})`
    const c1 = 'rgb(5,2,8)'

    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H))
    g.addColorStop(0, c0)
    g.addColorStop(1, c1)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)

    // Floor band
    const floorY = H * 0.62
    const lg = ctx.createLinearGradient(0, floorY, 0, H)
    lg.addColorStop(0, 'rgba(0,0,0,0)')
    lg.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = lg
    ctx.fillRect(0, floorY, W, H - floorY)
  }
}

