/* Demiurge simulation engine.
 * Pure simulation: no DOM, React, canvas, or audio dependencies.
 */

export type Phase = 'title' | 'hatching' | 'alive' | 'critical' | 'popping' | 'rebirth'

export interface Realm {
  name: string
  note: string
  comfortDecay: number
  hungerDecay: number
  calmDecay: number
  swellRate: number
  tint: string
  accent: string
}

export const REALMS: Realm[] = [
  { name: 'Gods', note: 'A bright beginning. Even heaven has appetites.', comfortDecay: .72, hungerDecay: .72, calmDecay: .68, swellRate: .72, tint: '#f5c66d', accent: '#fff0b5' },
  { name: 'Titans', note: 'Everything is louder, heavier, and harder to soothe.', comfortDecay: 1.05, hungerDecay: .92, calmDecay: 1.02, swellRate: .92, tint: '#db8d68', accent: '#ffd0a0' },
  { name: 'Humans', note: 'A little tenderness goes a long way. For a while.', comfortDecay: .92, hungerDecay: 1.08, calmDecay: .9, swellRate: 1, tint: '#d6a7a0', accent: '#f6d5c9' },
  { name: 'Animals', note: 'Instinct is quick. The wheel is quicker.', comfortDecay: 1.12, hungerDecay: 1.18, calmDecay: 1.08, swellRate: 1.08, tint: '#91b77c', accent: '#d9e8a7' },
  { name: 'Hungry Ghosts', note: 'The wanting grows faster than the giving.', comfortDecay: 1.22, hungerDecay: 1.3, calmDecay: 1.18, swellRate: 1.18, tint: '#9b8bc7', accent: '#d9c7ff' },
  { name: 'Hells', note: 'A fever dream at the bottom of the wheel.', comfortDecay: 1.34, hungerDecay: 1.42, calmDecay: 1.3, swellRate: 1.3, tint: '#cf6868', accent: '#ffb18c' },
]

export interface GamePointer {
  x: number
  y: number
  inside: boolean
  down: boolean
  lastX: number
  lastY: number
  stroke: number
}

export interface GameState {
  w: number
  h: number
  phase: Phase
  phaseT: number
  elapsed: number
  life: number
  lastLife: number
  cycle: number
  realm: number
  worlds: number
  lastWorlds: number
  mass: number
  comfort: number
  hunger: number
  calm: number
  feedCd: number
  pacifierCd: number
  pacifier: number
  lullabyCd: number
  lullaby: number
  pointer: GamePointer
  events: string[]
  seed: number
  hatchT: number
  criticalT: number
  idleT: number
  karma: number
  wobble: number
  burstSeed: number
}

export interface Hud {
  phase: Phase
  realm: number
  cycle: number
  life: number
  worlds: number
  lastLife: number
  lastWorlds: number
  comfort: number
  hunger: number
  calm: number
  mass: number
  feedCd: number
  pacifierCd: number
  pacifier: number
  lullaby: number
  lullabyCd: number
}

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const rand = (s: GameState) => {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0
  return s.seed / 4294967296
}

export function createState(): GameState {
  return {
    w: 360, h: 640, phase: 'title', phaseT: 0, elapsed: 0, life: 0,
    lastLife: 0, cycle: 1, realm: 0, worlds: 0, lastWorlds: 0,
    mass: 0.04, comfort: .82, hunger: .8, calm: .82,
    feedCd: 0, pacifierCd: 0, pacifier: 0, lullabyCd: 0, lullaby: 0,
    pointer: { x: 0, y: 0, inside: false, down: false, lastX: 0, lastY: 0, stroke: 0 },
    events: [], seed: 0xdecafbad, hatchT: 0, criticalT: 0, idleT: 0,
    karma: 0, wobble: 0, burstSeed: 0,
  }
}

export function start(s: GameState) {
  if (s.phase !== 'title') return
  s.phase = 'hatching'
  s.phaseT = 0
  s.hatchT = 0
  s.events.push('hatch')
}

export function feed(s: GameState) {
  if (s.phase !== 'alive' || s.feedCd > 0) return
  s.hunger = clamp(s.hunger + .34)
  // Nourishment is comforting, but too much light contributes to the swelling.
  s.comfort = clamp(s.comfort + .045)
  s.mass = clamp(s.mass + .025, 0, 1.4)
  s.feedCd = .9
  s.events.push('chomp')
}

export function givePacifier(s: GameState) {
  if (s.phase !== 'alive' || s.pacifierCd > 0) return
  s.pacifier = 5.5
  s.pacifierCd = 22
  s.calm = clamp(s.calm + .34)
  s.mass = Math.max(0, s.mass - .055)
  s.events.push('soothe')
}

export function sing(s: GameState) {
  if (s.phase !== 'alive' || s.lullabyCd > 0) return
  s.lullaby = 3.2
  s.lullabyCd = 11
  s.calm = clamp(s.calm + .24)
  s.comfort = clamp(s.comfort + .08)
  s.events.push('sing')
}

export function pointerDown(s: GameState, x: number, y: number) {
  s.pointer.x = x; s.pointer.y = y
  s.pointer.lastX = x; s.pointer.lastY = y
  s.pointer.inside = s.phase === 'alive' && hitCreature(s, x, y)
  s.pointer.down = true
  if (s.phase === 'title') start(s)
  else if (s.phase === 'hatching') s.hatchT = 1.5
  else if (s.phase === 'alive' && s.pointer.inside) {
    s.comfort = clamp(s.comfort + .025)
    s.events.push('pet')
  }
}

