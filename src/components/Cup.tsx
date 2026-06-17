import { useId, type ReactNode } from 'react'

// ---------------------------------------------------------------------------
// A glass of water whose level rises with `fill` (0–1). Used two ways:
//   • Record — fills live as you write (more words = fuller).
//   • Reveal — holds the newborn amoeba in `children`, ready to be poured.
// The water is a single group translated up/down (CSS-transitioned) behind a
// clip in the shape of the glass, with two drifting wave layers on its surface.
// ---------------------------------------------------------------------------

interface Props {
  fill: number // 0–1
  size?: number
  children?: ReactNode
  className?: string
}

const RANGE = 114 // inner rim (y=24) → inner base (y=138)

export default function Cup({ fill, size = 200, children, className = '' }: Props) {
  const id = useId().replace(/:/g, '')
  const f = Math.max(0, Math.min(1, fill))
  const translateY = (1 - f) * RANGE

  return (
    <div
      className={className}
      style={{ width: size, height: size * 1.26, position: 'relative' }}
    >
      <svg viewBox="0 0 120 150" width={size} height={size * 1.26} aria-hidden>
        <defs>
          <clipPath id={`glass-${id}`}>
            <path d="M26 24 L94 24 L86 138 Q86 142 82 142 L38 142 Q34 142 34 138 Z" />
          </clipPath>
          <linearGradient id={`water-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9FD8E2" />
            <stop offset="100%" stopColor="#3E9DAE" />
          </linearGradient>
          <linearGradient id={`glassShine-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="40%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* water */}
        <g clipPath={`url(#glass-${id})`}>
          <g
            style={{
              transform: `translateY(${translateY}px)`,
              transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <rect x="18" y="30" width="84" height="200" fill={`url(#water-${id})`} />
            {/* drifting surface waves (two layers for depth) */}
            <g style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'wave-x 3.2s linear infinite' }}>
              <path
                d="M-6 30 q15 -7 30 0 t30 0 t30 0 t30 0 t30 0 v10 h-180 Z"
                fill="#B6E4EC"
                opacity="0.85"
              />
            </g>
            <g style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'wave-x 2.3s linear infinite reverse' }}>
              <path
                d="M-6 32 q15 6 30 0 t30 0 t30 0 t30 0 t30 0 v8 h-180 Z"
                fill="#8FD0DC"
                opacity="0.7"
              />
            </g>
          </g>
        </g>

        {/* glass body */}
        <path
          d="M26 24 L94 24 L86 138 Q86 142 82 142 L38 142 Q34 142 34 138 Z"
          fill="#EAF6F8"
          fillOpacity="0.10"
          stroke="#BFD9DE"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* rim */}
        <ellipse cx="60" cy="24" rx="34" ry="5.5" fill="none" stroke="#CDE6EA" strokeWidth="2.4" />
        {/* shine */}
        <path d="M34 30 L41 132 L47 132 L41 30 Z" fill={`url(#glassShine-${id})`} opacity="0.7" />
        <path d="M80 34 L84 120 L86 120 L83 34 Z" fill="#ffffff" opacity="0.18" />
      </svg>

      {/* contents (the amoeba), floating in the water */}
      {children && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '46%',
            transform: 'translate(-50%, -50%)',
            width: size * 0.6,
            height: size * 0.6,
          }}
          className="animate-bob flex items-center justify-center pointer-events-none"
        >
          {children}
        </div>
      )}
    </div>
  )
}
