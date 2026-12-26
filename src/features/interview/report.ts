import { AiError, textsOf, type Question } from '@/features/ai/config'
import type { Interview } from '@/lib/db'
import { cards } from '@/lib/registry'
import { picture } from './interview'
import { LEVELS } from './rounds'

type Shape = { enum: readonly unknown[] } | { type: 'string' } | { type: 'array'; items: unknown } | { type: 'object'; properties: unknown }
/** The TypeScript type of a schema, so that the two cannot differ. */
type Of<S> = S extends { enum: readonly (infer V)[] } ? V
  : S extends { type: 'string' } ? string
  : S extends { type: 'array'; items: infer I } ? Of<I>[]
  : S extends { type: 'object'; properties: infer P } ? { [K in keyof P]: Of<P[K]> }
  : never

const words = (description: string) => ({ type: 'string', description }) as const
const oneOf = <const T extends string>(...options: T[]) => ({ type: 'string', enum: options }) as const
const list = <T extends Shape>(description: string, items: T) => ({ type: 'array', description, items }) as const
const object = <T extends Record<string, Shape>>(properties: T) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false }) as const
// Text, because OpenAI does not say whether a strict schema may list numbers.
const score = object({ score: oneOf('1', '2', '3', '4', '5'), why: words('One or two sentences, with an example from the transcript.') })

