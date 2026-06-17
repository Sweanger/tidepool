import { useEffect, useRef, useState } from 'react'
import type { Creature } from '../types'
import CreatureView from './CreatureView'
import { speciesFor, SPECIES, type SpeciesKey } from '../lib/species'
import { DEPTH_PER_TANK, MAX_SWIMMERS } from '../lib/config'

// ---------------------------------------------------------------------------
// Side-view tank. Water level = accumulated depth. Creatures drift on a single
// lightweight rAF loop that writes transforms straight to the DOM (no React
// re-render per frame). Motion is capped at MAX_SWIMMERS for performance.
// ---------------------------------------------------------------------------

interface Kin {
  x: number // 0–1 of tank width
  y: number // 0–1 of tank height
  vx: number
  vy: number
  phase: number
  bob: number
  band: [number, number]
  speed: number
  vertical: boolean
  face: number // -1 | 1
}

interface Props {
  creatures: Creature[]
  depth: number
  onFeedCreature?: (id: string) => void
  feedSignal?: number // increments to sprinkle food
  className?: string
}

function sizeFor(c: Creature): number {
  if (c.stage < 2) return c.stage === 1 ? 78 : 84
  const sp = (c.species ?? speciesFor(c.birthScores)) as SpeciesKey
  const map: Record<SpeciesKey, number> = {
    whale: 132,
    shark: 116,
    squid: 96,
    octopus: 92,
    anglerfish: 92,
    jellyfish: 84,
    fish: 80,
    clownfish: 74,
  }
  return map[sp] ?? 90
}

function kinFor(c: Creature): Kin {
  const stage2 = c.stage === 2
  const sp = stage2 ? ((c.species ?? speciesFor(c.birthScores)) as SpeciesKey) : null
  const band: [number, number] = sp ? SPECIES[sp].band : [0.32, 0.8]

  let speed = 0.05
  let vertical = false
  if (sp === 'jellyfish') {
    speed = 0.018
    vertical = true
  } else if (sp === 'whale') speed = 0.035
  else if (sp === 'octopus') speed = 0.028
  else if (sp === 'shark') speed = 0.085
  else if (sp === 'squid') speed = 0.08
  else if (sp === 'anglerfish') speed = 0.04
  else if (sp === 'clownfish' || sp === 'fish') speed = 0.07
  else speed = 0.04 // amoeba / morphling

  const dir = c.seed > 0.5 ? 1 : -1
  return {
    x: 0.15 + c.seed * 0.7,
    y: band[0] + (band[1] - band[0]) * ((c.seed * 1.7) % 1),
    vx: speed * dir,
    vy: (c.seed - 0.5) * 0.02,
    phase: c.seed * Math.PI * 2,
    bob: vertical ? 0.05 : 0.018,
    band,
    speed,
    vertical,
    face: dir,
  }
}

interface Flake {
  key: number
  left: number
  delay: number
}

