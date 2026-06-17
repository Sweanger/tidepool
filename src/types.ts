// ---------------------------------------------------------------------------
// Core data model. In-memory for the POC; the same shapes are ready to be
// JSON-serialised into localStorage (and versioned via schemaVersion) later.
// ---------------------------------------------------------------------------

export type EmotionKey =
  | 'calm'
  | 'gratitude'
  | 'stress'
  | 'joy'
  | 'anxiety'
  | 'anger'
  | 'sadness'
  | 'guilt'

export type Scores = Record<EmotionKey, number>

export interface Entry {
  id: string
  createdAt: string // ISO
  text: string
  wordCount: number
  cupFill: number // 0–1, drives the ocean depth increment
  scores: Scores
  reflections: string[] // 2–3
  creatureId: string
}

export type Stage = 0 | 1 | 2 // 0 amoeba → 1 morphling → 2 final species

export interface Creature {
  id: string
  fromEntryId: string
  birthScores: Scores
  stage: Stage
  species: string | null // assigned as it evolves
  feedCount: number
  // POC presentation only: a stable per-creature seed so each one drifts,
  // bobs, and wobbles a little differently in the ocean.
  seed: number
}

export interface AppState {
  schemaVersion: number
  entries: Entry[]
  creatures: Creature[]
  ocean: {
    depth: number // sum of all poured cupFill values ("cups deep")
    feedCredits: number
    lastFeedUnlockEntry: number
  }
  streak: { count: number; lastEntryDate: string }
  lastReflections: string[] // surfaced on the welcome-back card
  settings: { apiKey?: string }
}
