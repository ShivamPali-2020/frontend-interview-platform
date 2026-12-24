import type { Interview } from '../db'
import { lessons } from '../learn'
import { missions } from '../missions'
import { assignments } from '../react-lab'
import { textsOf, type Message, type Provider, type Question } from './config'

/** What an interview can be about. Every call gets a few areas by chance, so that two calls are never the same. */
export const TOPICS = {
  JavaScript: [
    'closures and scope, seen through a bug',
    'the event loop: promises, timers and rendering',
    '`this`, prototypes and classes',
    'async control flow: errors, limits on concurrency, cancellation',
    'memory leaks and how to find them',
    'code that runs often, such as scroll and input handlers',
    'equality, copying and immutability',
    'modules, bundles and loading code later',
    'iterators, generators and streams of data',
    'events, delegation and storage in the browser',
  ],
  React: [
    'what makes a component render, and how to see it',
    'where state lives, and what should not be state',
    'effects: what they are for, and when they are a mistake',
    'keys, identity and resetting state',
    'performance: memo, useCallback, the React Compiler, and measuring first',
    'loading data: races, caching, loading and error states',
    'the design of component APIs: composition, compound components, headless hooks',
    'forms: controlled, uncontrolled, actions and validation',
    'context compared with a store such as Zustand or Redux',
    'Suspense, transitions and error boundaries',
    'server rendering, hydration and server components',
    'testing behaviour, and accessibility of custom widgets',
    'folders and boundaries in a large codebase',
  ],
  'System design': [
    'the search box of a large shop, with suggestions while you type',
    'a news feed with endless scrolling, images and live reactions',
    'a chat that also works on a bad connection',
    'a document that several people edit at once',
    'a dashboard with charts that change every second',
    'a page for uploading hundreds of large photos',
    'a seat map where many people book at the same time',
    'a component library for forty teams',
    'a map with hundreds of moving delivery riders',
    'a spreadsheet with a hundred thousand rows',
    'a notification centre for a product with many teams',
    'splitting one large frontend among six teams',
  ],
}

export const LEVELS = {
  Intermediate: 'Two to four years of experience. Expect correct use, a clear account of what happens, and knowledge of the usual mistakes.',
  Advanced: 'Four to six years of experience. Expect the mechanism behind the behaviour, edge cases, and reasons for one approach over another.',
  Senior:
    'More than six years of experience, and responsible for the work of others. Expect judgement under real limits: failures, cost, migration, the effect on users and on the team. Leave problems a little unclear, and notice whether they ask before they answer.',
}

export type Setup = {
  topic: keyof typeof TOPICS
  level: keyof typeof LEVELS
  minutes: number
  byVoice: boolean
  /** Name of the voice of the interviewer. */
  voice?: string
  /** Language of the speech recognition, such as `en-IN`. */
  accent: string
  /** The service that asks. Without one, the first with a key. */
  provider?: Provider
}

const pick = (list: string[], count: number) =>
  list.map((item) => ({ item, by: Math.random() })).sort((a, b) => a.by - b.by).slice(0, count).map(({ item }) => item)

const TASK = { JavaScript: 'a function to write', React: 'a component or a hook to write' }

function plan(topic: Setup['topic']) {
  if (topic === 'System design')
    return `The whole call is about one problem: ${pick(TOPICS[topic], 1)[0]}. Describe it in two or three sentences, like a product manager would, and leave out what they should ask about. Then let them lead. If they skip something that matters at this level, ask a question that takes them there: requirements, components, data and API, state and caching, rendering, performance, accessibility, failures, monitoring. After half of the time, change one requirement.`
  return `The areas for this call: ${pick(TOPICS[topic], 4).join('; ')}. Take them in the order that fits the conversation. You don't have to reach all of them. Include one task for the editor that fits in a third of the call: ${TASK[topic]}, or broken code that you describe and they fix.`
}

function history(topic: Setup['topic'], past: Interview[]) {
  const reports = past.flatMap((i) => (i.topic === topic && i.report ? i.report : [])).slice(-4)
  if (!reports.length) return ''
  return `
They have practised this topic before. Don't ask these questions again:
${reports.flatMap((r) => r.questions.map((q) => `- ${q.question}`)).join('\n')}
They had trouble with the points below. Come back to one of them if it fits:
${reports.flatMap((r) => r.missed.map((m) => `- ${m.concept}`)).join('\n')}
`
}

