import { expect, test } from 'vitest'
import { cards, cardsOf, kinds, tracks } from './registry'

const repeated = <T>(values: T[]) => values.filter((value, i) => values.indexOf(value) !== i)

test('slugs are unique, because progress is saved by them', () => {
  expect(repeated(cards.map((card) => card.slug))).toEqual([])
})

test('every exercise has a track, a kind, a title and a place in the order', () => {
  for (const card of cards) {
    expect(tracks[card.track], card.path).toBeTruthy()
    expect(kinds[card.kind], card.path).toBeTruthy()
    expect(card.title, card.path).toBeTruthy()
  }
  for (const track of Object.keys(tracks)) {
    for (const kind of Object.keys(kinds)) {
      const own = cardsOf(kind, track)
      expect(own.map((card) => card.order), `${track}/${kind}`).toEqual(own.map((_, i) => i + 1))
      expect(repeated(own.map((card) => card.title)), `${track}/${kind}`).toEqual([])
    }
  }
})

test('a card is small, so that the start stays fast', () => {
  for (const card of cards.filter((c) => c.kind !== 'videos')) expect(JSON.stringify(card).length, card.path).toBeLessThan(1000)
})
