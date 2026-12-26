import type { Provider } from '@/features/ai/config'
import type { Files } from '@/lib/content'
import type { Colour } from '@/lib/registry'
import type { Name } from './people'

type Round = {
  colour: Colour
  /** What you do in it, for the lobby. */
  about: string
  /** What you and the interviewer both see. */
  screen: 'editor' | 'board' | 'project'
}

export const ROUNDS = {
  JavaScript: { colour: 'yellow', about: 'You explain, predict and repair code, and write some yourself, in a shared editor.', screen: 'editor' },
  React: { colour: 'blue', about: 'You explain, compare and defend decisions, and write components and hooks, in a shared editor.', screen: 'editor' },
  'Machine coding': { colour: 'orange', about: 'You build a small app that runs while you type, and the interviewer reads along. Plan an hour or more.', screen: 'project' },
  'System design': { colour: 'pink', about: 'High-level design (HLD): you draw a whole frontend on a shared whiteboard, and the interviewer draws, too.', screen: 'board' },
  'Low-level design': { colour: 'violet', about: 'LLD: you design one part down to its types, states and events, on the whiteboard and in the editor.', screen: 'board' },
} satisfies Record<string, Round>

export const LEVELS = {
  Intermediate: 'Two to four years of experience. Expect correct use, a clear account of what happens, and knowledge of the usual mistakes.',
  Advanced: 'Four to six years of experience. Expect the mechanism behind the behaviour, edge cases, and reasons for one approach over another.',
  Senior:
    'More than six years of experience, and responsible for the work of others. Expect judgement under real limits: failures, cost, migration, the effect on users and on the team. Leave problems a little unclear, and notice whether they ask before they answer.',
}

export type Setup = {
  topic: keyof typeof ROUNDS
  level: keyof typeof LEVELS
  minutes: number
  byVoice: boolean
  /** Who interviews you. */
  who?: Name
  /** Name of the voice that the computer reads with. */
  voice?: string
  /** Language of the speech recognition, such as `en-IN`. */
  accent: string
  /** The AI that was in use at the beginning. You can switch later. `call` is the free call of this site. */
  provider?: Provider | 'call'
  /** The interviewer also looks at your screen while you work, not only when you answer. */
  watch?: boolean
  /** An answer by voice goes out by itself when you stop talking. */
  handsFree?: boolean
  /** What the interviewer has read before the call: your résumé, and the description of the job that you want. */
  resume?: string
  job?: string
  /** The problem of the call, if you come from a design. `prepared` means that your drawing of it is on the board from the start. */
  problem?: string
  prepared?: boolean
  /** The exercise that you solved, and now defend. The call is about your own code. */
  defends?: string
}

/** How long a call can be, in minutes. Your own code needs less, and the free call of this site has to be short. */
export const LENGTHS = [15, 30, 45, 60, 90]
export const DEFENCE = 10
export const FREE = 8

/** Where every machine coding round starts. */
export const STARTER: Files = {
  'App.tsx': `export default function App() {
  return <h1 className="p-6 text-2xl font-semibold">Your app</h1>
}
`,
}

export const screenOf = (topic: Setup['topic']): Round['screen'] => ROUNDS[topic].screen
