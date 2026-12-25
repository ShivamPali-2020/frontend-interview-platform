import { textsOf, type Message } from '@/features/ai/config'
import type { Files } from '@/lib/content'
import type { Interview } from '@/lib/db'
import { describe } from './board'
import { screenOf } from './rounds'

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
type Block = 'editor' | 'board' | 'task' | 'asked' | 'change'
const BLOCK = /<(editor|board|task|asked|change)>\n?([\s\S]*?)(?:<\/\1>|$)/g
/** What the interviewer wrote down or drew in this turn. */
export function given(message: Message) {
  const all: Partial<Record<Block, string>> = {}
  if (message.role !== 'assistant') return all
  for (const [, tag, content] of textsOf(message).join('').matchAll(BLOCK) as Iterable<[string, Block, string]>) {
    const text = content.trimEnd().replace(/^```\w*\n|\n?```$/g, '')
    all[tag] = all[tag] && tag !== 'task' ? `${all[tag]}\n${text}` : text
  }
  return all
}

/** The sheet next to your work: the task, what you asked about it, and what changed since then. */
export function sheetOf(messages: Message[]) {
  const all = messages.map(given)
  // Some models write the whole list again each time.
  const lines = (name: 'asked' | 'change') => [...new Set(all.flatMap((turn) => (turn[name] ?? '').split('\n').map((line) => line.replace(/^\s*[-*•]\s+/, '').trim()).filter(Boolean)))]
  return { task: all.findLast((turn) => turn.task)?.task, asked: lines('asked'), changes: lines('change') }
}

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

/** How every call begins. The app says hello for the interviewer, so nobody waits, and the first request is the one after your first words. */
export const opening = ({ minutes, ...shared }: Shared & Pick<Interview, 'minutes'>, hello: string): Message[] => [
  { role: 'user', content: [text('The candidate has joined the call.'), ...news({ ...shared, messages: [] }).map(([name, content]) => note(name, content)), clock(0, minutes)] },
  { role: 'assistant', content: [text(hello)] },
]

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
export const picture = (data: string) => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/png' as const, data } })

const isQuiet = (message?: Message) => message?.role === 'user' && textsOf(message)[0]!.startsWith('<quiet>')

/** What somebody said, without everything that comes along. */
export const spoken = (message: Message) => (message.role === 'assistant' ? speech(textsOf(message).join('')) : isQuiet(message) ? '' : textsOf(message)[0]!)

/** Everything that was said or shown. The first message only opens the call. An interviewer who says nothing to your words nods. */
export const turns = (messages: Message[]) =>
  messages
    .slice(1)
    .map((m, i) => {
      const shown = [...notesOf(m), ...Object.entries(given(m))].filter(([name]) => !['deleted', 'preview', 'asked'].includes(name))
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
