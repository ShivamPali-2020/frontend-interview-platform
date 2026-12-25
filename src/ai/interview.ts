import type { Interview } from '../db'
import { lessons } from '../learn'
import { missions } from '../missions'
import { assignments, type Files } from '../react-lab'
import { describe } from './board'
import { textsOf, type Message, type Question } from './config'
import { LEVELS, screenOf } from './rounds'

// Notes: what the interviewer sees of the shared screen. They travel with your words, each in a block of its own.

const text = (value: string) => ({ type: 'text' as const, text: value })
const minutesOf = (ms: number) => Math.floor(ms / 60_000)
const clock = (used: number, minutes: number) => text(`<clock>${minutesOf(used)} of ${minutes} minutes${minutesOf(used) >= minutes ? '. Time is up.' : ''}</clock>`)

const NOTE = /^<(editor|board|preview|deleted|file)(?: name="(.+?)")?>\n([\s\S]*)\n<\/\1>$/
const note = (name: string, content: string) => {
  const tag = ['editor', 'board', 'preview', 'deleted'].includes(name) ? name : 'file'
  return text(`<${tag}${tag === 'file' ? ` name="${name}"` : ''}>\n${content}\n</${tag}>`)
}
/** The notes in one of your turns, as pairs of name and content. */
function notesOf(message: Message) {
  if (message.role !== 'user') return []
  return textsOf(message).flatMap((block) => {
    const [, tag, name = tag, content = ''] = NOTE.exec(block) ?? []
    return name ? [[name, content] as const] : []
  })
}

/** Blocks that the interviewer adds to what they say. The last one can still be growing. */
const BLOCK = /<(editor|board|task)>\n?([\s\S]*?)(?:<\/\1>|$)/g
/** What the interviewer wrote down or drew in this turn. */
export const given = (message: Message): { editor?: string; board?: string; task?: string } =>
  message.role === 'assistant' ? Object.fromEntries([...textsOf(message).join('').matchAll(BLOCK)].map(([, tag, content]) => [tag, content!.trimEnd().replace(/^```\w*\n|\n?```$/g, '')])) : {}

/** The words of the interviewer, also while they arrive. An answer without a single letter means that they say nothing. */
export function speech(answer: string) {
  const words = answer.replace(BLOCK, '').replace(/<\/?[a-z]*$/, '').trim()
  return /\p{L}/u.test(words) ? words : ''
}

/** Lines of the interviewer appear below yours. */
export const below = (code: string, more: string) => `${code.trimEnd()}\n\n${more}\n`.trimStart()

/** Everything on the shared screen, by name. */
function shown({ topic, code, board = [], output = '' }: Shared): Record<string, string> {
  const screen = screenOf(topic)
  if (screen === 'project') return { ...(JSON.parse(code) as Files), preview: output }
  return { editor: code, ...(screen === 'board' && { board: describe(board) }) }
}
/** With the errors and the console of the app that you build. They are not saved: they can change many times a second, and after a reload the app runs again. */
type Live = Interview & { output?: string }
type Shared = Pick<Live, 'topic' | 'code' | 'board' | 'output'>

/** What is on the screen, and the interviewer has not seen yet. A file that is gone counts as empty. */
export function news(interview: Shared & Pick<Interview, 'messages'>) {
  const seen: Record<string, string> = {}
  for (const message of interview.messages) {
    for (const [name, content] of notesOf(message)) if (name !== 'deleted') seen[name] = content
    const { editor } = given(message)
    if (editor) seen.editor = below(seen.editor ?? '', editor)
  }
  const now = shown(interview)
  // Their own drawings are nothing new to them.
  const essence = (content = '') => content.split('\n').filter((line) => !line.endsWith(' (yours)')).join('\n').trim()
  return Object.keys({ ...seen, ...now }).filter((name) => essence(now[name]) !== essence(seen[name])).map((name) => [name, now[name] ?? ''] as const)
}

/** Lines that were written and are gone again. Lines that only grew don't count. */
export function takenBack(before: string, now: string) {
  const lines = now.split('\n').map((line) => line.trim())
  return before.split('\n').map((line) => line.trim()).filter((old) => old.length > 3 && !lines.some((line) => line.startsWith(old)))
}

