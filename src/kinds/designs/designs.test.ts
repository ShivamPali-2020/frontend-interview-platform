// @vitest-environment jsdom
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { marksOf } from '@/features/interview/board'
import { compile, show } from '@/lab/frame/sandbox'
import { stopTimers } from '@/lab/frame/stop-timers'
import { cardOf, cardsOf } from '@/lib/registry'
import { firstPart, mine } from '../../../build/parts'
import { answers, strokesOf, wordsOf } from './board'
import { videoOf } from './Learn'
import { loadDesign, loadSimulator } from './load'
import { startOf, type AnySettings } from './simulation'

const designs = cardsOf('designs')
const concepts = cardsOf('concepts')

beforeAll(() => {
  // Broken examples ignore promises and log warnings on purpose.
  process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
  console.error = console.warn = console.log = () => {}
  // jsdom cannot paint. With a pen that does nothing, an example with a canvas runs anyway.
  HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: () => () => {}, set: () => true })) as never
})
stopTimers()

test.runIf(firstPart)('the designs stand in a row', () => {
  for (const all of [designs, concepts]) expect(all.map(({ order }) => order)).toEqual(all.map((_, i) => i + 1))
})

describe.each(mine([...concepts, ...designs]))('$slug', (card) => {
  test('teaches in the same order, with examples that run', async () => {
    const { markdown, lesson: { topic, intro, steps } } = await loadDesign(card)
    expect(topic && intro).toBeTruthy()
    // The stops of a design interview. The first design explains them, and the others follow them.
    if (card.stops!.includes('Build')) expect(steps.map(({ title }) => title.replace(/:.+/, '')).join()).toMatch(/^The call,Ask,Count,Draw,Follow(,Dig)+,Break,Close,Words to know,Say it in one minute$/)
    if (card.kind === 'concepts') expect(steps.map(({ title }) => title.replace(/:.+/, '')).join()).toMatch(/^What goes wrong,The idea(,How it works)+,Choose,Words to know,Say it in one minute$/)
    // Only `code`, **bold** and [[links]] work in a lesson.
    expect(/(?<![*\w])\*(?!\*)\S/.exec(markdown.replace(/^```[^]*?^```|`[^`\n]*`/gm, ''))?.[0]).toBe(undefined)
    const links = [...markdown.matchAll(/\[\[([\w-]+)\]\]/g)]
    expect(links.filter(([, to]) => !cardOf(to)).map(([link]) => link)).toEqual([])

    const blocks = steps.flatMap((step) => step.blocks).filter((block) => typeof block === 'object')
    expect(blocks.filter((block) => 'picture' in block).length).toBe(1)
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
    for (const { run, file } of blocks.filter((block) => 'run' in block)) {
      show(compile({ [file]: run }))
      await vi.advanceTimersByTimeAsync(5000)
      expect(document.body.textContent).not.toBe('')
      vi.clearAllTimers()
    }
    vi.useRealTimers()
  })

  test('the picture, the checklist and the videos fit together', async () => {
    const { plan, drawing, questions, videos, sources } = await loadDesign(card)
    const names = plan.boxes.map(({ id }) => id)
    expect(plan.wires.flatMap(([from, to]) => [from, to]).filter((name) => !names.includes(name))).toEqual([])
    for (const { label, x, y, w = 110 } of plan.boxes) expect(x >= 0 && y >= 0 && x + w <= plan.width && y + 58 <= plan.height, `${label} is inside of the picture`).toBe(true)
    // The strong board answers every question, and the whiteboard can draw all of it.
    expect(drawing?.checklist.filter(({ words }) => !answers(words, wordsOf(plan))).map(({ ask }) => ask) ?? []).toEqual([])
    expect(marksOf(strokesOf(plan)).length).toBe(plan.boxes.length + plan.wires.length + (plan.notes?.length ?? 0))
    if (card.kind === 'concepts') expect([questions.length, sources!.every(([title, address]) => title && address.startsWith('https://'))]).toEqual([3, true])
    else expect(questions.length).toBeGreaterThan(4)
    expect(videos.length && videos.filter((id) => !videoOf(id))).toEqual([])
  })

  test('the simulator works with every knob at its ends', async () => {
    const { simulation: { knobs, run, meters, moments, clock }, Stage } = await loadSimulator(card)
    const start = startOf(knobs)
    const turned = Object.entries(knobs).flatMap(([name, knob]) =>
      ('options' in knob ? Object.keys(knob.options) : 'from' in knob ? [knob.from, knob.to] : [true, false]).map((value): AnySettings => ({ ...start, [name]: value })))
    for (const settings of [start, ...turned]) {
      const it = run(settings)
      const about = JSON.stringify(settings)
      // A run may hold functions, and two of them are never equal.
      expect(JSON.stringify(run(settings)), `${about} again`).toBe(JSON.stringify(it))
      expect(it.end > 0 && Number.isFinite(it.end), about).toBe(true)
      const times = [0, ...(moments?.(it) ?? []).map(({ at }) => at), it.end]
      expect(times, about).toEqual(times.toSorted((a, b) => a - b))
      for (const share of [0, 0.02, 0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
        const t = it.end * share
        for (const { label, at, show = String } of meters) expect(Number.isFinite(at(it, t)) && show(at(it, t)), `${label} with ${about}`).toBeTruthy()
        const words = `${clock(t)}${renderToStaticMarkup(createElement('svg', null, createElement(Stage, { run: it, t, settings })))}`
        expect(/NaN|undefined|Infinity|null|\[object/.exec(words), `the stage with ${about}`).toBe(null)
      }
    }
  })
})
