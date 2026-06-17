import { useApp } from '../state/AppState'
import { Screen, IconButton, Card } from '../components/ui'
import StreakStrip from '../components/StreakStrip'
import CreatureView from '../components/CreatureView'
import Ocean from '../components/Ocean'
import Amoeba from '../components/Amoeba'
import { longDate, relativeDay } from '../lib/format'
import { stageLabel } from '../lib/species'
import { emptyScores } from '../lib/emotions'
import { APP_NAME } from '../lib/config'

function greeting(now: Date): string {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Home({
  onRecord,
  onOcean,
  onSettings,
}: {
  onRecord: () => void
  onOcean: () => void
  onSettings: () => void
}) {
  const { state } = useApp()
  const now = new Date()
  const entries = state.entries
  const newest = entries[entries.length - 1]
  const newestCreature = newest
    ? state.creatures.find((c) => c.id === newest.creatureId)
    : undefined

  return (
    <Screen className="px-5 pb-10">
      {/* header */}
      <header className="flex items-center justify-between pt-6">
        <div>
          <h1 className="font-hand text-3xl leading-none text-clay">{APP_NAME}</h1>
          <p className="mt-1 text-sm font-medium text-ink-soft">{longDate(now)}</p>
        </div>
        <div className="flex gap-2">
          <IconButton onClick={onOcean} aria-label="Open your ocean" title="Your ocean">
            🌊
          </IconButton>
          <IconButton onClick={onSettings} aria-label="Settings" title="Settings">
            ⚙️
          </IconButton>
        </div>
      </header>

      <div className="mt-5">
        <StreakStrip entries={entries} now={now} />
      </div>

      {/* current creature / hero */}
      <section className="mt-6 flex flex-col items-center">
        {newestCreature ? (
          <>
            <p className="text-sm font-medium text-ink-soft">{greeting(now)}. Your latest is a…</p>
            <div className="animate-bob mt-1">
              <CreatureView creature={newestCreature} size={172} idle />
            </div>
            <p className="font-hand text-2xl text-ink">{stageLabel(newestCreature.stage, newestCreature.species)}</p>
          </>
        ) : (
          <>
            <div className="mt-2 opacity-70 grayscale">
              <Amoeba scores={emptyScores()} size={150} idle />
            </div>
            <p className="mt-1 max-w-[18rem] text-center text-sm text-ink-soft">
              Your ocean is empty and still. Write your first entry to bring something to life.
            </p>
          </>
        )}
      </section>

      {/* start entry */}
      <button
        onClick={onRecord}
        className="group mt-6 flex w-full items-center gap-4 rounded-[1.75rem] bg-gradient-to-b from-clay to-[#C97A57] p-5 text-left text-white shadow-card transition active:scale-[0.99]"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/25 text-3xl leading-none transition group-hover:rotate-90">
          +
        </span>
        <span>
          <span className="block text-lg font-bold">Write today’s entry</span>
          <span className="block text-sm text-white/80">A few honest lines. Fill the cup.</span>
        </span>
      </button>

      {/* ocean entry point — a live little window */}
      <button onClick={onOcean} className="mt-5 block w-full text-left">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-sm font-bold text-ink">Your ocean</span>
          <span className="text-xs font-semibold text-ink-soft">
            {state.ocean.depth.toFixed(1)} cups deep · {state.creatures.length} creatures →
          </span>
        </div>
        <Ocean creatures={state.creatures} depth={state.ocean.depth} className="h-44 w-full shadow-soft" />
      </button>

      {/* recent entry preview */}
      {newest && (
        <Card className="mt-5">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-ink-faint">
              Last entry
            </span>
            <span className="text-xs font-semibold text-ink-soft">
              {relativeDay(new Date(newest.createdAt), now)}
            </span>
          </div>
          <p className="line-clamp-3 text-sm leading-relaxed text-ink/90">{newest.text}</p>
        </Card>
      )}
    </Screen>
  )
}