// Turns

export const opening = ({ minutes, ...shared }: Shared & Pick<Interview, 'minutes'>): Message => ({
  role: 'user',
  content: [text('The candidate has joined the call.'), ...news({ ...shared, messages: [] }).map(([name, content]) => note(name, content)), clock(0, minutes)],
})

/**
 * Adds what you said, with everything that changed on the screen since the last turn. With `quiet`, you were not talking to
 * them. `pause` says how many seconds of silence sent your words.
 */
export function withTurn(interview: Live, said: string, used: number, { quiet, pause }: { quiet?: boolean; pause?: number } = {}): Message[] {
  const { messages, minutes, sketch, deleted = [] } = interview
  const changes = news(interview)
  const told = messages.flatMap((m) => notesOf(m).flatMap(([name, content]) => (name === 'deleted' ? content.split('\n') : [])))
  const lines = deleted.filter((line) => !told.includes(line))
  return [
    ...messages,
    {
      role: 'user',
      content: [
        text(quiet ? `<quiet>${said.trim()}</quiet>` : said.trim()),
        ...changes.map(([name, content]) => note(name, content)),
        ...(sketch && changes.some(([name]) => name === 'board') ? [picture(sketch)] : []),
        ...(lines.length ? [note('deleted', lines.join('\n'))] : []),
        ...(pause ? [text(`<pause>${pause} seconds</pause>`)] : []),
        clock(used, minutes),
      ],
    },
  ]
}
const picture = (data: string) => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/png' as const, data } })

const isQuiet = (message?: Message) => message?.role === 'user' && textsOf(message)[0]!.startsWith('<quiet>')

/** What somebody said, without everything that comes along. */
export const spoken = (message: Message) => (message.role === 'assistant' ? speech(textsOf(message).join('')) : isQuiet(message) ? '' : textsOf(message)[0]!)

/** Everything that was said or shown. The first message only opens the call. An interviewer who says nothing to your words nods. */
export const turns = (messages: Message[]) =>
  messages
    .slice(1)
    .map((m, i) => {
      const shown = [...notesOf(m), ...Object.entries(given(m))].filter(([name]) => name !== 'deleted' && name !== 'preview')
      return { who: m.role === 'user' ? 'You' : 'Interviewer', text: spoken(m), shown, nods: m.role === 'assistant' && !spoken(m) && !shown.length && !isQuiet(messages[i]) }
    })
    .filter((turn) => turn.text || turn.shown.length || turn.nods)

const PAUSE = 5_000
const SILENCE = 75_000
export const LOOKS = 15

/**
 * In how many milliseconds the interviewer looks at the screen by themselves, if nothing happens until then. `since` is the
 * time since they last looked or spoke. They wait for a pause after new work, and look at most fifteen times in a call,
 * because every look is a request. When nothing is new, they ask once what you are thinking.
 */
export function nextLook(interview: Live, since: number) {
  const { messages, minutes } = interview
  if (news(interview).length) return Math.max(PAUSE, (minutes * 60_000) / LOOKS - since)
  const last = messages.at(-2)
  return last && isQuiet(last) && !notesOf(last).length ? undefined : SILENCE
}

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
    'The main questions in order. Follow-ups belong to the question they came from. If the whole call was about one problem, one entry for each part of it, such as requirements, flow of data, conflicts, failures.',
    object({
      question: words('The question in one sentence.'),
      said: words('What they answered, in one or two sentences.'),
      good: words('What was strong. Empty if nothing was.'),
      missing: words('What was wrong or missing. Empty if nothing was.'),
      better: words('How a strong candidate at this level would answer: two to four sentences to say out loud.'),
    }),
  ),
  work: words('What stood out in how they wrote and drew, in two to four sentences: where they began, what they took back, whether they tried it out, what they left unfinished. Empty if they neither wrote nor drew.'),
  missed: list('Concepts that were wrong or missing.', object({ concept: words('Its name.'), explanation: words('What it is and why it matters, in one or two sentences.') })),
  improve: list('Two to four things to do next, each a concrete exercise or habit.', words('One sentence.')),
  revise: list(
    'What to read or solve next, most useful first.',
    object({ topic: words('Its name.'), why: words('One sentence.'), link: words('The path from <material> that fits best. Empty if none fits.') }),
  ),
})
type Complete = Of<typeof reportSchema>
/** Older reports don't have `work`. */
export type Report = Omit<Complete, 'work'> & Partial<Pick<Complete, 'work'>>