export default function Ocean({ creatures, depth, onFeedCreature, feedSignal = 0, className = '' }: Props) {
  const swimmers = creatures.slice(-MAX_SWIMMERS)
  const depthFraction = Math.max(0.05, Math.min(0.97, depth / DEPTH_PER_TANK))
  const waterTopPct = (1 - depthFraction) * 100

  const tankRef = useRef<HTMLDivElement>(null)
  const sizeRef = useRef({ w: 360, h: 480 })
  const depthRef = useRef(depthFraction)
  depthRef.current = depthFraction

  const kinRef = useRef<Map<string, Kin>>(new Map())
  const posEls = useRef<Map<string, HTMLDivElement>>(new Map())
  const faceEls = useRef<Map<string, HTMLDivElement>>(new Map())

  // reconcile kinematics when the creature set changes (keep existing motion)
  useEffect(() => {
    const next = new Map<string, Kin>()
    for (const c of swimmers) {
      next.set(c.id, kinRef.current.get(c.id) ?? kinFor(c))
    }
    kinRef.current = next
  }, [swimmers.map((c) => c.id).join(',')])

  // single animation loop
  useEffect(() => {
    const el = tankRef.current
    if (!el) return
    const measure = () => {
      sizeRef.current = { w: el.clientWidth, h: el.clientHeight }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)

    let raf = 0
    let last = 0
    const tick = (ts: number) => {
      if (!last) last = ts
      const dt = Math.min(0.05, (ts - last) / 1000)
      last = ts
      const { w, h } = sizeRef.current
      const waterTop = 1 - depthRef.current

      kinRef.current.forEach((k, id) => {
        k.phase += dt
        // gentle wander
        k.vx += (Math.sin(k.phase * 0.7) * 0.5 + (Math.random() - 0.5)) * k.speed * 0.04
        k.vx = Math.max(-k.speed * 1.5, Math.min(k.speed * 1.5, k.vx))
        if (Math.abs(k.vx) < k.speed * 0.3) k.vx = k.speed * Math.sign(k.vx || 1)

        k.x += k.vx * dt
        if (k.vertical) k.vy = Math.sin(k.phase * 0.6) * k.speed
        k.y += k.vy * dt

        // bounds
        const loY = Math.max(k.band[0], waterTop + 0.05)
        const hiY = Math.min(k.band[1], 0.95)
        const lo = Math.min(loY, hiY)
        const hi = Math.max(loY, hiY)
        if (k.x < 0.08) {
          k.x = 0.08
          k.vx = Math.abs(k.vx)
        } else if (k.x > 0.92) {
          k.x = 0.92
          k.vx = -Math.abs(k.vx)
        }
        if (k.y < lo) {
          k.y = lo
          k.vy = Math.abs(k.vy)
        } else if (k.y > hi) {
          k.y = hi
          k.vy = -Math.abs(k.vy)
        }

        const bob = Math.sin(k.phase * 1.3 + k.phase) * k.bob
        const posEl = posEls.current.get(id)
        if (posEl) {
          posEl.style.transform = `translate3d(${(k.x * w).toFixed(1)}px, ${((k.y + bob) * h).toFixed(1)}px, 0)`
        }
        const desiredFace = k.vx >= 0 ? 1 : -1
        if (desiredFace !== k.face) {
          k.face = desiredFace
          const faceEl = faceEls.current.get(id)
          if (faceEl) faceEl.style.transform = `translate(-50%, -50%) scaleX(${desiredFace})`
        }
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  // food flakes on feed
  const [flakes, setFlakes] = useState<Flake[]>([])
  useEffect(() => {
    if (!feedSignal) return
    const burst: Flake[] = Array.from({ length: 12 }, (_, i) => ({
      key: feedSignal * 100 + i,
      left: 12 + Math.random() * 76,
      delay: Math.random() * 0.5,
    }))
    setFlakes((f) => [...f, ...burst])
    const t = setTimeout(() => {
      setFlakes((f) => f.filter((x) => !burst.includes(x)))
    }, 2600)
    return () => clearTimeout(t)
  }, [feedSignal])

  return (
    <div
      ref={tankRef}
      className={`relative overflow-hidden rounded-[2rem] ${className}`}
      aria-label="Your ocean"
      style={{
        background: 'linear-gradient(#eaf6f6 0%, #eef7f3 100%)',
      }}
    >
      {/* water body */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          top: `${waterTopPct}%`,
          transition: 'top 1.1s cubic-bezier(0.4, 0, 0.2, 1)',
          background:
            'linear-gradient(180deg, #7FC9D6 0%, #3E9DAE 38%, #1E6E7E 78%, #12545F 100%)',
        }}
      >
        {/* drifting surface */}
        <svg
          className="absolute left-0 w-[200%] h-7"
          style={{ top: -14, transformBox: 'fill-box', animation: 'wave-x 7s linear infinite' }}
          viewBox="0 0 240 28"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path d="M0 16 q15 -10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V28 H0 Z" fill="#9FD8E2" opacity="0.7" />
          <path d="M0 18 q15 8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V28 H0 Z" fill="#BDE6EC" opacity="0.55" />
        </svg>

        {/* light rays */}
        <div className="absolute inset-0 overflow-hidden opacity-40 mix-blend-screen" aria-hidden>
          <div className="absolute -top-10 left-[18%] w-16 h-[140%] rotate-[14deg] bg-gradient-to-b from-white/70 to-transparent blur-[2px]" />
          <div className="absolute -top-10 left-[48%] w-10 h-[140%] rotate-[14deg] bg-gradient-to-b from-white/60 to-transparent blur-[2px]" />
          <div className="absolute -top-10 left-[72%] w-20 h-[140%] rotate-[14deg] bg-gradient-to-b from-white/50 to-transparent blur-[2px]" />
        </div>

        {/* bubbles */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden>
          {[8, 24, 40, 58, 74, 88].map((l, i) => (
            <span
              key={l}
              className="absolute bottom-2 rounded-full bg-white/40"
              style={{
                left: `${l}%`,
                width: 4 + (i % 3) * 2,
                height: 4 + (i % 3) * 2,
                animation: `rise ${5 + (i % 4)}s ease-in ${i * 0.9}s infinite`,
              }}
            />
          ))}
        </div>

        {/* seabed */}
        <div className="absolute inset-x-0 bottom-0 h-[12%]" aria-hidden>
          <svg viewBox="0 0 120 24" preserveAspectRatio="none" className="absolute bottom-0 w-full h-full">
            <path d="M0 14 Q30 6 60 12 T120 10 V24 H0 Z" fill="#E7D6B6" />
            <path d="M0 18 Q40 12 80 16 T120 15 V24 H0 Z" fill="#D8C29B" />
          </svg>
          <div
            className="absolute bottom-1 left-[16%] w-1.5 rounded-full bg-emerald-700/40"
            style={{ height: '70%', transformOrigin: 'bottom', animation: 'sway 4s ease-in-out infinite' }}
          />
          <div
            className="absolute bottom-1 left-[20%] w-1.5 rounded-full bg-emerald-700/30"
            style={{ height: '52%', transformOrigin: 'bottom', animation: 'sway 5s ease-in-out infinite' }}
          />
          <div
            className="absolute bottom-1 right-[18%] w-1.5 rounded-full bg-emerald-800/40"
            style={{ height: '60%', transformOrigin: 'bottom', animation: 'sway 4.6s ease-in-out infinite reverse' }}
          />
        </div>

        {/* food flakes */}
        {flakes.map((fl) => (
          <span
            key={fl.key}
            className="absolute top-0 rounded-[1px] bg-amber-300/90"
            style={{
              left: `${fl.left}%`,
              width: 3,
              height: 3,
              animation: `flake-fall 2.2s ease-in ${fl.delay}s forwards`,
            }}
          />
        ))}
      </div>

      {/* creatures */}
      {swimmers.map((c) => (
        <div
          key={c.id}
          ref={(el) => {
            if (el) posEls.current.set(c.id, el)
            else posEls.current.delete(c.id)
          }}
          className="absolute left-0 top-0 will-change-transform tap-highlight-none"
          style={{ cursor: onFeedCreature ? 'pointer' : 'default' }}
          onClick={onFeedCreature ? () => onFeedCreature(c.id) : undefined}
          title={onFeedCreature ? 'Feed this one' : undefined}
        >
          <div
            ref={(el) => {
              if (el) faceEls.current.set(c.id, el)
              else faceEls.current.delete(c.id)
            }}
            style={{ transform: 'translate(-50%, -50%)' }}
          >
            <CreatureView creature={c} size={sizeFor(c)} idle />
          </div>
        </div>
      ))}

      {/* glass sheen overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-white/40 shadow-[inset_0_2px_20px_rgba(255,255,255,0.35)]" />
    </div>
  )
}
