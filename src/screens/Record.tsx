import { useMemo, useState } from 'react'
import { Screen, Button, IconButton } from '../components/ui'
import Cup from '../components/Cup'
import { countWords, cupFillForWords } from '../lib/draft'
import { MIN_WORDS_TO_FINISH } from '../lib/config'

const PROMPTS = [
  'What’s present for you right now?',
  'What happened today that’s still with you?',
  'What are you carrying into tonight?',
  'What do you keep coming back to?',
  'How did today actually feel?',
  'What needs saying that you haven’t said?',
]

export default function Record({
  onDone,
  onCancel,
}: {
  onDone: (text: string) => void
  onCancel: () => void
}) {
  const [text, setText] = useState('')
  const prompt = useMemo(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)], [])
  const words = countWords(text)
  const fill = cupFillForWords(words)
  const ready = words >= MIN_WORDS_TO_FINISH

  return (
    <Screen scroll={false} className="px-5">
      <header className="flex items-center justify-between pt-6">
        <IconButton onClick={onCancel} aria-label="Cancel">✕</IconButton>
        <span className="text-sm font-semibold text-ink-soft">{words} words</span>
      </header>

      {/* the filling cup */}
      <div className="mt-2 flex flex-col items-center">
        <Cup fill={fill} size={150} />
        <p className="-mt-1 font-hand text-2xl text-clay">{prompt}</p>
      </div>

      {/* the writing surface */}
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Take your time. Write as much or as little as feels true…"
        className="mt-3 min-h-0 flex-1 resize-none rounded-[1.5rem] bg-white/70 p-5 text-[17px] leading-relaxed text-ink shadow-soft outline-none ring-clay/0 transition placeholder:text-ink-faint focus:ring-2 focus:ring-clay/30 no-scrollbar"
      />

      {/* done */}
      <div className="flex flex-col items-center gap-2 py-5">
        <Button onClick={() => onDone(text.trim())} disabled={!ready} className="w-full">
          {ready ? 'Done — see what surfaced' : `Keep going… (${MIN_WORDS_TO_FINISH - words} more)`}
        </Button>
        <p className="text-xs text-ink-faint">The more you say, the fuller the cup.</p>
      </div>
    </Screen>
  )
}
