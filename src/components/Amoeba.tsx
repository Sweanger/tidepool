import { useEffect, useRef, useState, useId } from 'react'
import type { Scores } from '../types'
import { EMOTIONS, emotionVector, warmth } from '../lib/emotions'
import { mixHex, lighten, darken } from '../lib/color'

// ---------------------------------------------------------------------------
// The amoeba. Eight arms on a soft blobby body, one arm per emotion at a fixed
// angle, length scaled by that emotion's score. Body tint blends warm↔cool from
// the overall profile. Arms render UNDER the body so their bases tuck away.
// ---------------------------------------------------------------------------

const C = 100 // centre of the 200×200 viewBox
const R = 42 // body radius
const INNER = 26 // where arm bases start (hidden under the body)
const ARM_MIN = 9
const ARM_MAX = 49

const COOL = '#8FD0DC'
const WARM = '#F4C98A'

interface AmoebaProps {
  scores: Scores
  size?: number
  /** Play the one-shot assemble animation (arms grow out, staggered). */
  assemble?: boolean
  onAssembled?: () => void
  /** Mid-evolution look: shrink the arms toward the body (0–1). */
  armScale?: number
  /** Blend the body toward a species colour as it starts to morph. */
  tint?: string
  /** Draw a little tail fin (used by the morphling stage). */
  tail?: boolean
  /** Gentle idle breathing/bob (on by default). */
  idle?: boolean
  className?: string
}

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3)
const easeOutBack = (x: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

/** Smooth closed path through points via Catmull-Rom → cubic bézier. */
function smoothClosedPath(points: [number, number][]): string {
  const n = points.length
  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)} `
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n]
    const p1 = points[i]
    const p2 = points[(i + 1) % n]
    const p3 = points[(i + 2) % n]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += `C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)} `
  }
  return d + 'Z'
}

/** Wobbly blob outline — a circle nudged by two low-frequency waves. */
function blobPath(seed: number): string {
  const pts: [number, number][] = []
  const count = 12
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const wob =
      1 + 0.05 * Math.sin(a * 3 + seed * 6.2) + 0.04 * Math.cos(a * 2 - seed * 3.1)
    pts.push([C + Math.cos(a) * R * wob, C + Math.sin(a) * R * wob])
  }
  return smoothClosedPath(pts)
}

export default function Amoeba({
  scores,
  size = 180,
  assemble = false,
  onAssembled,
  armScale = 1,
  tint,
  tail = false,
  idle = true,
  className = '',
}: AmoebaProps) {
  const gid = useId().replace(/:/g, '')
  const seed = useRef(Math.random()).current
  const doneRef = useRef(onAssembled)
  doneRef.current = onAssembled

  const [t, setT] = useState(assemble ? 0 : 1)
  useEffect(() => {
    if (!assemble) {
      setT(1)
      return
    }
    let raf = 0
    let start = 0
    const dur = 1000
    const step = (ts: number) => {
      if (!start) start = ts
      const p = clamp01((ts - start) / dur)
      setT(p)
      if (p < 1) raf = requestAnimationFrame(step)
      else doneRef.current?.()
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [assemble])

  let bodyColor = mixHex(COOL, WARM, warmth(scores))
  if (tint) bodyColor = mixHex(bodyColor, tint, 0.5)
  const bodyLight = lighten(bodyColor, 0.32)
  const bodyDark = darken(bodyColor, 0.12)

  const bodyScale = assemble ? easeOutBack(clamp01(t / 0.42)) : 1
  const eyeOpacity = assemble ? clamp01((t - 0.5) / 0.35) : 1

  const blob = blobPath(seed)

  return (
    <div
      className={`${idle ? 'animate-breathe' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden>
        <defs>
          <radialGradient id={`body-${gid}`} cx="42%" cy="36%" r="70%">
            <stop offset="0%" stopColor={bodyLight} />
            <stop offset="70%" stopColor={bodyColor} />
            <stop offset="100%" stopColor={bodyDark} />
          </radialGradient>
        </defs>

        {/* arms (under the body) */}
        <g>
          {EMOTIONS.map((e, i) => {
            const v = emotionVector(e.angle)
            const perp = { x: -v.y, y: v.x }
            const score = scores[e.key]
            const fullLen = (ARM_MIN + (ARM_MAX - ARM_MIN) * (score / 100)) * armScale

            // staggered grow during assembly
            const p = assemble
              ? easeOutCubic(clamp01((t - i * 0.05) / 0.5))
              : 1
            const len = fullLen * p
            const outer = R + len
            const half = 6.5 + (score / 100) * 4
            const bend = Math.sin(seed * 9 + i * 1.7) * 7 * p

            const ax = C + v.x * INNER + perp.x * half
            const ay = C + v.y * INNER + perp.y * half
            const bx = C + v.x * INNER - perp.x * half
            const by = C + v.y * INNER - perp.y * half
            const tx = C + v.x * outer + perp.x * bend
            const ty = C + v.y * outer + perp.y * bend
            const c1x = C + v.x * outer * 0.62 + perp.x * (half * 1.1 + bend)
            const c1y = C + v.y * outer * 0.62 + perp.y * (half * 1.1 + bend)
            const c2x = C + v.x * outer * 0.62 - perp.x * (half * 1.1 - bend)
            const c2y = C + v.y * outer * 0.62 - perp.y * (half * 1.1 - bend)

            const tipR = (half * 0.78) * (0.6 + 0.4 * p)

            return (
              <g key={e.key} opacity={0.96}>
                <path
                  d={`M ${ax} ${ay} Q ${c1x} ${c1y} ${tx} ${ty} Q ${c2x} ${c2y} ${bx} ${by} Z`}
                  fill={e.color}
                />
                <circle cx={tx} cy={ty} r={tipR} fill={lighten(e.color, 0.28)} />
              </g>
            )
          })}
        </g>

        {/* body */}
        <g style={{ transform: `scale(${bodyScale})`, transformOrigin: '100px 100px' }}>
          <path d={blob} fill={`url(#body-${gid})`} stroke={bodyDark} strokeWidth={1.5} />

          {tail && (
            <path
              d={`M ${C - 12} ${C + R - 4} Q ${C} ${C + R + 22} ${C + 12} ${C + R - 4} Q ${C} ${C + R + 6} ${C - 12} ${C + R - 4} Z`}
              fill={mixHex(bodyColor, tint ?? bodyColor, 0.6)}
            />
          )}

          {/* face */}
          <g opacity={eyeOpacity}>
            <ellipse cx={C - 13} cy={C - 4} rx={7.5} ry={9} fill="#FFFDF8" />
            <ellipse cx={C + 13} cy={C - 4} rx={7.5} ry={9} fill="#FFFDF8" />
            <circle cx={C - 12} cy={C - 1} r={3.4} fill="#3C342C" />
            <circle cx={C + 14} cy={C - 1} r={3.4} fill="#3C342C" />
            <circle cx={C - 13.4} cy={C - 3} r={1.1} fill="#FFFFFF" />
            <circle cx={C + 12.6} cy={C - 3} r={1.1} fill="#FFFFFF" />
            <path
              d={`M ${C - 7} ${C + 11} Q ${C} ${C + 16} ${C + 7} ${C + 11}`}
              fill="none"
              stroke={darken(bodyColor, 0.28)}
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.7}
            />
          </g>
        </g>
      </svg>
    </div>
  )
}
