import { afterAll, describe, expect, test } from 'vitest'
import { outputOf } from '@/lib/output'
import { tracks } from '@/lib/registry'
import { startChrome } from '../../../build/chrome'
import { parseOutput, type Draws } from './load'
import { HIGH, pageOf, WIDE } from './page'

const puzzles = (await Promise.all(Object.keys(tracks).map(async (track) => parseOutput((await outputOf(track)?.()) ?? '')))).flat()
const draws = puzzles.filter((puzzle): puzzle is Draws => 'looks' in puzzle)
const chrome = await startChrome()
afterAll(() => chrome?.close())

describe.skipIf(!chrome)('in a real Chrome', () => {
  test.each(draws.map((puzzle) => [puzzle.q, puzzle] as const))('%s', async (_, { files, looks, right, proof }) => {
    const page = await chrome!.open({ width: WIDE, height: HIGH })
    const pictures = new Set<string>()
    for (const { say, css } of looks) {
      const isTrue = await page.evaluate(([files, proof]) => {
        window.lab.show(files)
        const { box, look, onTop } = window.lab.measure
        return new Function('box', 'look', 'onTop', `return ${proof}`)(box, look, onTop) as unknown
      }, [pageOf(files, css), proof] as const)
      expect(isTrue, say).toBe(say === right)
      pictures.add((await page.screenshot()).toString('base64'))
    }
    // Nobody has to guess between two pictures that look the same.
    expect(pictures.size).toBe(looks.length)
    await page.close()
  })
})
