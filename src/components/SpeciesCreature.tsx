import { useId, type CSSProperties } from 'react'
import type { SpeciesKey } from '../lib/species'

// ---------------------------------------------------------------------------
// The evolved sea creatures. All drawn FACING RIGHT inside a shared 120×96
// viewBox so the ocean can scale + flip them uniformly. Built from simple
// shapes (ellipses, triangles, a few paths) for charm and robustness; each has
// one iconic moving part (a flicking tail, swaying tentacles, a glowing lure).
// ---------------------------------------------------------------------------

interface Props {
  species: SpeciesKey
  size?: number
  className?: string
}

const wiggle = (origin: string, dur = 1.6): CSSProperties => ({
  transformBox: 'fill-box',
  transformOrigin: origin,
  animation: `wiggle ${dur}s ease-in-out infinite`,
})
const sway = (origin: string, dur = 3): CSSProperties => ({
  transformBox: 'fill-box',
  transformOrigin: origin,
  animation: `sway ${dur}s ease-in-out infinite`,
})

export default function SpeciesCreature({ species, size = 120, className = '' }: Props) {
  const raw = useId().replace(/:/g, '')
  const g = (n: string) => `${species}-${raw}-${n}`

  return (
    <svg
      viewBox="0 0 120 96"
      width={size}
      height={size * 0.8}
      className={className}
      aria-hidden
    >
      {species === 'fish' && <Fish g={g} />}
      {species === 'clownfish' && <Clownfish g={g} />}
      {species === 'shark' && <Shark g={g} />}
      {species === 'whale' && <Whale g={g} />}
      {species === 'anglerfish' && <Anglerfish g={g} />}
      {species === 'jellyfish' && <Jellyfish g={g} />}
      {species === 'octopus' && <Octopus g={g} />}
      {species === 'squid' && <Squid g={g} />}
    </svg>
  )
}

type GFn = (n: string) => string

function Eye({ cx, cy, r = 5 }: { cx: number; cy: number; r?: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="#FFFDF8" />
      <circle cx={cx + r * 0.18} cy={cy + r * 0.1} r={r * 0.55} fill="#332B24" />
      <circle cx={cx - r * 0.1} cy={cy - r * 0.2} r={r * 0.18} fill="#fff" />
    </>
  )
}

// --- reef fish (gratitude) -------------------------------------------------
function Fish({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6C04A" />
          <stop offset="100%" stopColor="#2FA3B0" />
        </linearGradient>
      </defs>
      <g style={wiggle('right center', 1.3)}>
        <path d="M34 48 L10 30 Q18 48 10 66 Z" fill="#2C8E9A" />
      </g>
      <path d="M50 28 Q62 14 80 30 Z" fill="#2C8E9A" />
      <path d="M52 68 Q62 82 76 66 Z" fill="#2C8E9A" />
      <ellipse cx="62" cy="48" rx="30" ry="19" fill={`url(#${g('b')})`} />
      <path d="M58 30 Q60 48 58 66" stroke="#ffffff" strokeWidth="3" opacity="0.45" fill="none" />
      <path d="M72 33 Q74 48 72 63" stroke="#ffffff" strokeWidth="3" opacity="0.4" fill="none" />
      <path d="M90 44 Q95 48 90 52" stroke="#E8915A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Eye cx={80} cy={45} r={4.4} />
    </g>
  )
}

// --- clownfish (joy) -------------------------------------------------------
function Clownfish({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <clipPath id={g('body')}>
          <ellipse cx="58" cy="48" rx="31" ry="18" />
        </clipPath>
      </defs>
      <g style={wiggle('right center', 1.2)}>
        <path d="M30 48 L8 32 Q16 48 8 64 Z" fill="#F2792E" />
        <path d="M8 32 Q14 48 8 64" stroke="#2A2622" strokeWidth="2.4" fill="none" />
      </g>
      <path d="M48 30 Q60 18 76 31 Z" fill="#F2792E" />
      <path d="M50 66 Q60 80 74 67 Z" fill="#F2792E" />
      <ellipse cx="58" cy="48" rx="31" ry="18" fill="#F2792E" />
      <g clipPath={`url(#${g('body')})`}>
        <rect x="40" y="28" width="9" height="40" fill="#FFFBF4" />
        <rect x="62" y="28" width="11" height="40" fill="#FFFBF4" />
        <rect x="37" y="28" width="3" height="40" fill="#2A2622" opacity="0.85" />
        <rect x="49" y="28" width="2.4" height="40" fill="#2A2622" opacity="0.7" />
        <rect x="60" y="28" width="2.4" height="40" fill="#2A2622" opacity="0.7" />
        <rect x="73" y="28" width="2.4" height="40" fill="#2A2622" opacity="0.7" />
      </g>
      <ellipse cx="58" cy="48" rx="31" ry="18" fill="none" stroke="#D9641C" strokeWidth="1.5" />
      <Eye cx={80} cy={45} r={4.2} />
    </g>
  )
}

