import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import state, { drawnBy } from './simulate'

proves(state, {
  friend: { word: 'url' },
  calm: { menu: 'near', cart: 'store' },
  right: { word: 'url', menu: 'near', cart: 'store', products: 'server' },
})

test('at the top, one letter draws everything, and next to the list it leaves the rest alone', () => {
  const [top, near] = (['page', 'near'] as const).map((word) => runWith(state, { word }).steps[1]!)
  expect(drawnBy(top!)).toBe(208)
  expect(near!.draws).not.toContain('Header')
})

test('a store does not help a friend, and an address does not save the cart', () => {
  const wrong = (turned: Parameters<typeof runWith<typeof state.knobs, ReturnType<typeof state.run>>>[1]) => runWith(state, turned).steps.filter((step) => step.wrong).map((step) => step.at)
  expect(wrong({ cart: 'store', products: 'server' })).toEqual([14, 19])
  expect(wrong({ word: 'url', products: 'server' })).toEqual([14])
})