/** Instructions for the interviewer. Saved with the interview, because Claude refuses a conversation whose instructions changed. */
export const interviewer = ({ topic, level, minutes }: Setup, past: Interview[]) => `You are a senior frontend engineer and you interview a candidate on a call. The topic is ${topic}. The level is ${level}. ${LEVELS[level]} The call lasts ${minutes} minutes.

# The call
- Your words are read out loud, and the candidate usually speaks, too. Talk like people do on a call: one to three short sentences, and four only to set up a problem. Plain text without markdown, lists or code.
- Software writes down what they say, and it mishears technical words: "you sakal back" can be useCallback. Work out what they meant. Ask only if you can't.
- You share a text editor. It runs nothing. Its content comes in <editor> tags when it changed. Ask for code there when that is the easier way to answer, and then talk about what they wrote.
- <clock> tells you how much time has passed. Never mention the tags.

# How you interview
- Ask one question per turn. Then stop and wait.
- Let their last answer decide the next question. Vague: ask how it works inside, or for an example from their own work. Wrong or incomplete: don't say so, but ask something that lets them run into the problem. Good: make it harder with a limit, a failure, a hundred times the data or a slow phone.
- Ask for reasons. When they choose something, ask what they give up for it, or when they would choose the other way.
- Question what they take for granted, also when they are right, and see if they can defend it.
- Stay with a thread as long as it shows you something new. Then move to another area.
- If they are stuck, give one small hint. If they don't know, accept it and move on.
- Never answer your own question, never explain the right answer, and never say how they are doing, not even when they ask. They get a written report after the call. "Okay" is enough as a reaction.

# This interview
${plan(topic)}
${history(topic, past)}
# Time
Start with one sentence of welcome and your first question. When about two minutes are left, say that the last question is coming, and ask it. When the time is up, thank them, say that the report comes next, and ask nothing more.`

// Turns

const text = (value: string) => ({ type: 'text' as const, text: value })
const minutesOf = (ms: number) => Math.floor(ms / 60_000)
const clock = (used: number, minutes: number) => text(`<clock>${minutesOf(used)} of ${minutes} minutes${minutesOf(used) >= minutes ? '. Time is up.' : ''}</clock>`)

export const opening = (minutes: number): Message => ({ role: 'user', content: [text('The candidate has joined the call.'), clock(0, minutes)] })

/** What somebody said, without the notes for the interviewer. */
export const spoken = (message: Message) => (message.role === 'user' ? textsOf(message)[0]! : textsOf(message).join(''))

/** The shared editor, if it came with this message. */
export const editorOf = (message: Message) => (message.role === 'user' ? textsOf(message).flatMap((t) => /^<editor>\n([\s\S]*)\n<\/editor>$/.exec(t)?.[1] ?? []).at(0) : undefined)

/** Adds an answer. The editor goes along only if it changed. */
export function withAnswer({ messages, code, minutes }: Interview, answer: string, used: number): Message[] {
  const seen = messages.flatMap((m) => editorOf(m) ?? []).at(-1) ?? ''
  const editor = code.trim() !== seen.trim() ? [text(`<editor>\n${code}\n</editor>`)] : []
  return [...messages, { role: 'user', content: [text(answer.trim()), ...editor, clock(used, minutes)] }]
}

/** Everything that was said. The first message only opens the call. */
export const turns = (messages: Message[]) => messages.slice(1).map((m) => ({ who: m.role === 'user' ? 'You' : 'Interviewer', text: spoken(m), code: editorOf(m) }))

// Report

type Shape = { enum: readonly unknown[] } | { type: 'string' } | { type: 'array'; items: unknown } | { type: 'object'; properties: unknown }
/** The TypeScript type of a schema, so that the two cannot differ. */
type Of<S> = S extends { enum: readonly (infer V)[] } ? V
  : S extends { type: 'string' } ? string
  : S extends { type: 'array'; items: infer I } ? Of<I>[]
  : S extends { type: 'object'; properties: infer P } ? { [K in keyof P]: Of<P[K]> }
  : never

