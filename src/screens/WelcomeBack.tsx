import { useApp } from '../state/AppState'
import { Screen, Button, Card } from '../components/ui'
import CreatureView from '../components/CreatureView'
import { dominantEmotion, EMOTION_BY_KEY } from '../lib/emotions'
import { daysBetween, relativeDay } from '../lib/format'
import type { EmotionKey } from '../types'

function recentLean(entries: { scores: Record<EmotionKey, number> }[]): EmotionKey | null {
  const recent = entries.slice(-3)
  if (!recent.length) return null
  const counts = new Map<EmotionKey, number>()
  for (const e of recent) {
    const d = dominantEmotion(e.scores)
    counts.set(d, (counts.get(d) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
}

export default function WelcomeBack({
  onBegin,
  onOcean,
}: {
  onBegin: () => void
  onOcean: () => void
}) {
  const { state } = useApp()
  const now = new Date()
  const entries = state.entries
  const last = entries[entries.length - 1]
  const lastCreature = last && state.creatures.find((c) => c.id === last.creatureId)
  const since = last ? daysBetween(new Date(last.createdAt), now) : 0
  const reflections = state.lastReflections.length ? state.lastReflections : last?.reflections ?? []
  const lean = recentLean(entries)
  const weeklyNudge = since >= 6

  return (
    <Screen className="items-center justify-center px-6">
      <div className="flex flex-1 flex-col items-center justify-center py-8">
        <p className="font-hand text-3xl text-clay">Welcome back</p>
        <p className="mt-1 text-sm text-ink-soft">
          Your last entry was {last ? relativeDay(new Date(last.createdAt), now) : 'a while ago'}.
        </p>

        {lastCreature && (
          <div className="animate-bob mt-4">
            <CreatureView creature={lastCreature} size={150} idle />
          </div>
        )}

        {lean && (
          <p className="mt-3 max-w-[20rem] text-center text-sm text-ink/80">
            Lately your entries have leaned{' '}
            <span
              className="font-bold"
              style={{ color: EMOTION_BY_KEY[lean].color }}
            >
              {EMOTION_BY_KEY[lean].label.toLowerCase()}
            </span>
            . Your ocean is now {state.ocean.depth.toFixed(1)} cups deep.
          </p>
        )}

        {reflections.length > 0 && (
          <Card className="mt-6 w-full">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-faint">
              Last time, you wanted to think about
            </p>
            <ul className="space-y-2">
              {reflections.map((r, i) => (
                <li key={i} className="flex gap-2 text-[15px] leading-relaxed text-ink/90">
                  <span className="mt-0.5 text-ocean">≈</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {weeklyNudge && (
          <p className="mt-4 rounded-full bg-clay/12 px-4 py-2 text-center text-sm font-semibold text-clay">
            It’s been about a week — a good moment to check in. 🌊
          </p>
        )}
      </div>

      <div className="flex w-full flex-col gap-2 pb-8">
        <Button onClick={onBegin} className="w-full">
          Begin today
        </Button>
        <Button variant="ghost" onClick={onOcean} className="w-full">
          Just visit the ocean
        </Button>
      </div>
    </Screen>
  )
}