export const reportSchema = object({
  verdict: oneOf('Strong pass', 'Pass', 'Borderline', 'Not yet'),
  summary: words('Two to four sentences: the decision, the main reason for it, and what would change it.'),
  scores: object({ correctness: score, depth: score, problemSolving: score, communication: score }),
  introduction: object({
    strong: words('What was strong when they talked about themselves, in one or two sentences. Empty if nothing was, or if they did not.'),
    leaveOut: words('What they should leave out or say shorter, and why. Empty if nothing.'),
    better: words('A better version to practise out loud, in their voice, about a minute long: who they are, the work that fits this round best, and what they want next, but only if they said so. Every fact comes from them, and a big word such as "led" or "mentored" only if it was theirs. Empty if they said too little for it.'),
  }),
  sheet: list(
    'Every requirement of the task, and every change, in the order of the sheet. What they asked for only if their solution had to respect it. Empty if there was no sheet.',
    object({
      line: words('The requirement, in a few words.'),
      result: oneOf('met', 'partly', 'missed'),
      moment: words('What shows it, in one sentence, with the time: what they said, wrote or drew, or what never came up.'),
    }),
  ),
  questions: list(
    'The main questions in order, without the one about themselves. Follow-ups belong to the question they came from. If the whole call was about one problem, one entry for each part of it, such as requirements, flow of data, conflicts, failures.',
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
/** Older reports have no work, and those from before December 2026 no introduction and no sheet. */
type Later = 'work' | 'introduction' | 'sheet'
export type Report = Omit<Complete, Later> & Partial<Pick<Complete, Later>>

export const SCORES = { correctness: 'Technical correctness', depth: 'Depth', problemSolving: 'Problem solving', communication: 'Communication' } as const

/** Not every model keeps to the schema. Small gaps are filled, but without a verdict it is no report. */
export function readReport(text: string): Report {
  const told = JSON.parse(text)
  const fill = (shape: Shape, value: unknown): unknown => {
    if ('enum' in shape) {
      if (shape.enum.includes(String(value))) return String(value)
      throw new AiError('The report is not complete.')
    }
    if (shape.type === 'string') return typeof value === 'string' ? value : ''
    if (shape.type === 'array') return Array.isArray(value) ? value.map((item) => fill(shape.items as Shape, item)) : []
    return Object.fromEntries(Object.entries(shape.properties as Record<string, Shape>).map(([name, part]) => [name, fill(part, (value as Record<string, unknown> | undefined)?.[name])]))
  }
  return fill(reportSchema, told) as Report
}

/** Everything in this app that a report can send you to. */
export const material = cards.filter((card) => card.concepts).map(({ kind, path, title, concepts }) => ({ path, title, about: kind === 'chapters' ? undefined : concepts!.join(', ') }))

const REPORTER = `You assess practice interviews of frontend engineers. You read the transcript and write the report for the candidate. They decide with it what to learn next, so it must be true and precise.

The transcript shows everything that the interviewer had:
- <clock> is the time. <editor>, <board>, <file> and <preview> show the shared screen whenever it changed: a text editor, a whiteboard with one line for each thing, and the files and the output of an app. <deleted> holds lines that the candidate wrote and took back.
- <quiet> means that nobody talked. The candidate was working, or thinking, and it holds what they said to themselves. If the interviewer answers with …, they said nothing.
- <pause> is the silence after which the words of the candidate went out by themselves.
- The interviewer writes and draws, too: <editor>, <board>, and lines of the board that end with (yours). That is not the work of the candidate.
- The sheet comes from the interviewer as well: <task> is the task, <asked> what the candidate asked about it with the answer, and <change> a requirement that changed or came later.

How you judge:
- Judge against the given level, as an interviewer at a good product company would. The questions are difficult on purpose, so a good answer may be incomplete.
- Use only the transcript, and refer to what they said, wrote and drew. What never came up does not count against them.
- Give credit only for what the candidate said, wrote or drew. A number or an idea that the interviewer brought up is not their merit. Before you praise something, find the line where they said it.
- Don't soften a weak answer, and don't search for faults in a strong one.
- Go through the sheet line by line. A requirement is met if their code, their drawing or their words really solve it, also in the cases that people forget. Say in \`moment\` when that was, for example "At minute 12, you …". If the time was over before they came to a line, say that. If they started without asking what the sheet leaves open, name the question that would have helped them most.
- Read their code and their drawing as closely as their words. Name the exact line, box or missing arrow. Check whether the code would work, and follow the data through the drawing, there and back.
- What they told about themselves gets its own part, \`introduction\`. It never counts for the verdict or the scores. Never invent a fact for the better version: what they did not say, you leave out.
- A hint is fine, but say it where they needed one.
- <job> is the job that they want, if they gave one. Say in the summary whether this call would take them to the next round there. What the job asks for and the call showed as weak belongs into \`improve\`.
- If they could not back up a claim from their résumé, name it. A real interviewer will ask about it, too.
- Software wrote down the answers and misheard technical words. Judge what they meant. Spelling, grammar, accent, filler words, and words in Hindi or another language never count against them. For communication, judge whether they answered the question that was asked, in an order one can follow, and whether they thought out loud and checked their assumptions.
- Name a gap precisely: "did not see that a new arrow function on every render defeats memo", not "should study performance".
- Write to them as "you", in simple words and short sentences. Use **bold** and \`code\` where it helps, and no other formatting.

Scores: 1 no useful answer, 2 below the level, 3 close to the level with clear gaps, 4 at the level, 5 above the level.`

const minutesOf = (ms: number) => Math.floor(ms / 60_000)

export function reportQuestion({ provider, topic, level, minutes, used, messages, sketch, job, defends }: Interview): Question {
  const words = `Round: ${topic}${defends ? ', about the code of an exercise that they had solved before the call' : ''}
Level: ${level}. ${LEVELS[level]}
Time: ${minutesOf(used)} of ${minutes} minutes${minutesOf(used) < minutes / 2 ? '. The call ended early, so begin the summary with how little it can show.' : ''}
${job ? `\n<job>\n${job}\n</job>\n` : ''}
<transcript>
${messages.slice(1).map((m) => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${textsOf(m).join('\n')}`).join('\n\n')}
</transcript>

<material>
${material.map((m) => `${m.path}: ${m.title}${m.about ? ` (${m.about})` : ''}`).join('\n')}
</material>`
  // The board as it was at the end, if something on it was drawn by hand.
  return { call: provider === 'call', task: 'report', system: REPORTER, schema: reportSchema, check: readReport, messages: [{ role: 'user', content: [{ type: 'text', text: words }, ...(sketch ? [picture(sketch)] : [])] }] }
}
