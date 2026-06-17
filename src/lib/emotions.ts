import type { EmotionKey, Scores } from '../types'

// ---------------------------------------------------------------------------
// The eight emotions, in their FIXED angular order around the amoeba.
// Clockwise from the top: Joy, Gratitude, Calm, Sadness, Guilt, Anger,
// Anxiety, Stress. The angle never changes, so every creature is visually
// comparable — a tall "Joy" arm always points straight up.
//
// `warm` splits the wheel into a warm half (joy/gratitude/anger/anxiety) and a
// cool half (calm/sadness/guilt/stress) which is what tints the body colour.
// ---------------------------------------------------------------------------

export interface EmotionDef {
  key: EmotionKey
  label: string
  angle: number // degrees, clockwise from straight up
  color: string
  warm: boolean
}

export const EMOTIONS: EmotionDef[] = [
  { key: 'joy', label: 'Joy', angle: 0, color: '#F4C04F', warm: true },
  { key: 'gratitude', label: 'Gratitude', angle: 45, color: '#F0A09A', warm: true },
  { key: 'calm', label: 'Calm', angle: 90, color: '#6FC6D4', warm: false },
  { key: 'sadness', label: 'Sadness', angle: 135, color: '#7E9BD6', warm: false },
  { key: 'guilt', label: 'Guilt', angle: 180, color: '#B79BD6', warm: false },
  { key: 'anger', label: 'Anger', angle: 225, color: '#E8765C', warm: true },
  { key: 'anxiety', label: 'Anxiety', angle: 270, color: '#F0B574', warm: true },
  { key: 'stress', label: 'Stress', angle: 315, color: '#9C8FC4', warm: false },
]

/** Map of key → definition, for quick lookups. */
export const EMOTION_BY_KEY: Record<EmotionKey, EmotionDef> = EMOTIONS.reduce(
  (acc, e) => {
    acc[e.key] = e
    return acc
  },
  {} as Record<EmotionKey, EmotionDef>,
)

/** Canonical key order (matches the data model). */
export const EMOTION_KEYS: EmotionKey[] = EMOTIONS.map((e) => e.key)

export function emptyScores(): Scores {
  return {
    calm: 0,
    gratitude: 0,
    stress: 0,
    joy: 0,
    anxiety: 0,
    anger: 0,
    sadness: 0,
    guilt: 0,
  }
}

/** Unit vector for an emotion's slot. Up is (0,-1); clockwise from there. */
export function emotionVector(angleDeg: number): { x: number; y: number } {
  const r = (angleDeg * Math.PI) / 180
  return { x: Math.sin(r), y: -Math.cos(r) }
}

/** The single highest-scoring emotion (ties broken by canonical order). */
export function dominantEmotion(scores: Scores): EmotionKey {
  let best: EmotionKey = 'calm'
  let bestVal = -Infinity
  for (const k of EMOTION_KEYS) {
    if (scores[k] > bestVal) {
      bestVal = scores[k]
      best = k
    }
  }
  return best
}

/** Top-N emotions, highest first. */
export function topEmotions(scores: Scores, n = 3): EmotionKey[] {
  return [...EMOTION_KEYS].sort((a, b) => scores[b] - scores[a]).slice(0, n)
}

/** 0 (fully cool) → 1 (fully warm), weighted by score. Drives body tint. */
export function warmth(scores: Scores): number {
  let warmSum = 0
  let total = 0
  for (const e of EMOTIONS) {
    total += scores[e.key]
    if (e.warm) warmSum += scores[e.key]
  }
  if (total <= 0) return 0.5
  return warmSum / total
}

/** Overall intensity 0–1 (how "loud" the entry's feeling is). */
export function intensity(scores: Scores): number {
  const max = Math.max(...EMOTION_KEYS.map((k) => scores[k]))
  return max / 100
}