// --- shark (anger) ---------------------------------------------------------
function Shark({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A2B0" />
          <stop offset="60%" stopColor="#7E8D9C" />
          <stop offset="61%" stopColor="#C9D3DA" />
          <stop offset="100%" stopColor="#E6ECEF" />
        </linearGradient>
      </defs>
      <g style={wiggle('right center', 1.5)}>
        <path d="M26 47 L8 31 Q15 47 8 63 Z" fill="#7E8D9C" />
      </g>
      <path d="M60 30 L72 9 L80 31 Z" fill="#7E8D9C" />
      <path d="M62 56 L74 73 L84 55 Z" fill="#8B98A6" />
      <path d="M24 42 C40 25 86 25 112 47 C86 64 40 61 24 52 C22 49 22 45 24 42 Z" fill={`url(#${g('b')})`} />
      <path d="M70 58 C84 60 100 56 110 50 C100 56 86 60 72 60 Z" fill="#EDF1F3" opacity="0.7" />
      <path d="M96 40 q2 5 0 10 M101 40 q2 5 0 10 M106 41 q1.6 4 0 8" stroke="#6E7C8B" strokeWidth="1.4" fill="none" />
      <path d="M99 54 L112 50" stroke="#5C6976" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M101 54 l3 -3 M105 53 l3 -2.4" stroke="#fff" strokeWidth="1.2" />
      <Eye cx={100} cy={43} r={3} />
    </g>
  )
}

// --- whale (calm) ----------------------------------------------------------
function Whale({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6E93B0" />
          <stop offset="62%" stopColor="#5E83A2" />
          <stop offset="63%" stopColor="#D9E6EC" />
          <stop offset="100%" stopColor="#EAF2F5" />
        </linearGradient>
      </defs>
      {/* spout */}
      <g style={{ transformBox: 'fill-box', transformOrigin: 'center bottom', animation: 'sway 2.4s ease-in-out infinite' }}>
        <path d="M92 26 q-3 -10 -6 -14 M92 26 q0 -11 0 -16 M92 26 q3 -10 6 -14" stroke="#ABD4DF" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.8" />
      </g>
      <g style={wiggle('right center', 2)}>
        <path d="M24 46 C12 36 8 40 3 33 C10 44 9 50 3 60 C9 54 16 52 24 50 Z" fill="#5E83A2" />
      </g>
      <path d="M24 44 C24 26 62 20 94 30 C106 33 112 41 112 49 C112 60 96 66 70 66 C42 66 24 60 24 44 Z" fill={`url(#${g('b')})`} />
      <path d="M44 60 C60 68 92 66 108 54 C96 64 64 66 44 62 Z" fill="#EFF5F7" opacity="0.6" />
      <path d="M70 58 Q90 60 108 52" stroke="#4E7390" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M40 64 q4 6 10 5" stroke="#4E7390" strokeWidth="1.4" fill="none" opacity="0.5" />
      <Eye cx={98} cy={46} r={3.4} />
    </g>
  )
}

// --- anglerfish (anxiety) --------------------------------------------------
function Anglerfish({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <radialGradient id={g('b')} cx="60%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#46586A" />
          <stop offset="100%" stopColor="#2C3B49" />
        </radialGradient>
        <radialGradient id={g('lure')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF6CC" />
          <stop offset="60%" stopColor="#F6D86A" />
          <stop offset="100%" stopColor="#F6D86A" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* lure */}
      <path d="M74 30 Q86 14 98 16" stroke="#27333E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="99" cy="15" r="9" fill={`url(#${g('lure')})`} style={{ animation: 'glow 2.2s ease-in-out infinite' }} />
      <circle cx="99" cy="15" r="3.4" fill="#FFF3B0" />
      <g style={wiggle('left center', 1.8)}>
        <path d="M30 48 L14 38 Q22 48 14 58 Z" fill="#36475A" />
      </g>
      <path d="M34 50 C34 32 56 28 78 34 C96 39 106 46 106 52 C92 56 96 58 86 60 C64 70 34 66 34 50 Z" fill={`url(#${g('b')})`} />
      {/* jaw + teeth */}
      <path d="M78 56 L106 52 L86 62 Z" fill="#1E2932" />
      <path d="M82 56 l2 4 l3 -3 l2 4 l3 -3 l2 3" stroke="#FBFBF5" strokeWidth="1.3" fill="none" />
      <path d="M84 55 l1.5 -3 l3 2 l2 -3 l2.5 2.4" stroke="#FBFBF5" strokeWidth="1.3" fill="none" opacity="0.85" />
      <Eye cx={74} cy={45} r={5} />
    </g>
  )
}

