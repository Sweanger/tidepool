import type { Entry, Scores, EmotionKey } from '../types'
import { EMOTION_KEYS, emptyScores, dominantEmotion, EMOTION_BY_KEY } from './emotions'
import { THEMED_REFLECTIONS, GENERAL_REFLECTIONS } from './reflections'

/* ╔═══════════════════════════════════════════════════════════════════════════╗
   ║                              ★  THE SEAM  ★                                ║
   ║                                                                           ║
   ║  scoreEntry() and getReflections() are the ONLY two functions the rest of ║
   ║  the app calls to "understand" an entry. In the POC their bodies fake the ║
   ║  intelligence locally (lexicon + randomness + a hand-written prompt pool).║
   ║                                                                           ║
   ║  To ship the real product, replace these two bodies with ONE Anthropic    ║
   ║  Messages API call that returns the strict JSON below. Nothing else in    ║
   ║  the app needs to change. A complete drop-in sketch lives at the bottom   ║
   ║  of this file (scoreAndReflectReal).                                       ║
   ╚═══════════════════════════════════════════════════════════════════════════╝ */

// ===========================================================================
// scoreEntry — POC: local, lightly text-influenced scoring.
// ===========================================================================

// Small keyword lexicon. A hit nudges that emotion up. Deliberately tiny — it
// just has to make creatures feel responsive to what was written, not be right.
const LEXICON: Record<EmotionKey, string[]> = {
  calm: ['calm', 'peace', 'peaceful', 'quiet', 'still', 'rest', 'rested', 'breathe', 'slow', 'ease', 'settled', 'gentle', 'relax', 'serene', 'content'],
  gratitude: ['grateful', 'gratitude', 'thankful', 'thanks', 'blessed', 'appreciate', 'appreciated', 'lucky', 'gift', 'generous', 'kindness'],
  stress: ['stress', 'stressed', 'overwhelm', 'overwhelmed', 'pressure', 'deadline', 'busy', 'swamped', 'too much', 'workload', 'rushed', 'frazzled', 'tense'],
  joy: ['joy', 'happy', 'happiness', 'delight', 'glad', 'excited', 'excite', 'fun', 'laugh', 'laughed', 'smile', 'smiled', 'love', 'loved', 'wonderful', 'great'],
  anxiety: ['anxious', 'anxiety', 'worry', 'worried', 'nervous', 'scared', 'afraid', 'fear', 'panic', 'dread', 'uneasy', 'restless', 'what if'],
  anger: ['angry', 'anger', 'mad', 'furious', 'frustrated', 'frustrating', 'annoyed', 'irritated', 'resent', 'rage', 'unfair', 'hate'],
  sadness: ['sad', 'sadness', 'down', 'low', 'lonely', 'alone', 'cry', 'cried', 'grief', 'hurt', 'miss', 'missing', 'empty', 'blue', 'heavy'],
  guilt: ['guilt', 'guilty', 'sorry', 'regret', 'ashamed', 'shame', 'fault', 'should have', "shouldn't have", 'apolog', 'let down', 'blame'],
}

// Cool the "opposite" feeling a little when one runs hot — keeps profiles from
// looking like undifferentiated spheres.
const DAMPEN: Partial<Record<EmotionKey, EmotionKey[]>> = {
  calm: ['stress', 'anxiety', 'anger'],
  joy: ['sadness', 'guilt'],
  gratitude: ['anger', 'guilt'],
}

function countHits(haystack: string, needle: string): number {
  let from = 0
  let n = 0
  for (;;) {
    const i = haystack.indexOf(needle, from)
    if (i === -1) break
    n += 1
    from = i + needle.length
  }
  return n
}

function rand(lo: number, hi: number): number {
  return lo + Math.random() * (hi - lo)
}

/**
 * Score an entry across the eight emotions (0–100 integers).
 *
 * POC behaviour: a gentle random baseline + keyword bumps + a light pull toward
 * the recent average (so a "mood" persists across entries), then clamped.
 *
 * @param text     the entry text
 * @param history  recent prior entries (most-recent-last); used for continuity
 */
