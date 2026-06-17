# 🌊 Tidepool

A quiet place to journal. Each entry is scored across **eight emotions**; those
scores spawn a small eight-armed **amoeba** that you pour — together with a cup
of water — into a growing personal **ocean**. Over repeated entries and
**feedings**, amoebas evolve into sea creatures that swim around.

> **This is a proof of concept.** It's a fully clickable simulation of the whole
> loop — built to *feel* right end to end — with the intelligence faked locally.
> No backend, no API key, no persistence required. See **[POC scope](#poc-scope)**.

---

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (default http://localhost:5173).

```bash
npm run build      # type-check + static build → dist/
npm run preview    # serve the built bundle locally
```

## The loop

1. **Write** — a few honest lines. A cup fills with water as you write (more
   said → fuller cup).
2. **Surface** — the entry is scored 0–100 on Calm, Gratitude, Stress, Joy,
   Anxiety, Anger, Sadness, Guilt. An **amoeba** assembles from the scores — one
   arm per emotion, longer arms for stronger feelings, at fixed angles so every
   creature is comparable.
3. **Pour** — tap the cup to pour it into your ocean. The water level rises by
   that cup's fill; the amoeba drops in and swims.
4. **Reflect** — a card offers 2–3 short, forward-looking "something to think
   about" prompts.
5. **Feed & evolve** — in the ocean, *Feed the fish* (or tap a creature) to
   advance it: **amoeba → morphling → sea creature**. The species is chosen from
   the dominant emotion it was born from.
6. **Welcome back** — on a return visit the app reflects your history back and
   reminds you what you meant to think about.

## <a name="poc-scope"></a>POC scope (what's faked vs real)

**Built for real (the whole feel):** the filling cup, the amoeba assembling from
scores, tap-to-pour, the rising ocean, the swimming/evolving creatures, the
reflection card, the streak strip, welcome-back.

**Faked / deferred for the POC:**

- **No LLM.** Scoring + reflections are generated locally — lightly
  text-influenced (keyword bumps) plus randomness, with a hand-written reflection
  pool. All of it sits behind a single seam: **`scoreEntry()` /
  `getReflections()`** in [`src/lib/scoring.ts`](src/lib/scoring.ts).
- **No persistence.** State is in-memory React; a refresh restarts the demo.
- **No voice.** Text only.
- **Feeding is always available** (the real rule — 1 credit after entry 1, then
  every 4 — is kept in code but ungated) so you can watch an evolution
  immediately.
- **Pre-seeded ocean** at mixed stages so the populated end-state shows on first
  open. **Settings → Start empty** shows the cold start.

## Making it real

Everything the app "understands" flows through two functions in
[`src/lib/scoring.ts`](src/lib/scoring.ts). To ship the real product, replace
their bodies with **one Anthropic Messages API call** that returns the strict
JSON the app already uses:

```json
{ "scores": { "calm": 0, "gratitude": 0, "stress": 0, "joy": 0,
              "anxiety": 0, "anger": 0, "sadness": 0, "guilt": 0 },
  "reflections": ["…", "…"] }
```

A complete drop-in sketch (`scoreAndReflectReal`) lives at the bottom of that
file, including:

- the suggested model (`claude-sonnet-4-6` — confirm against current docs),
- a strict-JSON system prompt + defensive fence-stripping parser,
- **front-end-only key handling**: each user pastes their own key in Settings
  (stored in `localStorage`), called directly from the browser with the
  documented browser-access header — no shared key, nothing hard-coded, and
- a clearly marked seam to swap in a **tiny serverless proxy** (Vercel /
  Cloudflare) holding one server-side key as the cleaner production option.

Recaps and welcome-back insights are computed from stored data — no extra call.

## Deploy

`npm run build` emits a static bundle in `dist/` with **relative asset paths**
(`base: './'`), so it deploys as-is to any static host:

- **Vercel** — `vercel` (framework: Vite) or drag-and-drop `dist/`.
- **Netlify** — build `npm run build`, publish `dist/`.
- **GitHub Pages** — push `dist/` to a `gh-pages` branch (relative paths mean a
  project subpath works without extra config).

## Project map

```
src/
  lib/
    scoring.ts      ★ THE SEAM — scoreEntry() / getReflections() (+ real sketch)
    emotions.ts     the 8 emotions: fixed angles, colours, helpers
    species.ts      dominant-emotion → sea-creature mapping
    reflections.ts  hand-written prompt pool
    draft.ts        builds an entry + newborn amoeba from text
    config.ts       tunable constants (streak mode, cup/depth, feeding rule)
    format.ts       date + streak math
    color.ts        hex blending for creature tints
  state/
    AppState.tsx    in-memory store (reducer) — ready to (de)serialise later
    seed.ts         pre-seeded demo ocean + empty state
  components/
    Amoeba.tsx      the 8-armed creature (assembles from scores)
    SpeciesCreature.tsx   the 8 evolved sea creatures (SVG)
    CreatureView.tsx      picks amoeba / morphling / species by stage
    Cup.tsx         the filling glass of water
    Ocean.tsx       the tank + rAF swimming + feeding
    StreakStrip.tsx the 7-day cadence strip
    ScoreBars.tsx / ui.tsx
  screens/          Home · Record · Reveal(+pour) · Reflection · Ocean · WelcomeBack · Settings
```

## Stack

React + Vite + TypeScript + Tailwind CSS. SVG creatures; CSS keyframes +
`requestAnimationFrame` for motion. No runtime dependencies beyond React.

---

*Working title — rename freely.*
