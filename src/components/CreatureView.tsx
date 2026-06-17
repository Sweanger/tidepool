import type { Creature } from '../types'
import Amoeba from './Amoeba'
import SpeciesCreature from './SpeciesCreature'
import { SPECIES, speciesFor, type SpeciesKey } from '../lib/species'

// ---------------------------------------------------------------------------
// Renders a creature at whatever evolution stage it's in:
//   stage 0 → amoeba (born from the entry's scores)
//   stage 1 → "morphling": the amoeba with arms pulling in + a species tint
//   stage 2 → the full sea creature
// ---------------------------------------------------------------------------

interface Props {
  creature: Creature
  size?: number
  idle?: boolean
  assemble?: boolean
  onAssembled?: () => void
  className?: string
}

export default function CreatureView({
  creature,
  size = 160,
  idle = true,
  assemble = false,
  onAssembled,
  className = '',
}: Props) {
  if (creature.stage === 2) {
    const key = (creature.species ?? speciesFor(creature.birthScores)) as SpeciesKey
    return <SpeciesCreature species={key} size={size} className={className} />
  }

  if (creature.stage === 1) {
    const key = (creature.species ?? speciesFor(creature.birthScores)) as SpeciesKey
    return (
      <Amoeba
        scores={creature.birthScores}
        size={size}
        idle={idle}
        armScale={0.5}
        tint={SPECIES[key]?.color}
        tail
        className={className}
      />
    )
  }

  return (
    <Amoeba
      scores={creature.birthScores}
      size={size}
      idle={idle}
      assemble={assemble}
      onAssembled={onAssembled}
      className={className}
    />
  )
}
