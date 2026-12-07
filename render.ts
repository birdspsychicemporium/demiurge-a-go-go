import type { GameState } from './engine'
import { REALMS } from './engine'

const TAU = Math.PI * 2
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(Math.round(x), Math.round(y), Math.max(1, Math.round(rx)), Math.max(1, Math.round(ry)), 0, 0, TAU)
  ctx.fill()
}

function pixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#f6dfbd') {
  ctx.save()
  ctx.font = '7px monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#21182e'
  ctx.fillText(text, x + 1, y + 1)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
  ctx.restore()
}

function wheel(ctx: CanvasRenderingContext2D, s: GameState, cx: number, cy: number, radius: number) {
  const realm = REALMS[s.realm] ?? REALMS[0]
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(s.phase === 'rebirth' || s.phase === 'popping' ? s.phaseT * .8 : s.elapsed * .025)
  ctx.strokeStyle = '#806b82'
  ctx.lineWidth = 3
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.stroke()
  ctx.strokeStyle = '#4d425f'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.arc(0, 0, radius * .78, 0, TAU); ctx.stroke()
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6
    ctx.save(); ctx.rotate(a)
    ctx.strokeStyle = i === s.realm ? realm.accent : '#6d5c79'
    ctx.lineWidth = i === s.realm ? 3 : 2
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -radius); ctx.stroke()
    ellipse(ctx, 0, -radius, 4, 4, i === s.realm ? realm.tint : '#75627a')
    ctx.restore()
  }
  ellipse(ctx, 0, 0, 7, 7, '#d5b58b')
  ctx.restore()
}

function drawEgg(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number) {
  const bob = Math.sin(t * 3) * 3
  ellipse(ctx, x, y + bob, r * .72, r, '#6d526d')
  ellipse(ctx, x - 3, y - 4 + bob, r * .52, r * .72, '#e8c99e')
  ellipse(ctx, x - 7, y - 12 + bob, 4, 7, '#fff0c9')
  ctx.strokeStyle = '#b27e86'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(x - r * .45, y + bob + 8); ctx.lineTo(x - 3, y + bob + 2); ctx.lineTo(x + r * .42, y + bob + 10); ctx.stroke()
}

function drawCreature(ctx: CanvasRenderingContext2D, s: GameState, cx: number, cy: number) {
  const mass = clamp(s.mass, 0, 1.35)
  const scale = 1 + mass * .72
  const realm = REALMS[s.realm] ?? REALMS[0]
  const pulse = Math.sin(s.wobble * (2.2 + mass * 3)) * (2 + mass * 5)
  const rx = Math.min(s.w * .17, 62) * scale + pulse
  const ry = Math.min(s.h * .105, 68) * scale + pulse * .6
  const x = cx, y = cy + Math.sin(s.wobble * 1.4) * 3

  // Back tendrils and little limb-like pixels.
  ctx.lineCap = 'square'
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + s.wobble * .12
    const sx = x + Math.cos(a) * rx * .72
    const sy = y + Math.sin(a) * ry * .72
    const ex = x + Math.cos(a) * (rx + 12 + mass * 20)
    const ey = y + Math.sin(a) * (ry + 9 + mass * 17) + Math.sin(s.wobble * 3 + i) * 5
    ctx.strokeStyle = i % 2 ? '#9a596d' : '#c17b7d'
    ctx.lineWidth = 3 + mass * 2
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo((sx + ex) / 2, (sy + ey) / 2); ctx.lineTo(ex, ey); ctx.stroke()
    ellipse(ctx, ex, ey, 3 + mass * 2, 3 + mass * 2, '#d59a91')
  }

  // Organic body silhouette with seeded, stable lobes.
  ctx.fillStyle = mass > .75 ? '#a84e68' : '#c77d7e'
  ctx.beginPath()
  for (let i = 0; i <= 48; i++) {
    const a = i / 48 * TAU
    const lobe = 1 + Math.sin(a * 5 + s.cycle) * (.035 + mass * .07) + Math.sin(a * 9 + s.realm) * mass * .035
    const px = x + Math.cos(a) * rx * lobe
    const py = y + Math.sin(a) * ry * lobe
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
  }
  ctx.closePath(); ctx.fill()
  ellipse(ctx, x - rx * .2, y - ry * .34, rx * .56, ry * .34, '#e6a09a')
  ellipse(ctx, x - rx * .38, y - ry * .45, rx * .2, ry * .11, '#f5c0a6')

  // Ear-like tufts on the young form become tumors as it grows.
  if (mass < .42) {
    ellipse(ctx, x - rx * .72, y - ry * .65, rx * .25, ry * .32, '#c77d7e')
    ellipse(ctx, x + rx * .72, y - ry * .65, rx * .25, ry * .32, '#c77d7e')
    ellipse(ctx, x - rx * .72, y - ry * .65, rx * .12, ry * .17, '#e6a09a')
    ellipse(ctx, x + rx * .72, y - ry * .65, rx * .12, ry * .17, '#e6a09a')
  } else {
    for (let i = 0; i < 5 + Math.floor(mass * 5); i++) {
      const a = i * 2.399
      const tx = x + Math.cos(a) * rx * .72
      const ty = y + Math.sin(a) * ry * .68
      ellipse(ctx, tx, ty, 5 + mass * 5, 4 + mass * 4, '#d98a8b')
      ellipse(ctx, tx - 1, ty - 2, 2, 2, '#f2b7a7')
    }
  }

  // Main eyes: cute and readable early, numerous and disquieting later.
  const eyeCount = mass < .35 ? 2 : 2 + Math.floor(mass * 7)
  for (let i = 0; i < eyeCount; i++) {
    const a = mass < .35 ? (i === 0 ? -2.25 : -0.9) : -Math.PI + (i / Math.max(1, eyeCount - 1)) * Math.PI
    const ex = x + Math.cos(a) * rx * (mass < .35 ? .37 : .72)
    const ey = y + Math.sin(a) * ry * (mass < .35 ? .28 : .57)
    const er = mass < .35 ? 6 : 3 + mass * 2
    ellipse(ctx, ex, ey, er + 2, er + 3, '#f2d6bd')
    ellipse(ctx, ex + 1, ey + 1, er * .48, er * .8, '#30283e')
    ellipse(ctx, ex + 1, ey, 1.5, 2, '#fff2d8')
  }

  // Lion-like muzzle at first; mouths multiply with the swelling.
  const mouths = 1 + Math.floor(mass * 6)
  for (let i = 0; i < mouths; i++) {
    const mx = x + (i - (mouths - 1) / 2) * (mass < .3 ? 0 : rx * .2)
    const my = y + ry * (.22 + (i % 2) * .2)
    const mw = mass < .3 ? 11 : 5 + mass * 7
    const mh = mass < .3 ? 5 : 3 + mass * 4
    ellipse(ctx, mx, my, mw, mh, '#54283e')
    if (mass > .18) {
      ctx.fillStyle = '#f1d7bc'
      for (let tooth = -2; tooth <= 2; tooth++) {
        ctx.fillRect(Math.round(mx + tooth * mw * .32), Math.round(my - 2), 2, 3)
      }
    }
    if (mass < .3) {
      ellipse(ctx, mx, my - 2, 2, 1.5, '#f7c6b3')
    }
  }

  // Fine veins appear as the body becomes enormous.
  if (mass > .45) {
    ctx.strokeStyle = '#743c60'; ctx.lineWidth = 1
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7
      ctx.beginPath()
      ctx.moveTo(x + Math.cos(a) * rx * .28, y + Math.sin(a) * ry * .28)
      ctx.lineTo(x + Math.cos(a + .18) * rx * .72, y + Math.sin(a + .18) * ry * .7)
      ctx.stroke()
    }
  }

  if (s.pointer.down && s.pointer.inside && s.phase === 'alive') {
    ellipse(ctx, s.pointer.x, s.pointer.y, 4, 4, '#fff0c9')
  }
}

