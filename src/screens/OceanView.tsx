import { useState } from 'react'
import { useApp } from '../state/AppState'
import { Button, IconButton } from '../components/ui'
import Ocean from '../components/Ocean'
import { speciesFor, stageLabel, SPECIES, type SpeciesKey } from '../lib/species'
import type { Creature, Stage } from '../types'

function leastEvolved(creatures: Creature[]): Creature | undefined {
  return [...creatures]
    .filter((c) => c.stage < 2)
    .sort((a, b) => a.stage - b.stage || a.feedCount - b.feedCount)[0]
}

export default function OceanView({
  onHome,
  onRecord,
}: {
  onHome: () => void
  onRecord: () => void
}) {
  const { state, feed } = useApp()
  const [feedSignal, setFeedSignal] = useState(0)
  const [toast, setToast] = useState<string | null>(null)

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200)
  }

  function handleFeed(id?: string) {
    const target = id ? state.creatures.find((c) => c.id === id) : leastEvolved(state.creatures)
    setFeedSignal((n) => n + 1)

    if (!target || target.stage >= 2) {
      showToast('Everyone here is fully grown 🐳')
      // still sprinkle food for the moment, but nothing to evolve
      if (!target) return
      return
    }

    const sp = (target.species ?? speciesFor(target.birthScores)) as SpeciesKey
    const nextStage = Math.min(2, target.stage + 1) as Stage
    feed(target.id)
    showToast(
      nextStage === 2
        ? `It became a ${SPECIES[sp].name.toLowerCase()}! ${stageEmoji(sp)}`
        : `Becoming a ${SPECIES[sp].name.toLowerCase()}…`,
    )
  }

  const evolvable = state.creatures.filter((c) => c.stage < 2).length

  return (
    <div
      className="animate-fade-in relative flex w-full max-w-[460px] flex-col px-4"
      style={{ height: '100dvh' }}
    >
      <header className="flex items-center justify-between py-4">
        <IconButton onClick={onHome} aria-label="Back">←</IconButton>
        <div className="text-center">
          <h2 className="font-hand text-2xl leading-none text-clay">Your ocean</h2>
          <p className="text-xs font-semibold text-ink-soft">
            {state.ocean.depth.toFixed(1)} cups deep · {state.creatures.length} creatures
          </p>
        </div>
        <IconButton onClick={onRecord} aria-label="New entry">+</IconButton>
      </header>

      <Ocean
        creatures={state.creatures}
        depth={state.ocean.depth}
        onFeedCreature={handleFeed}
        feedSignal={feedSignal}
        className="min-h-0 flex-1 shadow-lift"
      />

      {/* toast */}
      <div className="pointer-events-none relative">
        {toast && (
          <div className="animate-pop-in absolute inset-x-0 -top-3 mx-auto w-fit rounded-full bg-ink/85 px-4 py-1.5 text-sm font-semibold text-white shadow-card">
            {toast}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-1.5 py-5">
        <Button onClick={() => handleFeed()} className="w-full">
          🍃 Feed the fish
        </Button>
        <p className="text-xs text-ink-faint">
          {evolvable > 0
            ? 'Tap a single creature to feed it, or feed the whole tank to grow it along.'
            : 'Every creature here has reached its final form.'}
        </p>
      </div>
    </div>
  )
}

function stageEmoji(sp: SpeciesKey): string {
  const map: Record<SpeciesKey, string> = {
    shark: '🦈',
    whale: '🐳',
    clownfish: '🐠',
    anglerfish: '🎣',
    jellyfish: '🪼',
    octopus: '🐙',
    fish: '🐟',
    squid: '🦑',
  }
  return map[sp] ?? '🌊'
}
