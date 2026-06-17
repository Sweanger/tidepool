import { useEffect, useState } from 'react'
import type { EntryDraft } from '../lib/draft'
import Cup from '../components/Cup'
import Amoeba from '../components/Amoeba'
import ScoreBars from '../components/ScoreBars'
import { Card } from '../components/ui'
import { topEmotions, EMOTION_BY_KEY } from '../lib/emotions'
import { DEPTH_PER_TANK } from '../lib/config'

type Phase = 'assembling' | 'ready' | 'pouring'

export default function Reveal({
  draft,
  depth,
  onPoured,
}: {
  draft: EntryDraft
  depth: number
  onPoured: () => void
}) {
  const [phase, setPhase] = useState<Phase>('assembling')
  const [landed, setLanded] = useState(false)
  const scores = draft.entry.scores

  // band heights (% of screen) — representational; the real depth lives in state
  const baseBand = Math.min(40, 18 + (depth / DEPTH_PER_TANK) * 26)
  const increment = Math.round(draft.entry.cupFill * 14)
  const bandPct = phase === 'pouring' && landed ? baseBand + increment : baseBand

  useEffect(() => {
    if (phase !== 'pouring') return
    const raf = requestAnimationFrame(() => setLanded(true))
    const done = setTimeout(onPoured, 2200)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(done)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const top2 = topEmotions(scores, 2)
    .map((k) => EMOTION_BY_KEY[k].label.toLowerCase())
    .join(' and ')

  return (
    <div
      className="animate-fade-in relative flex w-full max-w-[460px] flex-col items-center overflow-hidden px-5"
      style={{ height: '100dvh' }}
    >
      <header className="pt-8 text-center">
        <h2 className="font-hand text-3xl text-clay">
          {phase === 'ready' ? 'Tap the cup to pour it in' : 'Here’s what surfaced'}
        </h2>
        {phase !== 'pouring' && (
          <p className="mt-1 text-sm text-ink-soft">
            mostly <span className="font-semibold text-ink">{top2}</span> today
          </p>
        )}
      </header>

      {/* the cup with its newborn amoeba */}
      <button
        onClick={() => phase === 'ready' && setPhase('pouring')}
        disabled={phase !== 'ready'}
        className="relative mt-3 tap-highlight-none"
        style={{
          transform: phase === 'pouring' ? 'rotate(46deg) translateY(8px)' : 'none',
          transformOrigin: '38% 88%',
          transition: 'transform 0.6s cubic-bezier(0.5, 0, 0.5, 1)',
          cursor: phase === 'ready' ? 'pointer' : 'default',
        }}
      >
        {/* attention pulse while ready */}
        {phase === 'ready' && (
          <span className="pointer-events-none absolute inset-0 -z-10 m-auto h-40 w-40 rounded-full bg-clay/30"
            style={{ animation: 'pulse-ring 1.8s ease-out infinite' }} />
        )}
        <Cup fill={Math.max(0.55, draft.entry.cupFill)} size={184}>
          {phase !== 'pouring' && (
            <Amoeba
              scores={scores}
              size={108}
              assemble
              onAssembled={() => setPhase((p) => (p === 'assembling' ? 'ready' : p))}
            />
          )}
        </Cup>
      </button>

      {/* score readout */}
      <Card
        className={`mt-2 w-full max-w-[22rem] transition-all duration-500 ${
          phase === 'assembling' ? 'translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-ink-faint">
          Eight feelings, eight arms
        </p>
        <ScoreBars scores={scores} />
      </Card>

      {/* falling droplets during the pour */}
      {phase === 'pouring' && (
        <div className="pointer-events-none absolute inset-0">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className="absolute left-1/2 rounded-full bg-ocean-light/80"
              style={{
                top: '30%',
                width: 5,
                height: 8,
                marginLeft: -28 + i * 6,
                animation: `flake-fall 1s ease-in ${i * 0.06}s forwards`,
              }}
            />
          ))}
          {/* the amoeba pouring down into the ocean */}
          <div
            className="absolute left-1/2"
            style={{
              top: landed ? `${100 - bandPct * 0.6}%` : '30%',
              transform: `translate(-50%, -50%) scale(${landed ? 0.62 : 1}) rotate(${landed ? 200 : 0}deg)`,
              transition: 'top 1s cubic-bezier(0.5, 0, 0.7, 1), transform 1.1s cubic-bezier(0.5, 0, 0.7, 1)',
            }}
          >
            <Amoeba scores={scores} size={104} idle={false} />
          </div>
        </div>
      )}

      {/* the ocean rising to meet it */}
      <div
        className="absolute inset-x-0 bottom-0 overflow-hidden"
        style={{
          height: `${bandPct}%`,
          transition: 'height 1.1s cubic-bezier(0.4, 0, 0.2, 1)',
          background: 'linear-gradient(180deg, #7FC9D6 0%, #3E9DAE 45%, #12545F 100%)',
        }}
        aria-hidden
      >
        <svg
          className="absolute left-0 top-[-12px] h-6 w-[200%]"
          style={{ transformBox: 'fill-box', animation: 'wave-x 6s linear infinite' }}
          viewBox="0 0 240 24"
          preserveAspectRatio="none"
        >
          <path d="M0 14 q15 -9 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V24 H0 Z" fill="#9FD8E2" opacity="0.7" />
        </svg>
      </div>
    </div>
  )
}
