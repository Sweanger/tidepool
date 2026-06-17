import type { EntryDraft } from '../lib/draft'
import { Screen, Button, Card } from '../components/ui'
import Amoeba from '../components/Amoeba'

export default function Reflection({
  draft,
  onHome,
  onOcean,
}: {
  draft: EntryDraft
  onHome: () => void
  onOcean: () => void
}) {
  const reflections = draft.entry.reflections

  return (
    <Screen className="items-center justify-center px-6">
      <div className="flex flex-1 flex-col items-center justify-center py-8">
        <div className="animate-bob">
          <Amoeba scores={draft.entry.scores} size={120} idle />
        </div>
        <p className="mt-1 text-center text-sm text-ink-soft">
          A new creature is drifting in your ocean.
        </p>

        <h2 className="mt-7 text-center font-hand text-3xl leading-tight text-clay">
          Something to think about
          <br />
          before next time
        </h2>

        <div className="mt-5 w-full space-y-3">
          {reflections.map((r, i) => (
            <Card
              key={i}
              className="animate-fade-up flex gap-3"
              {...{ style: { animationDelay: `${i * 140 + 120}ms` } }}
            >
              <span className="mt-0.5 text-lg leading-none text-ocean">≈</span>
              <p className="text-[15px] leading-relaxed text-ink/90">{r}</p>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex w-full flex-col gap-2 pb-8">
        <Button onClick={onOcean} className="w-full">
          Visit your ocean →
        </Button>
        <Button variant="ghost" onClick={onHome} className="w-full">
          Back to today
        </Button>
      </div>
    </Screen>
  )
}
