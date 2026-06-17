import { useState } from 'react'
import { useApp } from '../state/AppState'
import { Screen, Button, IconButton, Card } from '../components/ui'
import { APP_NAME } from '../lib/config'

export default function Settings({ onBack }: { onBack: () => void }) {
  const { state, reset, setApiKey } = useApp()
  const [key, setKey] = useState(state.settings.apiKey ?? '')

  return (
    <Screen className="px-5 pb-10">
      <header className="flex items-center gap-3 py-4">
        <IconButton onClick={onBack} aria-label="Back">←</IconButton>
        <h2 className="font-hand text-2xl text-clay">Settings</h2>
      </header>

      {/* POC: the reset / start-empty toggle */}
      <Card className="mb-4">
        <h3 className="text-sm font-bold text-ink">Demo data</h3>
        <p className="mt-1 text-sm text-ink-soft">
          The ocean opens pre-seeded with a few entries at mixed evolution stages. Reset it, or
          start from an empty ocean to see the cold-start experience.
        </p>
        <div className="mt-3 flex gap-2">
          <Button variant="soft" onClick={() => reset('seeded')} className="flex-1">
            Reset demo
          </Button>
          <Button variant="soft" onClick={() => reset('empty')} className="flex-1">
            Start empty
          </Button>
        </div>
        <p className="mt-2 text-xs text-ink-faint">
          {state.entries.length} entries · {state.creatures.length} creatures · {state.ocean.depth.toFixed(1)} cups deep
        </p>
      </Card>

      {/* Seam: where the real scoring key will live */}
      <Card className="mb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink">Anthropic API key</h3>
          <span className="rounded-full bg-ocean/10 px-2 py-0.5 text-[11px] font-bold text-ocean">
            offline mode
          </span>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          Not used in this proof of concept — scoring and reflections run locally. This is the seam
          where your own key will live to switch scoring on later.
        </p>
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onBlur={() => setApiKey(key.trim())}
          placeholder="sk-ant-…"
          className="mt-3 w-full rounded-xl bg-white/80 px-3 py-2 text-sm text-ink shadow-inner outline-none ring-clay/0 focus:ring-2 focus:ring-clay/30"
        />
      </Card>

      <Card>
        <h3 className="text-sm font-bold text-ink">Privacy</h3>
        <p className="mt-1 text-sm text-ink-soft">
          In this POC nothing leaves your browser — there’s no server and no persistence (a refresh
          starts the demo over). In the full build, your journal stays on your device and only the
          entry text is sent for scoring.
        </p>
      </Card>

      <p className="mt-6 text-center text-xs text-ink-faint">
        {APP_NAME} · proof of concept · made to feel the loop
      </p>
    </Screen>
  )
}
