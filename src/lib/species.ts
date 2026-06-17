import type { EmotionKey, Scores } from '../types'
import { dominantEmotion } from './emotions'

// ---------------------------------------------------------------------------
// Evolution target. A creature's species is decided by the dominant emotion it
// was BORN from. This 1:1 mapping keeps every one of the eight required species
// reachable (octopus, shark, whale, fish, anglerfish, clownfish, squid,
// jellyfish). Refine the pairings for charm freely — only this table changes.
// ---------------------------------------------------------------------------

export type SpeciesKey =
  | 'shark'
  | 'whale'
  | 'clownfish'
  | 'anglerfish'
  | 'jellyfish'
  | 'octopus'
  | 'fish'
  | 'squid'

export const SPECIES_BY_EMOTION: Record<EmotionKey, SpeciesKey> = {
  anger: 'shark',
  calm: 'whale',
  joy: 'clownfish',
  anxiety: 'anglerfish',
  sadness: 'jellyfish',
  guilt: 'octopus',
  gratitude: 'fish', // a bright, friendly reef fish
  stress: 'squid',
}

export interface SpeciesDef {
  key: SpeciesKey
  name: string
  // accent colour used to tint the mid-evolution "morphling" so you can see
  // what it's becoming before the final form arrives
  color: string
  // rough vertical band it likes to swim in (0 = surface, 1 = floor)
  band: [number, number]
}

export const SPECIES: Record<SpeciesKey, SpeciesDef> = {
  shark: { key: 'shark', name: 'Shark', color: '#8595A6', band: [0.35, 0.7] },
  whale: { key: 'whale', name: 'Whale', color: '#5E83A6', band: [0.4, 0.78] },
  clownfish: { key: 'clownfish', name: 'Clownfish', color: '#F08A3C', band: [0.3, 0.75] },
  anglerfish: { key: 'anglerfish', name: 'Anglerfish', color: '#3C4E60', band: [0.55, 0.85] },
  jellyfish: { key: 'jellyfish', name: 'Jellyfish', color: '#C79BE0', band: [0.15, 0.55] },
  octopus: { key: 'octopus', name: 'Octopus', color: '#B5739E', band: [0.62, 0.9] },
  fish: { key: 'fish', name: 'Reef fish', color: '#F2B23C', band: [0.3, 0.78] },
  squid: { key: 'squid', name: 'Squid', color: '#D27D98', band: [0.25, 0.7] },
}

export function speciesFor(birthScores: Scores): SpeciesKey {
  return SPECIES_BY_EMOTION[dominantEmotion(birthScores)]
}

export const STAGE_NAME = ['Amoeba', 'Morphling', ''] as const

/** Human label for a creature's current form. */
export function stageLabel(stage: 0 | 1 | 2, species: string | null): string {
  if (stage === 2 && species) return SPECIES[species as SpeciesKey]?.name ?? 'Creature'
  if (stage === 1 && species)
    return `Becoming a ${(SPECIES[species as SpeciesKey]?.name ?? 'creature').toLowerCase()}`
  return STAGE_NAME[stage] || 'Creature'
}
