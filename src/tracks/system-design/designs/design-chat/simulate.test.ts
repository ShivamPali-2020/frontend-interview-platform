import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import chat, { MESSAGES, readBy } from './simulate'

const bad = { loss: 50, tunnel: 8 }
const atEnd = (turned: Parameters<typeof runWith<typeof chat.knobs, ReturnType<typeof chat.run>>>[1]) => {
  const run = runWith(chat, turned)
  return readBy(run, run.end).map(({ nth }) => nth + 1)
}

proves(chat, {
  silence: { tunnel: 8, line: 'open' },
  twice: { loss: 50, retry: true },
  safe: { ...bad, retry: true, numbers: true, line: 'open' },
})

test('numbers alone bring nothing back', () => {
  expect(atEnd({ ...bad, numbers: true }).length).toBeLessThan(MESSAGES.length)
})

test('sending again brings everything there at least once, with an open line and without', () => {
  for (const line of ['open', 'ask'] as const) for (const loss of [0, 20, 40, 60]) {
    expect(new Set(atEnd({ loss, tunnel: 8, line, retry: true })).size, `${line}, ${loss}`).toBe(MESSAGES.length)
    expect(atEnd({ loss, tunnel: 8, line, retry: true, numbers: true }), `${line}, ${loss}, with numbers`).toEqual([1, 2, 3, 4, 5])
  }
})

test('an open line is faster than asking every five seconds', () => {
  const [ask, open] = (['ask', 'open'] as const).map((line) => runWith(chat, { line }).patient.map(({ nth, at }) => at - MESSAGES[nth]!.at))
  expect(Math.max(...open!)).toBeLessThan(1)
  expect(Math.max(...ask!)).toBeGreaterThan(2)
})

test('once a tick is an answer, it never lies, and in the end every message has two', () => {
  for (const line of ['open', 'ask'] as const) {
    const { saved, delivered, server, patient } = runWith(chat, { ...bad, retry: true, numbers: true, line })
    for (const [nth] of MESSAGES.entries()) {
      expect(server.find((entry) => entry.nth === nth)!.at).toBeLessThan(saved[nth]!)
      expect(patient.find((entry) => entry.nth === nth)!.at).toBeLessThan(delivered[nth]!)
    }
  }
})
