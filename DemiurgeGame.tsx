import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import {
  Baby,
  Hand,
  Music,
  Music2,
  Sparkles,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react'

import {
  REALMS,
  createState,
  feed,
  givePacifier,
  pointerDown,
  pointerLeave,
  pointerMove,
  pointerUp,
  sing,
  snapshot,
  start,
  update,
  type GameState,
  type Hud,
} from '@/game/engine'
import { render, renderOverlay } from '@/game/render'
import { Sfx } from '@/game/audio'
import { Pixelator } from '@/game/pixel'
import { cn } from '@/lib/utils'

interface Stats {
  lives: number
  best: number
  worlds: number
}

const STATS_KEY = 'demiurge.stats.v1'

const fmt = (sec: number) => {
  const s = Math.floor(sec)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function DemiurgeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<GameState | null>(null)
  const sfxRef = useRef<Sfx | null>(null)
  const statsRef = useRef<Stats>({ lives: 0, best: 0, worlds: 0 })
  const [hud, setHud] = useState<Hud | null>(null)
  const [stats, setStats] = useState<Stats>({
    lives: 0,
    best: 0,
    worlds: 0,
  })
  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false)
  const [musicOn, setMusicOn] = useState(true)
  const musicRef = useRef(true)
  const [cursor, setCursor] = useState('default')

  // Load saved stats and the mute preference after hydration.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STATS_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Stats>
        statsRef.current = {
          lives: Number(parsed.lives) || 0,
          best: Number(parsed.best) || 0,
          worlds: Number(parsed.worlds) || 0,
        }
        setStats(statsRef.current)
      }
      if (localStorage.getItem('demiurge.muted') === '1') {
        mutedRef.current = true
        setMuted(true)
        sfxRef.current?.setMuted(true)
      }
      if (localStorage.getItem('demiurge.music') === '0') {
        musicRef.current = false
        setMusicOn(false)
        sfxRef.current?.setMusicOn(false)
      }
    } catch {
      // Storage can be unavailable (private mode); play on without it.
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const s = createState()
    stateRef.current = s
    const sfx = new Sfx()
    sfx.muted = mutedRef.current
    sfx.musicOn = musicRef.current
    sfxRef.current = sfx
    const pix = new Pixelator()
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      s.w = w
      s.h = h
      pix.resize(canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const onDied = () => {
      const prev = statsRef.current
      const next: Stats = {
        lives: prev.lives + 1,
        best: Math.max(prev.best, s.lastLife),
        worlds: prev.worlds + s.lastWorlds,
      }
      statsRef.current = next
      setStats(next)
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
    }

    let raf = 0
    let last = performance.now()
    let hudT = 1
    const frame = (now: number) => {
      const gap = Math.max(0, (now - last) / 1000)
      last = now
      if (gap > 0.25 && s.phase === 'alive') {
        // The tab was hidden: neglect still happened. Catch up (max 3 min).
        let rem = Math.min(gap, 180)
        while (rem > 0 && s.phase === 'alive') {
          update(s, 0.1)
          rem -= 0.1
        }
      } else {
        update(s, Math.min(gap, 0.05))
      }
      if (s.events.length) {
        for (const e of new Set(s.events)) {
          sfx.play(e, s.mass)
          if (e === 'died') onDied()
        }
        s.events.length = 0
      }
      sfx.setDrone(s.phase === 'alive' || s.phase === 'critical' ? s.mass : 0)
      sfx.updateMusic(s.mass, s.phase, s.phaseT)
      // Draw the scene at low resolution, snap it to the 8-bit palette and
      // scale it up; then draw crisp pixel-font text on top.
      const px = pix.scale / dpr
      pix.ctx.setTransform(1 / px, 0, 0, 1 / px, 0, 0)
      render(pix.ctx, s, px)
      pix.present(ctx)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      renderOverlay(ctx, s, px)
      hudT += gap
      if (hudT > 0.1) {
        hudT = 0
        setHud(snapshot(s))
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      sfx.ensure()
      if (e.key === '1' || e.key === 'f') feed(s)
      else if (e.key === '2' || e.key === 'p') givePacifier(s)
      else if (e.key === '3' || e.key === 'l') sing(s)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
      sfx.dispose()
      sfxRef.current = null
    }
  }, [])

  const withState = useCallback((fn: (s: GameState) => void) => {
    const s = stateRef.current
    if (!s) return
    sfxRef.current?.ensure()
    fn(s)
  }, [])

  const toCanvas = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const toggleMute = () => {
    const next = !muted
    mutedRef.current = next
    setMuted(next)
    sfxRef.current?.setMuted(next)
    try {
      localStorage.setItem('demiurge.muted', next ? '1' : '0')
    } catch {
      // ignore
    }
  }

  const toggleMusic = () => {
    const next = !musicOn
    musicRef.current = next
    setMusicOn(next)
    sfxRef.current?.ensure()
    sfxRef.current?.setMusicOn(next)
    try {
      localStorage.setItem('demiurge.music', next ? '1' : '0')
    } catch {
      // ignore
    }
  }

  const phase = hud?.phase ?? 'title'
  const realm = REALMS[hud?.realm ?? 0]
  const playing = phase === 'alive' || phase === 'critical'

  return (
    <div className="relative h-svh w-full overflow-hidden bg-background select-none">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        style={{ cursor }}
        aria-label="The demiurge on Yama's wheel. Rub it to soothe it."
        role="img"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          const { x, y } = toCanvas(e)
          withState((s) => pointerDown(s, x, y))
          if (stateRef.current?.pointer.inside) setCursor('grabbing')
        }}
        onPointerMove={(e) => {
          const { x, y } = toCanvas(e)
          const s = stateRef.current
          if (!s) return
          pointerMove(s, x, y)
          const c =
            s.phase === 'alive' && s.pointer.inside
              ? s.pointer.down
                ? 'grabbing'
                : 'grab'
              : s.phase === 'hatching'
                ? 'pointer'
                : 'default'
          if (c !== cursor) setCursor(c)
        }}
        onPointerUp={() => {
          const s = stateRef.current
          if (s) pointerUp(s)
          setCursor(s?.pointer.inside ? 'grab' : 'default')
        }}
        onPointerLeave={() => {
          const s = stateRef.current
          if (s) pointerLeave(s)
        }}
      />
      <div className="crt pointer-events-none absolute inset-0" />

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-5">
        <div>
          <h1 className="font-display text-lg leading-none text-ink sm:text-2xl">
            DEMIURGE
          </h1>
          <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
            a small god on Yama&rsquo;s wheel
          </p>
        </div>
        <div className="pointer-events-auto flex items-start gap-2">
          {phase !== 'title' && (
            <div className="cel-panel px-3 py-1.5 text-right text-xs sm:text-sm">
              <div className="font-display text-[10px] sm:text-xs">
                Kalpa {hud?.cycle ?? 1}
              </div>
              <div className="font-semibold">{realm.name}</div>
              {playing && (
                <div className="tabular-nums text-card-foreground/70">
                  {fmt(hud?.life ?? 0)} alive · {hud?.worlds ?? 0} worlds
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={toggleMusic}
            className={cn('cel-btn grid size-10 place-items-center', !musicOn && 'opacity-60')}
            aria-label={musicOn ? 'Turn music off' : 'Turn music on'}
            aria-pressed={musicOn}
            title={musicOn ? 'Music on' : 'Music off'}
          >
            <Music2 className="size-5" />
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="cel-btn grid size-10 place-items-center"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
        </div>
      </header>

      {playing && hud && (
        <div className="absolute inset-x-0 bottom-0 p-2 sm:p-5">
          <div className="cel-panel mx-auto max-w-3xl p-3 sm:p-4">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
              <Meter label="Comfort" icon={Hand} value={hud.comfort} color="var(--need-comfort)" />
              <Meter label="Nourish" icon={Sparkles} value={hud.hunger} color="var(--need-hunger)" />
              <Meter label="Calm" icon={Music} value={hud.calm} color="var(--need-calm)" />
              <Meter label="Swell" value={hud.mass} color="var(--swell)" inverse />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
              <ActionButton
                label="Offer light"
                hotkey="1"
                icon={Sparkles}
                cooldown={hud.feedCd / 0.9}
                disabled={phase !== 'alive'}
                onClick={() => withState(feed)}
              />
              <ActionButton
                label={hud.pacifier > 0 ? 'Sucking…' : 'Pacifier'}
                hotkey="2"
                icon={Baby}
                cooldown={hud.pacifier > 0 ? 1 : hud.pacifierCd / 22}
                disabled={phase !== 'alive'}
                onClick={() => withState(givePacifier)}
              />
              <ActionButton
                label={hud.lullaby > 0 ? 'Singing…' : 'Lullaby'}
                hotkey="3"
                icon={Music}
                cooldown={hud.lullabyCd / 11}
                disabled={phase !== 'alive'}
                onClick={() => withState(sing)}
              />
            </div>
            <p className="mt-2 text-center text-xs text-card-foreground/70 sm:text-sm">
              {phase === 'critical'
                ? 'It is too late. The wheel always turns.'
                : 'Rub it with your cursor or finger to comfort it. Too much light makes it swell.'}
            </p>
          </div>
        </div>
      )}

      {phase === 'title' && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center p-3 sm:p-6">
          <div className="cel-panel w-full max-w-xl p-5 text-center sm:p-7">
            <h2 className="font-display text-3xl leading-none text-ink sm:text-5xl">
              DEMIURGE
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm sm:text-base">
              A tiny lion-faced god has been laid on the Wheel of Life. Keep
              it pacified. Look away, and it swells into something vast and
              wrong &mdash; until it bursts, and the wheel turns again.
            </p>
            <ul className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-2 text-left text-xs sm:text-sm">
              <li className="flex items-center gap-2"><Hand className="size-4 shrink-0" /> Rub it for comfort</li>
              <li className="flex items-center gap-2"><Sparkles className="size-4 shrink-0" /> Offer light to feed it</li>
              <li className="flex items-center gap-2"><Baby className="size-4 shrink-0" /> Pacifier for deep calm</li>
              <li className="flex items-center gap-2"><Music className="size-4 shrink-0" /> Sing it a lullaby</li>
            </ul>
            <button
              type="button"
              autoFocus
              onClick={() => withState(start)}
              className="cel-btn cel-btn-primary mt-6 px-6 py-3 font-display text-sm sm:text-base"
            >
              ▶ Hatch the egg
            </button>
            {stats.lives > 0 && (
              <p className="mt-4 text-xs tabular-nums text-card-foreground/70 sm:text-sm">
                {stats.lives} {stats.lives === 1 ? 'life' : 'lives'} lived ·
                longest {fmt(stats.best)} · {stats.worlds} worlds created
              </p>
            )}
          </div>
        </div>
      )}

      {(phase === 'popping' || phase === 'rebirth' || (phase === 'hatching' && (hud?.cycle ?? 1) > 1)) && hud && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4 sm:bottom-10">
          <div className="cel-panel max-w-md px-5 py-3 text-center animate-in fade-in zoom-in-95 motion-reduce:animate-none">
            {phase === 'popping' && (
              <>
                <p className="font-display text-xl text-destructive sm:text-2xl">IT BURST.</p>
                <p className="mt-1 text-sm tabular-nums">
                  It lived {fmt(hud.lastLife)} and made {hud.lastWorlds}{' '}
                  {hud.lastWorlds === 1 ? 'world' : 'worlds'}.
                </p>
              </>
            )}
            {phase === 'rebirth' && (
              <>
                <p className="font-display text-sm leading-relaxed sm:text-lg">The wheel turns…</p>
                <p className="mt-1 text-sm">
                  Kalpa {hud.cycle} · reborn in the {realm.name}
                </p>
                <p className="mt-1 text-xs text-card-foreground/70">{realm.note}</p>
              </>
            )}
            {phase === 'hatching' && (
              <p className="text-sm">Tap the egg to hatch it sooner.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Meter({
  label,
  icon: Icon,
  value,
  color,
  inverse = false,
}: {
  label: string
  icon?: LucideIcon
  value: number
  color: string
  inverse?: boolean
}) {
  const danger = inverse ? value > 0.7 : value < 0.3
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-semibold sm:text-sm">
        <span className="flex items-center gap-1">
          {Icon && <Icon className="size-3.5" aria-hidden />}
          {label}
        </span>
        <span className="tabular-nums text-card-foreground/60">
          {Math.round(value * 100)}
        </span>
      </div>
      <div
        className={cn(
          'pixel-meter',
          danger && 'animate-pulse motion-reduce:animate-none',
        )}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
      >
        <div
          className="transition-[width] duration-150 ease-[steps(4)] motion-reduce:transition-none"
          style={{ width: `${Math.max(2, value * 100)}%`, background: color }}
        />
      </div>
    </div>
  )
}

function ActionButton({
  label,
  hotkey,
  icon: Icon,
  cooldown,
  disabled,
  onClick,
}: {
  label: string
  hotkey: string
  icon: LucideIcon
  cooldown: number
  disabled: boolean
  onClick: () => void
}) {
  const cooling = cooldown > 0.001
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || cooling}
      className="cel-btn relative flex items-center justify-center gap-2 overflow-hidden px-2 py-2.5 text-sm font-semibold sm:text-base"
    >
      {cooling && (
        <span
          className="absolute inset-y-0 left-0 bg-[var(--ink)]/15"
          style={{ width: `${Math.min(1, cooldown) * 100}%` }}
          aria-hidden
        />
      )}
      <Icon className="relative size-4 shrink-0 sm:size-5" aria-hidden />
      <span className="relative truncate">{label}</span>
      <kbd className="relative hidden border-2 border-[var(--ink)]/40 px-1 font-display text-[8px] leading-tight sm:inline">
        {hotkey}
      </kbd>
    </button>
  )
}
