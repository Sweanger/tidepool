import type { EmotionKey } from '../types'

// ---------------------------------------------------------------------------
// POC reflection pool — hand-written, forward-looking prompts.
//
// These stand in for the model-generated "something to think about" lines.
// `{word}` is replaced with a salient word lifted from the entry (when one is
// found) and `{emotion}` with the dominant emotion, so canned lines still feel
// specific to what the person just wrote. See getReflections() in scoring.ts.
// ---------------------------------------------------------------------------

export const THEMED_REFLECTIONS: Record<EmotionKey, string[]> = {
  calm: [
    'What made this kind of calm possible — and how could you invite a little more of it next week?',
    'When the quiet fades, what is the first thing that usually pulls you out of it?',
    'Where else in your week could you protect a pocket of stillness like this one?',
    'If today felt steady, what would you like to carry forward into a busier day?',
  ],
  gratitude: [
    'Who or what behind “{word}” have you not yet thanked out loud?',
    'What small thing are you taking for granted right now that you’d miss if it were gone?',
    'How could you let the person tied to this gratitude actually know?',
    'What would it look like to notice one more of these tomorrow than you did today?',
  ],
  stress: [
    'Of everything pressing on you, which one piece is actually yours to carry this week?',
    'What is the smallest next step on “{word}” that would let you put it down for tonight?',
    'Where are you saying yes when a gentle no would give you room to breathe?',
    'If next week could feel 10% lighter, what would you take off the list first?',
  ],
  joy: [
    'What were the conditions around “{word}” — and could you set them up again on purpose?',
    'How might you make a little more space for what lifted you today?',
    'Who would you want to share this kind of moment with next time?',
    'What does this joy tell you about what you actually want more of?',
  ],
  anxiety: [
    'What is the worry under “{word}” really asking you to prepare for — or to let go of?',
    'Which of tomorrow’s unknowns could you make a little more known tonight?',
    'When this feeling rises this week, what is one thing that reliably steadies you?',
    'What would you tell a friend carrying exactly this worry?',
  ],
  anger: [
    'What boundary is the anger around “{word}” trying to protect?',
    'If you weren’t angry, what would you notice you were feeling underneath?',
    'What is one thing you could say plainly this week instead of holding it in?',
    'Where is this energy pointing you — and is that where you want it to go?',
  ],
  sadness: [
    'What does the sadness around “{word}” want you to slow down and honour?',
    'Who could you let sit with you in this, even for a few minutes?',
    'What kindness would you offer someone else feeling exactly this?',
    'What is one gentle thing you could do for yourself before the week is out?',
  ],
  guilt: [
    'Is the guilt around “{word}” pointing to a repair you could actually make this week?',
    'What would “enough” look like here — and are you already past it?',
    'Whose standard are you measuring yourself against right now?',
    'If you forgave yourself one degree, what would you do differently tomorrow?',
  ],
}

export const GENERAL_REFLECTIONS: string[] = [
  'What feeling do you want to make a little more room for next week?',
  'What kept coming back to you as you wrote — and what is it asking for?',
  'If next week’s entry could say one thing went well, what would you want it to be?',
  'What is one small, specific thing you could do tomorrow that today-you would thank you for?',
  'What did writing this make clearer that wasn’t clear before?',
  'What would you like to be carrying less of by the time you write again?',
  'Where in your week could you leave a little more white space?',
  'What is one thing you noticed today that you don’t want to forget?',
]
