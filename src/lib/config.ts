// ---------------------------------------------------------------------------
// Tunable knobs, all in one place. Many of these are deliberately surfaced as
// single constants so behaviour the spec calls "open questions" can be flipped
// without hunting through components.
// ---------------------------------------------------------------------------

export const APP_NAME = 'Tidepool'
export const SCHEMA_VERSION = 1

/**
 * Streak rule. The reference screenshot says "day streak"; the written spec
 * asks for a weekly goal. We default to weekly (with the day-strip visual) and
 * leave the switch here as a single constant.
 */
export const STREAK_MODE: 'daily' | 'weekly' = 'weekly'

/** Words needed to fill the cup to the brim. Fewer words = a shallower cup. */
export const WORDS_TO_FILL_CUP = 85

/** Minimum words before "Done" unlocks — a gentle nudge toward depth. */
export const MIN_WORDS_TO_FINISH = 4

/** How many "cups" of depth visually fill the whole ocean tank. */
export const DEPTH_PER_TANK = 7

/** Performance guard: cap how many creatures actively swim at once. */
export const MAX_SWIMMERS = 16

// --- Feeding ---------------------------------------------------------------
// FULL BUILD rule: 1 credit after the 1st entry, then 1 more every 4 entries.
export const FEED_UNLOCK_FIRST_AFTER = 1
export const FEED_UNLOCK_EVERY = 4
// POC: keep "Feed the fish" always tappable so evolution is instant to demo.
export const ALWAYS_ALLOW_FEED = true
