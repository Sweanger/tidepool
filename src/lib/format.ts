import type { Entry } from '../types'
import { STREAK_MODE } from './config'

// ---------------------------------------------------------------------------
// Local-time date helpers + streak math. All in local time so "today" matches
// what the user sees on their own clock.
// ---------------------------------------------------------------------------

export function dayKey(d: Date): string {
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function startOfDay(d: Date): Date {
  const c = new Date(d)
  c.setHours(0, 0, 0, 0)
  return c
}

/** Monday-based start of week. */
export function startOfWeek(d: Date): Date {
  const c = startOfDay(d)
  const day = (c.getDay() + 6) % 7 // Mon=0 … Sun=6
  c.setDate(c.getDate() - day)
  return c
}

export function weekKey(d: Date): string {
  return dayKey(startOfWeek(d))
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d)
  c.setDate(c.getDate() + n)
  return c
}

export function daysBetween(a: Date, b: Date): number {
  const ms = startOfDay(b).getTime() - startOfDay(a).getTime()
  return Math.round(ms / 86400000)
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export function longDate(d: Date): string {
  return `${WEEKDAY[d.getDay()]}, ${MONTH[d.getMonth()]} ${d.getDate()}`
}

export function shortWeekday(d: Date): string {
  return WEEKDAY[d.getDay()][0]
}

/** "today", "yesterday", "3 days ago", "2 weeks ago". */
export function relativeDay(from: Date, to: Date): string {
  const n = daysBetween(from, to)
  if (n <= 0) return 'today'
  if (n === 1) return 'yesterday'
  if (n < 7) return `${n} days ago`
  const w = Math.round(n / 7)
  return w === 1 ? 'a week ago' : `${w} weeks ago`
}

/** The last 7 calendar days, oldest → newest (today last). */
export function last7Days(now: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(now, i - 6))
}

/** Set of day-keys that have at least one entry. */
export function journaledDayKeys(entries: Entry[]): Set<string> {
  return new Set(entries.map((e) => dayKey(new Date(e.createdAt))))
}

/**
 * Current streak. Weekly: consecutive weeks (incl. this one, or the most recent
 * if this week is empty but last week was active) containing an entry. Daily:
 * consecutive days up to today/yesterday.
 */
export function computeStreak(entries: Entry[], now: Date): number {
  if (entries.length === 0) return 0

  if (STREAK_MODE === 'daily') {
    const days = journaledDayKeys(entries)
    let streak = 0
    let cursor = startOfDay(now)
    // allow the streak to "hold" if today isn't done yet but yesterday was
    if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1)
    while (days.has(dayKey(cursor))) {
      streak += 1
      cursor = addDays(cursor, -1)
    }
    return streak
  }

  // weekly
  const weeks = new Set(entries.map((e) => weekKey(new Date(e.createdAt))))
  let streak = 0
  let cursor = startOfWeek(now)
  if (!weeks.has(weekKey(cursor))) cursor = addDays(cursor, -7)
  while (weeks.has(weekKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -7)
  }
  return streak
}

export const streakUnit = STREAK_MODE === 'daily' ? 'day' : 'week'
