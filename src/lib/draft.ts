import type { AppState, Creature, Entry } from '../types'
import { uid, seedFrom } from './id'
import { scoreEntry, getReflections } from './scoring'
import { WORDS_TO_FILL_CUP } from './config'

/** How full the cup is for a given amount of writing (more said = fuller). */
export function cupFillForWords(words: number): number {
  if (words <= 0) return 0
  return Math.max(0.06, Math.min(1, words / WORDS_TO_FILL_CUP))
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export interface EntryDraft {
  entry: Entry
  creature: Creature
}

/**
 * Build the (still-uncommitted) entry + its newborn amoeba from text. This is
 * where the POC fakes the intelligence — it calls the scoreEntry/getReflections
 * seam. The draft is held in screen state and only committed to the store when
 * the user pours the cup into the ocean.
 */
export function buildEntryDraft(text: string, state: AppState): EntryDraft {
  const wordCount = countWords(text)
  const scores = scoreEntry(text, state.entries)
  const reflections = getReflections(text, {
    scores,
    history: state.entries,
    lastReflections: state.lastReflections,
  })

  const entryId = uid('entry')
  const creatureId = uid('crt')

  const entry: Entry = {
    id: entryId,
    createdAt: new Date().toISOString(),
    text,
    wordCount,
    cupFill: cupFillForWords(wordCount),
    scores,
    reflections,
    creatureId,
  }

  const creature: Creature = {
    id: creatureId,
    fromEntryId: entryId,
    birthScores: scores,
    stage: 0,
    species: null,
    feedCount: 0,
    seed: seedFrom(creatureId),
  }

  return { entry, creature }
}