export function render(ctx: CanvasRenderingContext2D, s: GameState, _pixelScale: number) {
  const w = s.w, h = s.h
  const realm = REALMS[s.realm] ?? REALMS[0]
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#171629'); bg.addColorStop(.55, '#29233c'); bg.addColorStop(1, '#151827')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)

  // Sparse stars and a halo make the wheel feel like a quiet cosmic machine.
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 83 + 19) % 997) / 997 * w
    const sy = ((i * 137 + 31) % 991) / 991 * h
    const blink = .35 + .35 * Math.sin(s.elapsed * .7 + i * 2)
    ctx.fillStyle = `rgba(244,220,190,${blink})`
    ctx.fillRect(Math.round(sx), Math.round(sy), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1)
  }
  const cx = w * .5, cy = h * .45
  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * .48)
  halo.addColorStop(0, `${realm.tint}28`); halo.addColorStop(1, '#17162900')
  ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h)

  wheel(ctx, s, cx, cy, Math.min(w, h) * .34)

  if (s.phase === 'title' || s.phase === 'hatching') {
    drawEgg(ctx, cx, cy, Math.min(w, h) * .085, s.elapsed + s.phaseT)
    if (s.phase === 'hatching') {
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7 + s.phaseT * 2
        const r = 28 + s.phaseT * 5
        ctx.fillStyle = '#f6dca9'
        ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2)
      }
    }
  } else if (s.phase === 'popping') {
    const t = clamp(s.phaseT / 3.2, 0, 1)
    const radius = 12 + t * Math.max(w, h) * .7
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + s.burstSeed * .00001
      const r = radius * (.45 + (i % 4) * .16)
      ellipse(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3 + t * 8, 3 + t * 8, i % 2 ? '#d17a81' : '#f1b09a')
    }
  } else {
    drawCreature(ctx, s, cx, cy)
  }

  if (s.phase === 'critical') {
    const blink = Math.sin(s.phaseT * 12) > 0
    if (blink) pixelText(ctx, 'THE WHEEL TURNS', cx, h * .17, '#ffb2a0')
  }
  if (s.phase === 'rebirth') pixelText(ctx, 'SAMSARA', cx, h * .18, realm.accent)
}

export function renderOverlay(ctx: CanvasRenderingContext2D, s: GameState, _pixelScale: number) {
  const w = s.w, h = s.h
  ctx.save()
  ctx.textAlign = 'center'
  ctx.font = '10px monospace'
  ctx.fillStyle = 'rgba(15,13,28,.75)'
  ctx.fillRect(w * .5 - 74, 58, 148, 17)
  ctx.fillStyle = '#e9d2b3'
  const labels: Record<string, string> = {
    title: 'A GOD IS DREAMING',
    hatching: 'SOMETHING STIRS',
    alive: s.pacifier > 0 ? 'CONTENT, FOR NOW' : 'TEND TO YOUR GOD',
    critical: 'IT IS TOO LATE',
    popping: 'THE BODY OPENS',
    rebirth: 'THE WHEEL TURNS',
  }
  ctx.fillText(labels[s.phase], w * .5, 70)
  if (s.phase === 'alive' && s.mass > .52) {
    ctx.fillStyle = 'rgba(35,13,33,.65)'
    ctx.fillRect(w * .5 - 56, h * .23, 112, 13)
    ctx.fillStyle = '#f0a3a0'
    ctx.font = '8px monospace'
    ctx.fillText('IT IS GROWING', w * .5, h * .23 + 9)
  }
  ctx.restore()
}