export function pointerMove(s: GameState, x: number, y: number) {
  s.pointer.lastX = s.pointer.x; s.pointer.lastY = s.pointer.y
  s.pointer.x = x; s.pointer.y = y
  s.pointer.inside = s.phase === 'alive' && hitCreature(s, x, y)
  if (s.pointer.down && s.pointer.inside && s.phase === 'alive') {
    const dx = x - s.pointer.lastX, dy = y - s.pointer.lastY
    const dist = Math.hypot(dx, dy)
    s.pointer.stroke += dist
    if (dist > 1) s.comfort = clamp(s.comfort + Math.min(.018, dist * .0007))
  }
}

export function pointerUp(s: GameState) {
  s.pointer.down = false
  s.pointer.stroke = 0
}

export function pointerLeave(s: GameState) {
  s.pointer.inside = false
  s.pointer.down = false
  s.pointer.stroke = 0
}

function hitCreature(s: GameState, x: number, y: number) {
  const cx = s.w * .5, cy = s.h * .48
  const rx = Math.min(s.w * .37, 112) * (1 + s.mass * .38)
  const ry = Math.min(s.h * .2, 128) * (1 + s.mass * .38)
  const nx = (x - cx) / rx, ny = (y - cy) / ry
  return nx * nx + ny * ny < 1.15
}

function beginBurst(s: GameState) {
  s.phase = 'popping'
  s.phaseT = 0
  s.lastLife = s.life
  s.lastWorlds = s.worlds
  s.burstSeed = s.seed
  s.events.push('pop', 'died')
}

export function update(s: GameState, dt: number) {
  const d = Math.max(0, Math.min(dt, .1))
  s.phaseT += d
  s.wobble += d
  s.feedCd = Math.max(0, s.feedCd - d)
  s.pacifierCd = Math.max(0, s.pacifierCd - d)
  s.lullabyCd = Math.max(0, s.lullabyCd - d)
  s.pacifier = Math.max(0, s.pacifier - d)
  s.lullaby = Math.max(0, s.lullaby - d)

  if (s.phase === 'hatching') {
    s.hatchT += d
    if (s.hatchT >= 2.6) {
      s.phase = 'alive'; s.phaseT = 0; s.life = 0
      s.comfort = .82; s.hunger = .78; s.calm = .82
      s.mass = .04; s.idleT = 0; s.criticalT = 0; s.karma = 0
      s.events.push('born')
    }
    return
  }

  if (s.phase === 'alive' || s.phase === 'critical') {
    s.life += d
    s.elapsed += d
    const realm = REALMS[s.realm] ?? REALMS[0]
    const neglect = s.pointer.down && s.pointer.inside ? .48 : 1
    const pacify = s.pacifier > 0 ? .3 : 1
    const lull = s.lullaby > 0 ? .58 : 1

    s.comfort = clamp(s.comfort - d * .0085 * realm.comfortDecay * neglect)
    s.hunger = clamp(s.hunger - d * .0068 * realm.hungerDecay)
    s.calm = clamp(s.calm - d * .0078 * realm.calmDecay * pacify * lull)

    const unmet = (1 - s.comfort) * .28 + (1 - s.hunger) * .38 + (1 - s.calm) * .34
    const idlePenalty = s.pointer.down && s.pointer.inside ? 0 : .012
    s.idleT = s.pointer.down ? 0 : s.idleT + d
    s.karma += d * (.002 + unmet * .014 + idlePenalty)
    const pressure = Math.max(0, unmet - .12)
    s.mass = clamp(s.mass + d * realm.swellRate * (.0018 + pressure * .013) + d * .0008, 0, 1.4)
    if (s.pacifier > 0) s.mass = Math.max(0, s.mass - d * .0025)
    if (s.lullaby > 0) s.mass = Math.max(0, s.mass - d * .001)

    // The cycle is finite even with attentive play; neglect and unmet needs accelerate it.
    const guaranteed = Math.max(0, s.life - 72) * .0009
    s.mass = clamp(s.mass + d * guaranteed, 0, 1.4)

    if (s.mass >= .72 || s.life >= 92 || s.karma > .78) {
      if (s.phase !== 'critical') {
        s.phase = 'critical'
        s.phaseT = 0
        s.events.push('warning')
      }
    }
    if (s.phase === 'critical') {
      s.criticalT += d
      s.mass = clamp(s.mass + d * (.012 + pressure * .018), 0, 1.4)
      if (s.criticalT >= 3.4 || s.mass >= 1.25) beginBurst(s)
    }
    return
  }

  if (s.phase === 'popping' && s.phaseT >= 3.2) {
    s.phase = 'rebirth'; s.phaseT = 0
    s.events.push('wheel')
    return
  }
  if (s.phase === 'rebirth' && s.phaseT >= 3.2) {
    s.cycle += 1
    s.realm = (s.realm + 1) % REALMS.length
    s.worlds += 1
    s.phase = 'hatching'; s.phaseT = 0; s.hatchT = 0
    s.events.push('egg')
  }
}

export function snapshot(s: GameState): Hud {
  return {
    phase: s.phase, realm: s.realm, cycle: s.cycle, life: s.life,
    worlds: s.worlds, lastLife: s.lastLife, lastWorlds: s.lastWorlds,
    comfort: s.comfort, hunger: s.hunger, calm: s.calm, mass: s.mass,
    feedCd: s.feedCd, pacifierCd: s.pacifierCd, pacifier: s.pacifier,
    lullaby: s.lullaby, lullabyCd: s.lullabyCd,
  }
}