// --- jellyfish (sadness) — drifts vertically -------------------------------
function Jellyfish({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E7CBF2" />
          <stop offset="100%" stopColor="#BE92DC" />
        </linearGradient>
      </defs>
      <g style={sway('center top', 3.4)}>
        <path d="M40 38 q3 28 -2 44 M50 40 q-2 30 2 46 M60 41 q0 30 0 46 M70 40 q2 30 -2 46 M80 38 q-3 28 2 44"
          stroke="#C79BE0" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
        <path d="M52 40 q-4 18 0 34 q4 -16 0 -34 M68 40 q4 18 0 34 q-4 -16 0 -34"
          fill="#D7B2EA" opacity="0.7" />
      </g>
      <path d="M30 36 C30 14 90 14 90 36 C86 42 84 46 79 38 C74 46 70 46 66 38 C61 46 57 46 53 38 C48 46 44 46 41 38 C36 46 34 42 30 36 Z"
        fill={`url(#${g('b')})`} opacity="0.86" />
      <ellipse cx="60" cy="28" rx="22" ry="12" fill="#FFFFFF" opacity="0.22" />
      <circle cx="52" cy="30" r="2.2" fill="#5B4A66" opacity="0.7" />
      <circle cx="68" cy="30" r="2.2" fill="#5B4A66" opacity="0.7" />
    </g>
  )
}

// --- octopus (guilt) — bottom-dweller --------------------------------------
function Octopus({ g }: { g: GFn }) {
  const legs = Array.from({ length: 8 }, (_, i) => {
    const t = i / 7
    const baseX = 36 + t * 48
    const dir = (baseX - 60) / 22
    const midX = baseX + dir * 12
    const tipX = baseX + dir * 20
    return `M${baseX} 50 Q ${midX} 72 ${tipX} 86`
  })
  return (
    <g>
      <defs>
        <radialGradient id={g('b')} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#D58FBC" />
          <stop offset="100%" stopColor="#B5739E" />
        </radialGradient>
      </defs>
      <g style={sway('center top', 3.2)}>
        {legs.map((d, i) => (
          <path key={i} d={d} stroke="#B5739E" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        ))}
        {legs.map((d, i) => (
          <path key={`o${i}`} d={d} stroke="#C98BB3" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
        ))}
      </g>
      <path d="M38 44 C38 18 82 18 82 44 C82 53 73 57 60 57 C47 57 38 53 38 44 Z" fill={`url(#${g('b')})`} />
      <Eye cx={51} cy={38} r={5} />
      <Eye cx={69} cy={38} r={5} />
      <path d="M55 48 Q60 51 65 48" stroke="#7E5070" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6" />
    </g>
  )
}

// --- squid (stress) --------------------------------------------------------
function Squid({ g }: { g: GFn }) {
  return (
    <g>
      <defs>
        <linearGradient id={g('b')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C66E8B" />
          <stop offset="100%" stopColor="#DD8AA6" />
        </linearGradient>
      </defs>
      {/* trailing arms (front, right) */}
      <g style={sway('left center', 2.6)}>
        <path d="M84 44 q16 2 28 -2 M84 48 q18 4 30 2 M84 52 q16 4 26 8 M84 46 q20 -2 30 -8 M84 50 q18 6 24 12"
          stroke="#CE7A95" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M84 47 q22 0 34 -6 M84 51 q22 6 32 12" stroke="#B86683" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      {/* fins at the back tip */}
      <path d="M30 40 L10 30 Q24 44 30 44 Z" fill="#C06889" />
      <path d="M30 56 L10 66 Q24 52 30 52 Z" fill="#C06889" />
      <path d="M86 40 C66 30 30 34 16 47 C30 62 66 66 86 56 C92 52 92 44 86 40 Z" fill={`url(#${g('b')})`} />
      <ellipse cx="40" cy="40" rx="20" ry="6" fill="#FFFFFF" opacity="0.18" />
      <Eye cx={76} cy={47} r={5.5} />
    </g>
  )
}