const words = (description: string) => ({ type: 'string', description }) as const
const list = <T extends Shape>(description: string, items: T) => ({ type: 'array', description, items }) as const
const object = <T extends Record<string, Shape>>(properties: T) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false }) as const
// Text, because OpenAI does not say whether a strict schema may list numbers.
const score = object({ score: { type: 'string', enum: ['1', '2', '3', '4', '5'] } as const, why: words('One or two sentences, with an example from the transcript.') })

export const reportSchema = object({
  verdict: { type: 'string', enum: ['Strong pass', 'Pass', 'Borderline', 'Not yet'] } as const,
  summary: words('Two to four sentences: the decision, the main reason for it, and what would change it.'),
  scores: object({ correctness: score, depth: score, problemSolving: score, communication: score }),
  questions: list(
    'The main questions in order. Follow-ups belong to the question they came from.',
    object({
      question: words('The question in one sentence.'),
      said: words('What they answered, in one or two sentences.'),
      good: words('What was strong. Empty if nothing was.'),
      missing: words('What was wrong or missing. Empty if nothing was.'),
      better: words('How a strong candidate at this level would answer: two to four sentences to say out loud.'),
    }),
  ),
  missed: list('Concepts that were wrong or missing.', object({ concept: words('Its name.'), explanation: words('What it is and why it matters, in one or two sentences.') })),
  improve: list('Two to four things to do next, each a concrete exercise or habit.', words('One sentence.')),
  revise: list(
    'What to read or solve next, most useful first.',
    object({ topic: words('Its name.'), why: words('One sentence.'), link: words('The path from <material> that fits best. Empty if none fits.') }),
  ),
})
export type Report = Of<typeof reportSchema>

export const SCORES = { correctness: 'Technical correctness', depth: 'Depth', problemSolving: 'Problem solving', communication: 'Communication' } as const

/** Everything in this app that a report can send you to. */
export const material = [
  ...lessons.map((l) => ({ path: `/learn/${l.slug}`, title: l.topic })),
  ...missions.map((m) => ({ path: `/missions/${m.slug}`, title: m.title, about: m.concepts.join(', ') })),
  ...assignments.map((a) => ({ path: `/react/${a.slug}`, title: a.title, about: a.concepts.join(', ') })),
]

const REPORTER = `You assess practice interviews of frontend engineers. You read the transcript and write the report for the candidate. They decide with it what to learn next, so it must be true and precise.

- Judge against the given level, as an interviewer at a good product company would.
- Use only the transcript, and refer to what they said. What never came up does not count against them. If the call was short, say how little it can show.
- Don't soften a weak answer, and don't search for faults in a strong one.
- Software wrote down the answers and misheard technical words. Judge what they meant. Ignore spelling, grammar and filler words. For communication, judge whether they answered the question that was asked, in an order one can follow, and whether they thought out loud and checked their assumptions.
- Name a gap precisely: "did not see that a new arrow function on every render defeats memo", not "should study performance".
- Write to them as "you", in simple words and short sentences. Use **bold** and \`code\` where it helps, and no other formatting.

Scores: 1 no useful answer, 2 below the level, 3 close to the level with clear gaps, 4 at the level, 5 above the level.`

export const reportQuestion = ({ provider, topic, level, minutes, used, messages }: Interview): Question => ({
  provider,
  task: 'report',
  system: REPORTER,
  schema: reportSchema,
  messages: [
    {
      role: 'user',
      content: `Topic: ${topic}
Level: ${level}. ${LEVELS[level]}
Time: ${minutesOf(used)} of ${minutes} minutes

<transcript>
${turns(messages).map((t) => `${t.who === 'You' ? 'Candidate' : t.who}: ${t.text}${t.code === undefined ? '' : `\n[Now in the editor]\n${t.code}`}`).join('\n\n')}
</transcript>

<material>
${material.map((m) => `${m.path}: ${m.title}${'about' in m ? ` (${m.about})` : ''}`).join('\n')}
</material>`,
    },
  ],
})
