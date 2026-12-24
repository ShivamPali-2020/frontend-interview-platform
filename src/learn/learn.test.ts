// @vitest-environment jsdom
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { lessons, loadLab, parts } from '.'
import { docs as docSections } from './docs'
import { missions } from '../missions'
import { assignments } from '../react-lab'
import { check, compile, show } from '../react-lab/sandbox'
import { stopTimers } from '../react-lab/stop-timers'

beforeAll(() => {
  // Broken examples ignore promises and log warnings on purpose.
  process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
  console.error = console.warn = console.log = () => {}
})
stopTimers()

test('chapters are in order and their data fits together', () => {
  expect(lessons.map((l) => l.order)).toEqual(lessons.map((_, i) => i + 1))
  expect(lessons.map((l) => l.part)).toEqual(lessons.map((l) => l.part).toSorted())
  expect(new Set(lessons.map((l) => l.part)).size).toBe(parts.length)

  // Answers are saved by question text.
  const questions = lessons.flatMap((l) => l.questions.map((q) => q.q))
  expect(questions.filter((q, i) => questions.indexOf(q) !== i)).toEqual([])

  const pages = docSections.flatMap((s) => s.pages.map((p) => p.path))
  expect(pages.filter((p, i) => pages.indexOf(p) !== i)).toEqual([])

  const cases = [...missions, ...assignments].map((c) => c.slug)
  for (const { slug, predict, practice, visual, docs } of lessons) {
    expect(docs.filter((d) => !pages.includes(d.split('#')[0]!)), slug).toEqual([])
    expect(predict.options[predict.answer], slug).toBeTruthy()
    expect(practice.filter((p) => !cases.includes(p)), slug).toEqual([])
    if (visual.kind === 'steps') {
      for (const { at } of visual.frames) {
        expect(at.length, slug).toBe(visual.lanes.length)
        const items = at.flat().map((item) => item.replace(/^[!+]/, ''))
        expect(items.filter((item, i) => items.indexOf(item) !== i), slug).toEqual([])
      }
    }
    if (visual.kind === 'tree') {
      const names = visual.nodes.map(([name]) => name)
      const used = [...visual.nodes.flatMap(([, parent]) => parent ?? []), ...visual.events.flatMap((e) => [...e.renders, ...(e.state ? [e.state] : [])])]
      expect(used.filter((name) => !names.includes(name)), slug).toEqual([])
    }
    if (visual.kind === 'folders') {
      const files = visual.layouts.map((l) => l.paths.map((p) => p.split('/').at(-1)))
      for (const file of visual.changed) for (const layout of files) expect(layout, slug).toContain(file)
    }
  }
})

describe.each(lessons)('$slug', ({ slug, topic, intro, steps }) => {
  test('teaches in the same order, with examples that run', async () => {
    expect(topic && intro).toBeTruthy()
    // Concept, goals, the way without React, the way with it. At the end: errors, terms, exercises.
    const titles = steps.map((step) => step.title)
    expect(titles.slice(0, 2)).toEqual(['The concept', 'What you will learn'])
    expect(titles[2]).toMatch(/^(In plain JavaScript|Without )/)
    expect(titles[3]).toMatch(/^How .+ solves? it$/)
    expect(titles.slice(-4)).toEqual(['When it goes wrong', 'Words to know', 'Try it yourself', 'Recap'])
    expect(new Set(titles).size).toBe(titles.length)

    const blocks = steps.flatMap((step) => step.blocks).filter((b) => typeof b === 'object')
    expect(blocks.filter((b) => 'picture' in b).length).toBe(1)
    const examples = blocks.filter((b) => 'run' in b)
    expect(examples.map((e) => e.file)).toContain('App.tsx')
    expect(examples[0]!.file).toBe('index.js')
    // Moves the clock, so that delayed code runs while its own page is still there.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
    for (const { run, file } of examples) {
      show(compile({ [file]: run }))
      await vi.advanceTimersByTimeAsync(5000)
      expect(document.body.textContent).not.toBe('')
      vi.clearAllTimers()
    }
  })

  test('both versions run, and only the fix passes', async () => {
    const { before, after, check: tests } = await loadLab(slug)
    for (const files of [before, after]) {
      const { 'tests.js': own, ...code } = files
      show(compile(code))
      if (!own && !tests) continue
      const checks = await check(code, own ?? tests!, 2)
      const failed = checks.filter((c) => !c.pass)
      if (files === after) expect(failed).toEqual([])
      else expect(failed.length).toBeGreaterThan(0)
    }
  }, 30_000)
})
