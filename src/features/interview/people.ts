import type { Colour } from '@/lib/registry'

/** What interviewers speak, and what the browser can listen to. */
export const ACCENTS = { 'en-IN': 'Indian English', 'en-US': 'American English', 'en-GB': 'British English', 'en-AU': 'Australian English' }
export type Accent = keyof typeof ACCENTS
export const accents = Object.keys(ACCENTS) as Accent[]

type Person = { accent: Accent; sounds: 'woman' | 'man'; colour: Colour; /** What to expect. */ about: string }

/** The interviewers. All of them are invented. `Face.tsx` draws them, and `prompt.ts` knows how they talk. */
export const PEOPLE = {
  Rishi: { accent: 'en-IN', sounds: 'man', colour: 'orange', about: 'Takes the other side' },
  Meera: { accent: 'en-IN', sounds: 'woman', colour: 'pink', about: 'Always asks “what if”' },
  Kiran: { accent: 'en-IN', sounds: 'man', colour: 'teal', about: 'Says little, sees a lot' },
  Maya: { accent: 'en-US', sounds: 'woman', colour: 'yellow', about: 'Lets no vague word pass' },
  Alex: { accent: 'en-US', sounds: 'man', colour: 'blue', about: 'Thinks of the whole team' },
  Emma: { accent: 'en-GB', sounds: 'woman', colour: 'violet', about: 'Goes step by step' },
  Daniel: { accent: 'en-GB', sounds: 'man', colour: 'green', about: 'Wants to see numbers' },
  Ruby: { accent: 'en-AU', sounds: 'woman', colour: 'orange', about: 'Show it, then talk' },
} satisfies Record<string, Person>
export type Name = keyof typeof PEOPLE
export const names = Object.keys(PEOPLE) as Name[]

/** Before December 2026, the interviewer had the name of the voice, and nobody had a face. */
export function personOf({ who, voice = '' }: { who?: Name; voice?: string }): Person & { name: string; face: Name } {
  if (who) return { ...PEOPLE[who], name: who, face: who }
  const name = /^(?!Google|Microsoft)\p{Lu}\p{Ll}+/u.exec(voice)?.[0] ?? 'Alex'
  const face = names.find((known) => known === name) ?? 'Alex'
  return { ...PEOPLE[face], name, face }
}

/** Where somebody probably lives. The clock knows it better than the language: many computers in India are set to American English. */
export function homeAccent(zone = Intl.DateTimeFormat().resolvedOptions().timeZone, language = navigator.language): Accent {
  return /Kolkata|Calcutta/.test(zone) ? 'en-IN' : (accents.find((accent) => accent === language) ?? 'en-US')
}

/** Who calls today: somebody who talks like you, and tomorrow somebody else. */
export function callerOf(day: number, accent = homeAccent()) {
  const near = names.filter((name) => PEOPLE[name].accent === accent)
  return near[day % near.length]!
}

// Voices. A browser tells their name and language, but not how they sound.
// The names come from https://github.com/readium/speech (December 2026).

type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang'>
const WOMEN = /Female|Neerja|Tara|Isha|Sangeeta|Veena|Heera|en-in-x-en[ac]|Emma|Ava|Jenny|Aria|Michelle|Ana\b|Samantha|Allison|Zoe|Nicky|Joelle|Zira|Google US English$|Sonia|Libby|Maisie|Kate|Stephanie|Serena|Martha|Hazel|Susan|Natasha|Hayley|Matilda|Karen|Catherine|Moira|Tessa|Fiona/
const MEN = /\bMale|Prabhat|Aman|Rishi|Ravi|en-in-x-en[de]|Andrew|Brian|Guy|Eric|Steffan|Christopher|Roger|Evan|Nathan|Tom\b|Aaron|Alex|David|Mark\b|Ryan|Thomas|Jamie|Oliver|Daniel|Arthur|George|William|Lee\b|Gordon|Richard/

/** Android writes `en_IN`. */
export const accentOf = ({ lang }: Voice) => accents.find((accent) => lang.replace('_', '-').startsWith(accent))
const soundOf = ({ name }: Voice) => (WOMEN.test(name) ? 'woman' : MEN.test(name) ? 'man' : undefined)
/** Those of Google speak from the internet and sometimes stop in the middle, so one of the computer is better. */
const quality = ({ name }: Voice) => (/Natural|Premium/.test(name) ? 0.3 : /Enhanced/.test(name) ? 0.2 : /^Google/.test(name) ? 0 : 0.1)

/** The voice that fits somebody best. If there is none with their accent, they borrow another one. */
export function voiceFor(name: Name, voices: readonly Voice[]) {
  const { accent, sounds } = PEOPLE[name]
  const fits = (voice: Voice) => (accentOf(voice) === accent ? 3 : 0) + (soundOf(voice) === sounds ? 4 : soundOf(voice) ? 0 : 2) + quality(voice)
  return voices.toSorted((a, b) => fits(b) - fits(a))[0]
}
