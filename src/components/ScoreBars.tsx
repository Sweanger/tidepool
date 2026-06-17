import type { Scores } from '../types'
import { EMOTIONS } from '../lib/emotions'

// Compact readout of the eight emotion scores. Order matches the amoeba's arm
// order so the chart and the creature read as the same thing.

export default function ScoreBars({
  scores,
  className = '',
}: {
  scores: Scores
  className?: string
}) {
  return (
    <div className={`grid grid-cols-2 gap-x-5 gap-y-2 ${className}`}>
      {EMOTIONS.map((e) => (
        <div key={e.key} className="flex items-center gap-2">
          <span className="w-16 shrink-0 text-[12px] font-semibold text-ink-soft">{e.label}</span>
          <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-black/5">
            <span
              className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700"
              style={{ width: `${scores[e.key]}%`, backgroundColor: e.color }}
            />
          </span>
          <span className="w-6 shrink-0 text-right text-[11px] font-bold tabular-nums text-ink">
            {scores[e.key]}
          </span>
        </div>
      ))}
    </div>
  )
}