export function scoreEntry(text: string, history: Entry[] = []): Scores {
  const hay = ` ${text.toLowerCase()} `
  const words = text.trim().split(/\s+/).filter(Boolean).length

  const scores = emptyScores()

  // 1. soft baseline — calm/joy sit a touch higher so the "resting" creature
  //    reads as friendly rather than spiky.
  for (const k of EMOTION_KEYS) scores[k] = rand(10, 26)
  scores.calm += 6
  scores.joy += 4

  // 2. keyword bumps
  for (const k of EMOTION_KEYS) {
    let hits = 0
    for (const term of LEXICON[k]) hits += countHits(hay, term)
    if (hits > 0) scores[k] += 10 + Math.min(hits, 3) * 16
  }

  // 3. opposite dampening
  for (const [hot, cools] of Object.entries(DAMPEN) as [EmotionKey, EmotionKey[]][]) {
    if (scores[hot] > 55) {
      for (const c of cools) scores[c] *= 0.72
    }
  }

  // 4. length lifts overall intensity a little (a long, heartfelt entry makes a
  //    bigger creature) — kept mild so short entries still produce something.
  const lengthBoost = 0.92 + Math.min(words, 140) / 350
  for (const k of EMOTION_KEYS) scores[k] *= lengthBoost

  // 5. continuity: pull 12% toward the average of the last few entries
  const recent = history.slice(-3)
  if (recent.length) {
    for (const k of EMOTION_KEYS) {
      const avg = recent.reduce((s, e) => s + e.scores[k], 0) / recent.length
      scores[k] = scores[k] * 0.88 + avg * 0.12
    }
  }

  // 6. a little jitter so two similar entries still differ
  for (const k of EMOTION_KEYS) scores[k] += rand(-5, 5)

  return clampScores(scores)
}

function clampScores(raw: Scores): Scores {
  const out = emptyScores()
  for (const k of EMOTION_KEYS) {
    out[k] = Math.max(0, Math.min(100, Math.round(raw[k])))
  }
  return out
}

// ===========================================================================
// getReflections — POC: 2–3 forward-looking prompts from the hand-written pool.
// ===========================================================================

const STOPWORDS = new Set([
  'the', 'and', 'that', 'have', 'this', 'with', 'just', 'really', 'about', 'they',
  'them', 'then', 'than', 'from', 'what', 'when', 'were', 'been', 'being', 'because',
  'would', 'could', 'should', 'there', 'their', 'your', 'youre', 'mine', 'into', 'over',
  'very', 'much', 'some', 'more', 'most', 'like', 'feel', 'feeling', 'felt', 'today',
  'tomorrow', 'kind', 'lot', 'will', 'still', 'even', 'also', 'around', 'these', 'those',
])

