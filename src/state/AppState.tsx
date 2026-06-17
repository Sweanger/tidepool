import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import type { AppState, Creature, Entry, Stage } from '../types'
import { buildSeededState, buildEmptyState } from './seed'
import { speciesFor } from '../lib/species'
import { computeStreak, dayKey } from '../lib/format'
import {
  FEED_UNLOCK_EVERY,
  FEED_UNLOCK_FIRST_AFTER,
} from '../lib/config'

// ---------------------------------------------------------------------------
// In-memory store. Pure reducer over the AppState shape; a localStorage layer
// drops in later by (de)serialising this same object under schemaVersion.
// ---------------------------------------------------------------------------

type Action =
  | { type: 'ADD_ENTRY'; entry: Entry; creature: Creature }
  | { type: 'FEED'; creatureId?: string }
  | { type: 'RESET'; mode: 'seeded' | 'empty' }
  | { type: 'SET_API_KEY'; apiKey: string }

function feedTarget(creatures: Creature[], creatureId?: string): Creature | undefined {
  if (creatureId) return creatures.find((c) => c.id === creatureId)
  // default: advance the least-evolved creature (lowest stage, then fewest feeds)
  return [...creatures]
    .filter((c) => c.stage < 2)
    .sort((a, b) => a.stage - b.stage || a.feedCount - b.feedCount)[0]
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_ENTRY': {
      const entries = [...state.entries, action.entry]
      const creatures = [...state.creatures, action.creature]

      // FULL-BUILD feed-credit rule (kept for fidelity; the POC button ignores
      // gating via ALWAYS_ALLOW_FEED): 1 credit after the 1st entry, then 1
      // more after every 4th.
      const n = entries.length
      let credited = state.ocean.feedCredits
      let lastUnlock = state.ocean.lastFeedUnlockEntry
      if (n === FEED_UNLOCK_FIRST_AFTER) {
        credited += 1
        lastUnlock = n
      }
      if (n > 0 && n % FEED_UNLOCK_EVERY === 0) {
        credited += 1
        lastUnlock = n
      }

      const now = new Date()
      return {
        ...state,
        entries,
        creatures,
        ocean: {
          // each pour deepens the ocean by that entry's cup-fill
          depth: state.ocean.depth + action.entry.cupFill,
          feedCredits: credited,
          lastFeedUnlockEntry: lastUnlock,
        },
        streak: {
          count: computeStreak(entries, now),
          lastEntryDate: dayKey(now),
        },
        lastReflections: action.entry.reflections,
      }
    }

    case 'FEED': {
      const target = feedTarget(state.creatures, action.creatureId)
      if (!target) return state
      const creatures = state.creatures.map((c) => {
        if (c.id !== target.id) return c
        const nextStage = Math.min(2, c.stage + 1) as Stage
        return {
          ...c,
          stage: nextStage,
          feedCount: c.feedCount + 1,
          species: c.species ?? (nextStage >= 1 ? speciesFor(c.birthScores) : null),
        }
      })
      return {
        ...state,
        creatures,
        ocean: {
          ...state.ocean,
          feedCredits: Math.max(0, state.ocean.feedCredits - 1),
        },
      }
    }

    case 'RESET':
      return action.mode === 'seeded' ? buildSeededState() : buildEmptyState()

    case 'SET_API_KEY':
      return { ...state, settings: { ...state.settings, apiKey: action.apiKey } }

    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  addEntry: (entry: Entry, creature: Creature) => void
  feed: (creatureId?: string) => void
  reset: (mode: 'seeded' | 'empty') => void
  setApiKey: (apiKey: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  // seed on first load so the populated, swimming ocean shows immediately
  const [state, dispatch] = useReducer(reducer, undefined, () => buildSeededState())

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      addEntry: (entry, creature) => dispatch({ type: 'ADD_ENTRY', entry, creature }),
      feed: (creatureId) => dispatch({ type: 'FEED', creatureId }),
      reset: (mode) => dispatch({ type: 'RESET', mode }),
      setApiKey: (apiKey) => dispatch({ type: 'SET_API_KEY', apiKey }),
    }),
    [state],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppStateProvider')
  return ctx
}
