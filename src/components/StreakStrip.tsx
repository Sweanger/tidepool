import type { Entry } from '../types'
import {
  last7Days,
  journaledDayKeys,
  dayKey,
  computeStreak,
  shortWeekday,
} from '../lib/format'
import { streakUnit } from '../lib/format'

// 7-day cadence strip. A small flower marks days journaled; today is ringed.
// Streak counter uses whatever STREAK_MODE is configured (weekly by default).

function Flower({ on }: { on: boolean }) {
  if (!on) {
    return <span className="block h-2 w-2 rounded-full bg-ink-faint/40" />
  }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="12"
          cy="6.5"
          rx="3"
          ry="4.6"
          fill="#F0A6A0"
          transform={`rotate(${a} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="3.1" fill="#F2C879" />
    </svg>
  )
}

export default function StreakStrip({ entries, now = new Date() }: { entries: Entry[]; now?: Date }) {
  const days = last7Days(now)
  const done = journaledDayKeys(entries)
  const todayKey = dayKey(now)
  const streak = computeStreak(entries, now)

  return (
    <div className="rounded-[1.75rem] bg-white/55 px-4 py-3 shadow-soft backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-sm font-semibold text-ink-soft">This week</span>
        <span className="flex items-center gap-1.5 text-sm font-bold text-ink">
          <span className="text-base">🌊</span>
          {streak} {streakUnit}
          {streak === 1 ? '' : 's'} in a row
        </span>
      </div>
      <div className="flex items-stretch justify-between gap-1">
        {days.map((d) => {
          const k = dayKey(d)
          const isToday = k === todayKey
          const on = done.has(k)
          return (
            <div
              key={k}
              className={
                'flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 transition ' +
                (isToday ? 'bg-clay/12 ring-2 ring-clay/40' : '')
              }
            >
              <span className="text-[11px] font-semibold text-ink-soft">{shortWeekday(d)}</span>
              <span className="flex h-6 items-center justify-center">
                <Flower on={on} />
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
