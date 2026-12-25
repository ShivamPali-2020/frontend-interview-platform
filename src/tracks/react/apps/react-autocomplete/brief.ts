import type { AppBrief } from '@/kinds/apps'

export default {
  order: 3,
  title: 'The city that kept changing',
  setting: 'You type "London" and choose it. A second later the field offers you Lomé, Londrina and an error message.',
  difficulty: 'Intermediate',
  minutes: 55,
  concepts: ['useEffect cleanup', 'race conditions', 'combobox accessibility'],
  locked: ['api.ts'],
  story: [
    'You build the "Where to?" field of a travel site. It is the first thing people touch, and it decides whether they stay.',
    'The city search is slow and moody: some answers take 200 milliseconds, some take two seconds, and some fail.',
  ],
  problem: 'Typing is fast, answers are slow, and they come back in any order. The field must always show the truth about what is typed right now.',
  screen: [
    'A field with `role="combobox"` and the label `City`.',
    'Suggestions as `role="option"` inside `role="listbox"`. The listbox exists only while suggestions are shown.',
    'The texts `Searching…` while waiting and `No cities found`.',
    'On failure, `Could not load cities` in an element with `role="alert"`.',
  ],
  requirements: [
    'Call `searchCities(text)` from `api.ts` 300 ms after the last key, with spaces around the text removed.',
    'With fewer than two characters, do not search, and show no suggestions or messages.',
    'Show what is happening: waiting, results, no results, or failure.',
    'An older answer never replaces a newer one, and neither does an older failure.',
    'Clicking a suggestion puts it into the field and closes the list, without a new search.',
  ],
  constraints: ['Only React. No data library.', '`api.ts` cannot be changed. Try "lo", and "err" for a failure.'],
  edgeCases: ['What should happen to a waiting timer when another key is pressed?', 'How will you tell typing apart from choosing?'],
  twist: {
    story: 'The field wins the usability test. Then it reaches someone who never uses a mouse, and it is a dead end. The backend team also notices that deleting one letter repeats a search they answered a second ago.',
    requirements: [
      'Arrow down and up move through the suggestions and wrap around at the ends. The active one has `aria-selected="true"`, and `aria-activedescendant` on the field holds its id. Focus stays in the field.',
      'Enter chooses the active suggestion. Escape closes the list and keeps the text. Typing opens it again.',
      '`aria-expanded` on the field is `true` exactly while the list is shown.',
      'Results are remembered: searching for the same text again does not call `searchCities`. Failures are not remembered.',
      'Pass an `AbortSignal` as the second argument, and abort it when the text changes before the answer arrives.',
    ],
  },
  discovery: [
    'The cleanup function of an effect is the heart of this component. It cancels the timer, aborts the request and silences late answers, all in one place.',
    'Waiting, results, empty and failed are states of one thing. One value with a status cannot show an error and results at the same time. Four booleans can.',
    'With `aria-activedescendant`, focus stays in the field while a pointer moves through the list, so typing always works.',
  ],
  tradeoffs: [
    'A query library gives you caching, cancellation and retries. Knowing what it does for you is what interviews test.',
    'A shorter delay feels faster and costs more requests. Showing old results while loading often matters more than the delay.',
    'A native `datalist` is accessible and free, but can hardly be styled.',
  ],
  production: [
    'Use a tested headless component when you can. Comboboxes behave differently across screen readers.',
    'Limit the memory of the cache, and let entries expire.',
    'Announce the number of suggestions in a live region.',
    'Input methods for Chinese or Japanese send Enter while composing. Check `isComposing` first.',
  ],
  interview: [
    'Walk me through what happens when someone types two letters quickly.',
    'Why is a debounce not enough to prevent a race?',
    'How would you share the cache between two fields?',
    'How would you support choosing several cities?',
  ],
} satisfies AppBrief
