// @vitest-environment jsdom
// @ts-expect-error A library without types.
import { JSDOM } from 'jsdom'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { format } from '@/lab/frame/harness'
import { play } from '@/lab/frame/play'
import { compile, show } from '@/lab/frame/sandbox'
import { stopTimers } from '@/lab/frame/stop-timers'
import { outputOf } from '@/lib/output'
import { tracks } from '@/lib/registry'
import { isGiven, NOTHING, ON, parseOutput, type Prints } from './load'

const puzzles = (await Promise.all(Object.keys(tracks).map(async (track) => parseOutput((await outputOf(track)?.()) ?? '')))).flat()
const prints = puzzles.filter((puzzle): puzzle is Prints => 'lines' in puzzle)
const apps = prints.filter(({ files }) => !('script.js' in files))
const scripts = prints.filter(({ files }) => 'script.js' in files)
const named = (list: Prints[]) => list.map((puzzle) => [puzzle.q, puzzle] as const)

test('every question can be answered, and says why', () => {
  for (const { q, more, why, ...puzzle } of puzzles) {
    expect(why.length, q).toBeGreaterThan(150)
    expect(`${more.title} ${more.to}`, q).toMatch(/^\S.* (\/|https:\/\/)\S+$/)
    // The page around it says where it belongs.
    expect(why, q).not.toContain('[[')
    if ('lines' in puzzle) {
      expect(puzzle.lines.some((line) => !isGiven(line)), q).toBe(true)
      expect(puzzle.choices.length, q).toBeGreaterThan(1)
    } else {
      const captions = puzzle.looks.map(({ say }) => say)
      expect(captions.length, q).toBeGreaterThan(1)
      expect(new Set(captions).size, q).toBe(captions.length)
      expect(puzzle.proof, q).not.toBe('')
    }
  }
})

/** The first sentence of an error is enough, and `…` means that it goes on like this. */
function compare(logs: string[], { lines }: Prints) {
  const said = lines.filter((line) => line !== NOTHING)
  const seen = logs.map((line) => (line.startsWith('Uncaught') ? line.split('. ')[0]! : line))
  expect(said.at(-1) === ON ? [...seen.slice(0, said.length - 1), ON] : seen).toEqual(said)
}

stopTimers()

describe('the console says what the file says', () => {
  let logs: string[] = []
  const log = (line: string) => void logs.push(line)
  const print = (...values: unknown[]) => log(values.map((value) => (typeof value === 'string' ? value : format(value))).join(' '))
  const caught = (event: ErrorEvent) => {
    event.preventDefault()
    log(`Uncaught ${event.error}`)
  }
  beforeAll(() => {
    // As Chrome prints them.
    process.removeAllListeners('unhandledRejection').on('unhandledRejection', (error) => log(`Uncaught (in promise) ${error}`))
    window.addEventListener('error', caught)
    console.log = print
    console.error = console.warn = () => {}
  })

  /** React works in tasks of its own. */
  async function settle() {
    for (let i = 0; i < 20; i++) await new Promise((done) => setImmediate(done))
  }
  /** A fallback stays for 300 ms, and React measures them with the real clock. */
  const realTimeout = setTimeout
  const fallback = () => new Promise((done) => realTimeout(done, 320))

  test.each(named(apps))('%s', async (_, puzzle) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
    show(compile({ 'App.tsx': 'export default () => null' }))
    logs = []
    await play(puzzle.files, puzzle.lines.filter((line) => line !== ON && isGiven(line)), log, {
      settle,
      async wait(ms) {
        // In small steps, because React works between two timers.
        for (let i = 0; i < ms / 100; i++) {
          await vi.advanceTimersByTimeAsync(100)
          await settle()
        }
        if (puzzle.files['App.tsx']?.includes('Suspense')) await fallback()
      },
    })
    compare(logs, puzzle)
    vi.clearAllTimers()
  })

  test.each(named(scripts))('%s', async (_, puzzle) => {
    logs = []
    // A page of its own for each script, because `var` and functions stay there for ever.
    const { window: page } = new JSDOM('', { runScripts: 'dangerously' })
    Object.assign(page.console, { log: print })
    // Every browser has it, jsdom does not.
    Object.assign(page, { structuredClone })
    page.addEventListener('error', caught)
    page.document.head.append(Object.assign(page.document.createElement('script'), { textContent: puzzle.files['script.js'] }))
    await vi.waitFor(() => compare(logs, puzzle))
    // And nothing else comes.
    await new Promise((done) => realTimeout(done, 50))
    page.close()
    compare(logs, puzzle)
  })
})
