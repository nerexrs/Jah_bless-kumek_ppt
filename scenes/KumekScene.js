import { SceneBase } from './SceneBase.js'

function lerp(a, b, t) {
  return a + (b - a) * t
}

function roundRect(ctx, x, y, w, h, r, fill) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
  if (fill) ctx.fill()
  else ctx.stroke()
}

export class KumekScene extends SceneBase {
  draw(t, ctx) {
    const { W, H, cur } = this.getState()
    if (cur.kumekAlpha <= 0.001) return

    const cx = W * 0.5
    const baseY = H * 0.62

    ctx.save()
    ctx.translate(cx, baseY)

    // cameraZoom is a scene scale for the character
    const zoom = cur.cameraZoom
    ctx.scale(zoom, zoom)

    const yOsc = Math.sin(t * 0.22) * 3
    const rot = Math.sin(t * 0.18) * 0.08
    ctx.translate(0, yOsc)
    ctx.rotate(rot)

    const alpha = cur.kumekAlpha
    ctx.globalAlpha = alpha

    const darkVal = Math.floor(cur.ambientBrightness * 40)

    const bodyW = 56
    const bodyH = 130

    const bodyColorTop = [darkVal + 8, darkVal + 5, darkVal + 12]
    const bodyColor = `rgba(${bodyColorTop[0]},${bodyColorTop[1]},${bodyColorTop[2]},${alpha})`

    // Purple aura behind head
    if (cur.eyeGlow > 0.1) {
      const aura = ctx.createRadialGradient(0, -62, 0, 0, -62, 90)
      aura.addColorStop(0, `rgba(160,80,220,${0.35 * cur.eyeGlow})`)
      aura.addColorStop(1, `rgba(160,80,220,0)`)
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(0, -62, 90, 0, Math.PI * 2)
      ctx.fill()
    }

    // Body
    ctx.fillStyle = bodyColor
    roundRect(ctx, -bodyW / 2, -bodyH / 2, bodyW, bodyH, 20, true)

    // Shoulders
    ctx.fillStyle = `rgba(${bodyColorTop[0] + 6},${bodyColorTop[1] + 3},${bodyColorTop[2] + 6},${alpha})`
    ctx.beginPath()
    ctx.ellipse(-bodyW * 0.34, -bodyH * 0.22, bodyW * 0.22, bodyW * 0.18, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(bodyW * 0.34, -bodyH * 0.22, bodyW * 0.22, bodyW * 0.18, 0, 0, Math.PI * 2)
    ctx.fill()

    // Arms
    ctx.strokeStyle = `rgba(${bodyColorTop[0] + 3},${bodyColorTop[1] + 1},${bodyColorTop[2] + 5},${alpha})`
    ctx.lineCap = 'round'
    ctx.lineWidth = 10

    ctx.beginPath()
    ctx.moveTo(-bodyW * 0.35, -20)
    ctx.quadraticCurveTo(-bodyW * 0.55, 30, -bodyW * 0.35, 70)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(bodyW * 0.35, -20)
    ctx.quadraticCurveTo(bodyW * 0.55, 30, bodyW * 0.35, 70)
    ctx.stroke()

    // Legs
    ctx.lineWidth = 13
    ctx.beginPath()
    ctx.moveTo(-18, 70)
    ctx.lineTo(-18, 122)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(18, 70)
    ctx.lineTo(18, 122)
    ctx.stroke()

    // Neck
    ctx.fillStyle = `rgba(${bodyColorTop[0] + 2},${bodyColorTop[1]},${bodyColorTop[2] + 4},${alpha})`
    roundRect(ctx, -10, -bodyH / 2 - 18, 20, 24, 8, true)

    // Head
    const headW = 36
    const headH = 42
    const headY = -bodyH / 2 - 10

    ctx.fillStyle = `rgba(${bodyColorTop[0] + 5},${bodyColorTop[1] + 2},${bodyColorTop[2] + 7},${alpha})`
    ctx.beginPath()
    ctx.ellipse(0, headY, headW / 2, (headH / 2) * 1.05, 0, 0, Math.PI * 2)
    ctx.fill()

    // Beak
    ctx.fillStyle = `rgba(${bodyColorTop[0] + 6},${bodyColorTop[1] + 4},${bodyColorTop[2] + 3},${alpha})`
    ctx.beginPath()
    ctx.moveTo(0, headY + 10)
    ctx.lineTo(14, headY + 22)
    ctx.lineTo(0, headY + 22)
    ctx.closePath()
    ctx.fill()

    // Crown feathers (7)
    for (let i = 0; i < 7; i++) {
      const ang = lerp(-1.1, 1.1, i / 6)
      const px = Math.cos(ang) * 10
      const py = headY - 18 + Math.sin(i) * 2

      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(ang * 0.25)
      ctx.fillStyle = `rgba(${bodyColorTop[0] + 2},${bodyColorTop[1]},${bodyColorTop[2] + 6},${alpha})`
      ctx.beginPath()
      ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Eyes
    const eyeX = 10
    const eyeY = headY - 4
    const eyeR = 5

    if (cur.eyeGlow > 0.001) {
      ctx.shadowBlur = 20 * cur.eyeGlow
      ctx.shadowColor = 'rgba(255,180,20,1)'
    } else {
      ctx.shadowBlur = 0
    }

    ctx.fillStyle = `rgba(255,180,20,${alpha})`
    ctx.beginPath()
    ctx.arc(-eyeX, eyeY, eyeR, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()
  }
}

