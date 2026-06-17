// Tiny unique-id helper. Monotonic counter + a little randomness so ids are
// stable within a session and never collide. (No crypto dependency needed.)
let counter = 0

export function uid(prefix = 'id'): string {
  counter += 1
  return `${prefix}_${counter.toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

/** Deterministic-ish numeric seed for per-creature presentation variety. */
export function seedFrom(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  // 0..1
  return ((h >>> 0) % 100000) / 100000
}