export const SCORES = { correctness: 'Technical correctness', depth: 'Depth', problemSolving: 'Problem solving', communication: 'Communication' } as const

/** Everything in this app that a report can send you to. */
export const material = [
  ...lessons.map((l) => ({ path: `/learn/${l.slug}`, title: l.topic })),
  ...missions.map((m) => ({ path: `/missions/${m.slug}`, title: m.title, about: m.concepts.join(', ') })),
  ...assignments.map((a) => ({ path: `/react/${a.slug}`, title: a.title, about: a.concepts.join(', ') })),
]

const REPORTER = `You assess practice interviews of frontend engineers. You read the transcript and write the report for the candidate. They decide with it what to learn next, so it must be true and precise.

The transcript shows everything that the interviewer had:
- <clock> is the time. <editor>, <board>, <file> and <preview> show the shared screen whenever it changed: a text editor, a whiteboard with one line for each thing, and the files and the output of an app. <deleted> holds lines that the candidate wrote and took back.
- <quiet> means that nobody talked. The candidate was working, or thinking, and it holds what they said to themselves. If the interviewer answers with …, they said nothing.
- <pause> is the silence after which the words of the candidate went out by themselves.
- The interviewer writes and draws, too: <task>, <editor>, <board>, and lines of the board that end with (yours). That is not the work of the candidate.

How you judge:
- Judge against the given level, as an interviewer at a good product company would. The questions are difficult on purpose, so a good answer may be incomplete.
- Use only the transcript, and refer to what they said, wrote and drew. What never came up does not count against them.
- Give credit only for what the candidate said, wrote or drew. A number or an idea that the interviewer brought up is not their merit. Before you praise something, find the line where they said it.
- Don't soften a weak answer, and don't search for faults in a strong one.
- Read their code and their drawing as closely as their words. Name the exact line, box or missing arrow. Check whether the code would work, and follow the data through the drawing, there and back.
- A hint is fine, but say it where they needed one.
- <job> is the job that they want, if they gave one. Say in the summary whether this call would take them to the next round there. What the job asks for and the call showed as weak belongs into \`improve\`.
- If they could not back up a claim from their résumé, name it. A real interviewer will ask about it, too.
- Software wrote down the answers and misheard technical words. Judge what they meant. Ignore spelling, grammar and filler words. For communication, judge whether they answered the question that was asked, in an order one can follow, and whether they thought out loud and checked their assumptions.
- Name a gap precisely: "did not see that a new arrow function on every render defeats memo", not "should study performance".
- Write to them as "you", in simple words and short sentences. Use **bold** and \`code\` where it helps, and no other formatting.

Scores: 1 no useful answer, 2 below the level, 3 close to the level with clear gaps, 4 at the level, 5 above the level.`

export function reportQuestion({ provider, topic, level, minutes, used, messages, sketch, job }: Interview): Question {
  const words = `Round: ${topic}
Level: ${level}. ${LEVELS[level]}
Time: ${minutesOf(used)} of ${minutes} minutes${minutesOf(used) < minutes / 2 ? '. The call ended early, so begin the summary with how little it can show.' : ''}
${job ? `\n<job>\n${job}\n</job>\n` : ''}
<transcript>
${messages.slice(1).map((m) => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${textsOf(m).join('\n')}`).join('\n\n')}
</transcript>

<material>
${material.map((m) => `${m.path}: ${m.title}${'about' in m ? ` (${m.about})` : ''}`).join('\n')}
</material>`
  // The board as it was at the end, if something on it was drawn by hand.
  return { provider, task: 'report', system: REPORTER, schema: reportSchema, messages: [{ role: 'user', content: [text(words), ...(sketch ? [picture(sketch)] : [])] }] }
}
