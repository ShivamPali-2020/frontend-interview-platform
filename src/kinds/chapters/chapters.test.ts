// @vitest-environment jsdom
import { Component, createElement, useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { docs as docSections } from '@/features/docs/docs'
import { check, compile, show } from '@/lab/frame/sandbox'
import { stopTimers } from '@/lab/frame/stop-timers'
import { cardOf, cards, cardsOf, tracks } from '@/lib/registry'
import { firstPart, mine } from '../../../build/parts'
import { loadBrief, loadChapter } from './load'

const chapters = cardsOf('chapters')

beforeAll(() => {
  // Broken examples ignore promises and log warnings on purpose.
  process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
  console.error = console.warn = console.log = () => {}
})
stopTimers()

test.runIf(firstPart)('the data of the chapters fits together', async () => {
  const all = await Promise.all(chapters.map(loadChapter))
  for (const [track, { parts = [] }] of Object.entries(tracks)) {
    const own = await Promise.all(cardsOf('chapters', track).map(loadBrief))
    const places = parts.map((_, i) => own.filter((brief) => brief.part === i + 1).map((brief) => brief.order))
    expect(places.flat().length, track).toBe(own.length)
    for (const orders of places) expect(orders, track).toEqual(Array.from({ length: orders.length || 1 }, (_, i) => i + 1))
  }
  for (const { slug, markdown, steps: _, ...brief } of all) {
    const links = `${markdown}${JSON.stringify(brief)}`.matchAll(/\[\[([\w-]+)\]\]/g)
    expect([...links].filter(([, to]) => !cardOf(to)).map(([link]) => link), slug).toEqual([])
    // Questions are asked without the course around them.
    expect(JSON.stringify(brief.questions), slug).not.toContain('[[')
  }

  // Answers are saved by question text.
  const questions = all.flatMap((c) => c.questions.map((q) => q.q))
  expect(questions.filter((q, i) => questions.indexOf(q) !== i)).toEqual([])

  const pages = docSections.flatMap((s) => s.pages.map((p) => p.path))
  expect(pages.filter((p, i) => pages.indexOf(p) !== i)).toEqual([])

  for (const { slug, predict, practice, visual, docs } of all) {
    expect(docs.filter((d) => !pages.includes(d.split('#')[0]!)), slug).toEqual([])
    expect(predict.options[predict.answer], slug).toBeTruthy()
    expect(practice.filter((p) => !['problems', 'apps'].includes(cardOf(p)?.kind ?? '')), slug).toEqual([])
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

describe.each(mine(chapters))('$slug', (card) => {
  test('teaches in the same order, with examples that run', async () => {
    const { title, intro, steps } = await loadChapter(card)
    expect(title && intro).toBeTruthy()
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
    const { before, after, check: tests } = await loadChapter(card)
    for (const files of [before, after]) {
      const { 'tests.js': own, ...code } = files
      show(compile(code))
      if (!own && !tests) continue
      const checks = await check(code, own ?? tests, 2)
      const failed = checks.filter((c) => !c.pass)
      if (files === after) expect(failed).toEqual([])
      else expect(failed.length).toBeGreaterThan(0)
    }
  }, 30_000)
})

test.runIf(firstPart)('the picture of a life shows what React really does', async () => {
  const place = document.body.appendChild(document.createElement('div'))
  let calls: string[] = []
  let page = ''
  function call(name?: string) {
    if (place.textContent !== page) calls.push('the page changes')
    page = place.textContent!
    if (name) calls.push(name)
  }
  function hooks({ n }: { n: number }) {
    useState(() => call('useState(first)'))
    call('your function')
    useLayoutEffect(() => { call('useLayoutEffect'); return () => call('cleanup of useLayoutEffect') })
    useEffect(() => { call('useEffect'); return () => call('cleanup of useEffect') })
    return String(n)
  }
  class classes extends Component<{ n: number }> {
    constructor(props: { n: number }) { super(props); call('constructor()') }
    override componentDidMount() { call('componentDidMount()') }
    override componentDidUpdate() { call('componentDidUpdate()') }
    override componentWillUnmount() { call('componentWillUnmount()') }
    override render() { call('render()'); return String(this.props.n) }
  }

  const { visual } = await loadChapter(cardOf('lifecycle')!)
  if (visual.kind !== 'life') throw new Error('The chapter has another picture')
  for (const [column, Type] of Object.entries({ hooks, classes })) {
    const root = createRoot(place)
    const life = [createElement(Type, { n: 1 }), createElement(Type, { n: 2 }), null]
    for (const [i, { label, steps }] of visual.moments.entries()) {
      calls = []
      flushSync(() => root.render(life[i]))
      call()
      expect(steps.flatMap((step) => (step.page ? 'the page changes' : step[column as 'hooks' | 'classes'] ?? [])), `${label}, ${column}`).toEqual(calls)
    }
    root.unmount()
  }
})

test('no chapter is lost', () => {
  expect(chapters.length).toBe(cards.filter((c) => c.kind === 'chapters').length)
})
