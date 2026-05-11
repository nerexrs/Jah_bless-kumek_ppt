import { SceneBase } from './SceneBase.js'

export class FogScene extends SceneBase {
  constructor(opts) {
    super(opts)
    this._grainCanvas = null
    this._grainW = 0
    this._grainH = 0
  }

  _ensureGrain(W, H) {
    // cache: evita Math.random() por frame
    if (this._grainCanvas && this._grainW === W && this._grainH === H) return

    // grano relativo al tamaño, pero con límites para no matar RAM
    const gW = Math.max(220, Math.floor(W * 0.45))
    const gH = Math.max(220, Math.floor(H * 0.45))

    const c = document.createElement('canvas')
    c.width = gW
    c.height = gH

    const gctx = c.getContext('2d', { willReadFrequently: false })
    const img = gctx.createImageData(gW, gH)

    // “grain” gris (más barato que perlin): alpha con máscara suave
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 30 + Math.random() * 40 : 180 + Math.random() * 40
      img.data[i + 0] = v
      img.data[i + 1] = v
      img.data[i + 2] = v
      img.data[i + 3] = Math.random() < 0.85 ? 20 : 80
    }

    gctx.putImageData(img, 0, 0)

    this._grainCanvas = c
    this._grainW = gW
    this._grainH = gH
  }

  draw(t, ctx) {
    const { W, H, cur } = this.getState()
    if (cur.fogAlpha <= 0.001) return

    this._ensureGrain(W, H)

    const center = { x: W * 0.5, y: H * 0.5 }
    const fogMax = Math.max(W, H)

    // Progresivo por “nivel” (aprox por fogAlpha):
    // I: fogAlpha alta => +30% extra
    // II: intermedio  => +30% extra relativo
    // III: fogAlpha baja => +60% extra relativo
    // (sin leer level, solo usando cur.fogAlpha)
    const fogProg = cur.fogAlpha
    const extra = fogProg > 0.6 ? 1.3 : (fogProg > 0.2 ? 1.3 : 1.6)

    const radial = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, fogMax)
    radial.addColorStop(0, `rgba(6,3,10, ${cur.fogAlpha * 0.55 * extra})`)
    radial.addColorStop(1, `rgba(5,2,8, ${cur.fogAlpha * 1.02 * extra})`)
    ctx.fillStyle = radial
    ctx.fillRect(0, 0, W, H)

    // Banda inferior (suelo)
    const floorY = H * 0.62
    const lg = ctx.createLinearGradient(0, floorY, 0, H)
    lg.addColorStop(0, `rgba(5,2,8, ${cur.fogAlpha * 0.0})`)
    lg.addColorStop(1, `rgba(5,2,8, ${cur.fogAlpha * 0.82 * extra})`)
    ctx.fillStyle = lg
    ctx.fillRect(0, floorY, W, H - floorY)

    // Grano cacheado con drift (barato): 2x2 tiling
    const gc = this._grainCanvas
    const ox = (t * 22) % gc.width
    const oy = (t * 14) % gc.height

    ctx.save()
    ctx.globalCompositeOperation = 'overlay'
    ctx.globalAlpha = Math.min(1, cur.fogAlpha * 0.20 * extra)

    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        ctx.drawImage(gc, ix * gc.width - ox, iy * gc.height - oy, gc.width, gc.height)
      }
    }
    ctx.restore()
  }
}