/** Pick a salient word to weave into a prompt — most frequent non-stopword. */
function salientWord(text: string): string | null {
  const counts = new Map<string, number>()
  for (const raw of text.toLowerCase().match(/[a-z']+/g) ?? []) {
    const w = raw.replace(/'/g, '')
    if (w.length < 4 || STOPWORDS.has(w)) continue
    counts.set(w, (counts.get(w) ?? 0) + 1)
  }
  let best: string | null = null
  let bestN = 0
  for (const [w, n] of counts) {
    if (n > bestN || (n === bestN && best && w.length > best.length)) {
      best = w
      bestN = n
    }
  }
  return best
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface ReflectionContext {
  scores: Scores
  history?: Entry[]
  lastReflections?: string[]
}

/**
 * 2–3 short, forward-looking prompts, varied each time and themed to the
 * entry's dominant emotion. Avoids repeating the previous session's lines.
 */
export function getReflections(text: string, ctx: ReflectionContext): string[] {
  const dominant = dominantEmotion(ctx.scores)
  const word = salientWord(text)

  // themed lines first, then a couple of general ones for breadth
  let pool = [...THEMED_REFLECTIONS[dominant], ...shuffle(GENERAL_REFLECTIONS).slice(0, 4)]

  // if we have no good word, drop any line that needs one
  if (!word) pool = pool.filter((line) => !line.includes('{word}'))

  // de-prioritise anything shown last time
  const lastSet = new Set(ctx.lastReflections ?? [])
  pool = shuffle(pool).sort((a, b) => Number(lastSet.has(a)) - Number(lastSet.has(b)))

  const want = Math.random() < 0.6 ? 3 : 2
  const chosen = pool.slice(0, want)

  return chosen.map((line) =>
    line
      .replace(/\{word\}/g, word ?? 'that')
      .replace(/\{emotion\}/g, EMOTION_BY_KEY[dominant].label.toLowerCase()),
  )
}

/* ===========================================================================
   ▼▼▼  MAKING IT REAL  ▼▼▼  — the drop-in. Uncomment, wire a key in Settings,
   and have onDone() await this instead of calling the two POC functions above.

   One Messages API call returns BOTH the scores and the reflections as strict
   JSON, exactly matching the shapes the app already uses.

   Front-end-only key handling: the user pastes their own Anthropic key in
   Settings (stored in localStorage), and we call the API directly from the
   browser with the documented browser-access opt-in header. NEVER hard-code or
   commit a key.

   CLEANER PRODUCTION SEAM: instead of calling Anthropic from the browser, point
   `endpoint` at a tiny serverless proxy (Vercel/Cloudflare Function) that holds
   ONE server-side key and forwards the request. Then no user needs a key and
   the key never reaches the client. The function body below is identical either
   way — only the URL/headers move.

   ---------------------------------------------------------------------------

   const MODEL = 'claude-sonnet-4-6' // confirm current model id against Anthropic docs

   export async function scoreAndReflectReal(
     text: string,
     history: Entry[],
     lastReflections: string[],
     apiKey: string,
   ): Promise<{ scores: Scores; reflections: string[] }> {
     const system =
       'You score reflective journal entries. Respond with ONLY a JSON object, ' +
       'no prose and no markdown fences, matching exactly: ' +
       '{"scores":{"calm":0,"gratitude":0,"stress":0,"joy":0,"anxiety":0,' +
       '"anger":0,"sadness":0,"guilt":0},"reflections":["...","..."]}. ' +
       'Every score is an integer 0-100. reflections is 2-3 short, specific, ' +
       'forward-looking prompts that reference patterns across the history and ' +
       'build continuity with the previous reflections — never generic advice.'

     const context = history.slice(-5).map(e => ({ text: e.text, scores: e.scores }))

     const res = await fetch('https://api.anthropic.com/v1/messages', {
       method: 'POST',
       headers: {
         'content-type': 'application/json',
         'x-api-key': apiKey,
         'anthropic-version': '2023-06-01',
         // Required to call Anthropic directly from a browser. Omit this header
         // (and send the key server-side) when using the serverless proxy seam.
         'anthropic-dangerous-direct-browser-access': 'true',
       },
       body: JSON.stringify({
         model: MODEL,
         max_tokens: 400,
         system,
         messages: [{
           role: 'user',
           content:
             `Previous reflections: ${JSON.stringify(lastReflections)}\n` +
             `Recent history: ${JSON.stringify(context)}\n\n` +
             `New entry:\n${text}`,
         }],
       }),
     })
     if (!res.ok) throw new Error(`Anthropic ${res.status}`)
     const data = await res.json()
     const out = parseModelJson(data.content?.[0]?.text ?? '')
     return out
   }

   // Parse defensively: strip ```json fences if the model adds them, then JSON.parse.
   function parseModelJson(raw: string): { scores: Scores; reflections: string[] } {
     const cleaned = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
     const start = cleaned.indexOf('{')
     const end = cleaned.lastIndexOf('}')
     return JSON.parse(cleaned.slice(start, end + 1))
   }

   On any failure, fall back to the POC functions (scoreEntry/getReflections)
   and tell the user scoring is in "offline mode".
   =========================================================================== */
