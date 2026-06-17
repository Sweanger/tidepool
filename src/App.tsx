import { useState } from 'react'
import { useApp } from './state/AppState'
import type { EntryDraft } from './lib/draft'
import { buildEntryDraft } from './lib/draft'
import Home from './screens/Home'
import Record from './screens/Record'
import Reveal from './screens/Reveal'
import Reflection from './screens/Reflection'
import OceanView from './screens/OceanView'
import WelcomeBack from './screens/WelcomeBack'
import Settings from './screens/Settings'

export type ScreenName =
  | 'home'
  | 'record'
  | 'reveal'
  | 'reflection'
  | 'ocean'
  | 'welcome'
  | 'settings'

export default function App() {
  const app = useApp()
  // On a return visit there's history to reflect back, so open on the
  // welcome-back card; a cold start (or "start empty") opens straight on Home.
  const [screen, setScreen] = useState<ScreenName>(() =>
    app.state.entries.length > 0 ? 'welcome' : 'home',
  )
  const [draft, setDraft] = useState<EntryDraft | null>(null)

  const go = (s: ScreenName) => setScreen(s)

  // Record → score locally → hold the uncommitted draft for the reveal/pour.
  function handleRecordDone(text: string) {
    setDraft(buildEntryDraft(text, app.state))
    go('reveal')
  }

  // The pour commits the entry + creature and deepens the ocean.
  function handlePoured() {
    if (draft) app.addEntry(draft.entry, draft.creature)
    go('reflection')
  }

  function finishReflection(next: ScreenName) {
    setDraft(null)
    go(next)
  }

  return (
    <>
      {screen === 'welcome' && <WelcomeBack onBegin={() => go('home')} onOcean={() => go('ocean')} />}

      {screen === 'home' && (
        <Home
          onRecord={() => go('record')}
          onOcean={() => go('ocean')}
          onSettings={() => go('settings')}
        />
      )}

      {screen === 'record' && (
        <Record onDone={handleRecordDone} onCancel={() => go('home')} />
      )}

      {screen === 'reveal' && draft && (
        <Reveal draft={draft} depth={app.state.ocean.depth} onPoured={handlePoured} />
      )}

      {screen === 'reflection' && draft && (
        <Reflection
          draft={draft}
          onHome={() => finishReflection('home')}
          onOcean={() => finishReflection('ocean')}
        />
      )}

      {screen === 'ocean' && (
        <OceanView onHome={() => go('home')} onRecord={() => go('record')} />
      )}

      {screen === 'settings' && <Settings onBack={() => go('home')} />}
    </>
  )
}
