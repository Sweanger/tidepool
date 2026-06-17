import type { AppState, Creature, Entry, Scores, Stage } from '../types'
import { uid, seedFrom } from '../lib/id'
import { speciesFor } from '../lib/species'
import { SCHEMA_VERSION } from '../lib/config'
import { computeStreak, dayKey } from '../lib/format'

// ---------------------------------------------------------------------------
// Pre-seeded demo ocean. Mixed evolution stages so the populated, swimming,
// evolved end-state is visible the moment the app opens. Settings → "Start
// empty" swaps this for buildEmptyState() to show the cold-start experience.
// ---------------------------------------------------------------------------

interface SeedSpec {
  daysAgo: number
  text: string
  cupFill: number
  scores: Scores
  stage: Stage
  reflections: string[]
}

const SEED_SPECS: SeedSpec[] = [
  {
    daysAgo: 12,
    cupFill: 0.72,
    stage: 2,
    text: 'Slow morning with coffee on the step. Grateful for the small quiet before everyone woke up — the light through the kitchen, the dog leaning on my leg.',
    scores: { calm: 54, gratitude: 78, stress: 18, joy: 60, anxiety: 14, anger: 8, sadness: 20, guilt: 16 },
    reflections: [
      'What small thing are you taking for granted right now that you’d miss if it were gone?',
      'How could you let the person tied to this gratitude actually know?',
    ],
  },
  {
    daysAgo: 10,
    cupFill: 0.66,
    stage: 2,
    text: 'Snapped at a friend over something tiny and I keep replaying it. I know I was tired but that isn’t really an excuse. Want to make it right.',
    scores: { calm: 22, gratitude: 30, stress: 46, joy: 18, anxiety: 44, anger: 24, sadness: 50, guilt: 74 },
    reflections: [
      'Is this guilt pointing to a repair you could actually make this week?',
      'If you forgave yourself one degree, what would you do differently tomorrow?',
    ],
  },
  {
    daysAgo: 8,
    cupFill: 0.88,
    stage: 2,
    text: 'Long walk by the water with no phone. Felt my shoulders drop for the first time in a while. Nothing to solve, nowhere to be. I want to remember this feeling.',
    scores: { calm: 82, gratitude: 52, stress: 12, joy: 48, anxiety: 14, anger: 6, sadness: 18, guilt: 10 },
    reflections: [
      'Where else in your week could you protect a pocket of stillness like this one?',
      'When the quiet fades, what is the first thing that usually pulls you out of it?',
    ],
  },
  {
    daysAgo: 6,
    cupFill: 0.6,
    stage: 2,
    text: 'We laughed so hard at dinner I forgot to check my phone for two whole hours. Good people. A genuinely happy night.',
    scores: { calm: 50, gratitude: 58, stress: 16, joy: 86, anxiety: 12, anger: 6, sadness: 10, guilt: 8 },
    reflections: [
      'Who would you want to share this kind of moment with next time?',
      'What does this joy tell you about what you actually want more of?',
    ],
  },
  {
    daysAgo: 4,
    cupFill: 0.52,
    stage: 1,
    text: 'Can’t stop turning over the review on Thursday. Keep imagining it going badly. Probably fine but my brain won’t let it go.',
    scores: { calm: 20, gratitude: 24, stress: 62, joy: 18, anxiety: 80, anger: 20, sadness: 34, guilt: 30 },
    reflections: [
      'Which of this week’s unknowns could you make a little more known tonight?',
      'When this feeling rises, what is one thing that reliably steadies you?',
    ],
  },
  {
    daysAgo: 2,
    cupFill: 0.64,
    stage: 1,
    text: 'Furious about the parking thing — it’s so unfair and no one will own it. I know it’s small but it’s been sitting in my chest all day.',
    scores: { calm: 16, gratitude: 14, stress: 58, joy: 12, anxiety: 40, anger: 82, sadness: 30, guilt: 28 },
    reflections: [
      'What boundary is this anger trying to protect?',
      'What is one thing you could say plainly this week instead of holding it in?',
    ],
  },
  {
    daysAgo: 1,
    cupFill: 0.4,
    stage: 0,
    text: 'Missing home tonight. The apartment feels big and quiet. Not bad exactly, just a little heavy.',
    scores: { calm: 30, gratitude: 26, stress: 36, joy: 16, anxiety: 42, anger: 18, sadness: 76, guilt: 38 },
    reflections: [
      'What does this sadness want you to slow down and honour?',
      'Who could you let sit with you in this, even for a few minutes?',
    ],
  },
]

function isoDaysAgo(now: Date, days: number): string {
  const d = new Date(now)
  d.setDate(d.getDate() - days)
  d.setHours(21, 12, 0, 0)
  return d.toISOString()
}

export function buildSeededState(now: Date = new Date()): AppState {
  const entries: Entry[] = []
  const creatures: Creature[] = []

  for (const spec of SEED_SPECS) {
    const entryId = uid('entry')
    const creatureId = uid('crt')
    const createdAt = isoDaysAgo(now, spec.daysAgo)
    const wordCount = spec.text.trim().split(/\s+/).filter(Boolean).length

    entries.push({
      id: entryId,
      createdAt,
      text: spec.text,
      wordCount,
      cupFill: spec.cupFill,
      scores: spec.scores,
      reflections: spec.reflections,
      creatureId,
    })

    creatures.push({
      id: creatureId,
      fromEntryId: entryId,
      birthScores: spec.scores,
      stage: spec.stage,
      // species is known once it has started evolving (stage ≥ 1)
      species: spec.stage >= 1 ? speciesFor(spec.scores) : null,
      feedCount: spec.stage, // roughly: one feed per stage advanced
      seed: seedFrom(creatureId),
    })
  }

  const depth = entries.reduce((s, e) => s + e.cupFill, 0)
  const last = entries[entries.length - 1]

  return {
    schemaVersion: SCHEMA_VERSION,
    entries,
    creatures,
    ocean: { depth, feedCredits: 2, lastFeedUnlockEntry: entries.length },
    streak: {
      count: computeStreak(entries, now),
      lastEntryDate: dayKey(new Date(last.createdAt)),
    },
    lastReflections: last.reflections,
    settings: {},
  }
}

export function buildEmptyState(): AppState {
  return {
    schemaVersion: SCHEMA_VERSION,
    entries: [],
    creatures: [],
    ocean: { depth: 0, feedCredits: 0, lastFeedUnlockEntry: 0 },
    streak: { count: 0, lastEntryDate: '' },
    lastReflections: [],
    settings: {},
  }
}
