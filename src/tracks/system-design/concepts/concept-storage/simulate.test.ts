import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import storage from './simulate'

proves(storage, {
  full: { photos: 'local' },
  safe: { ticket: 'cookie', text: 'idb', photos: 'idb' },
  all: { ticket: 'cookie', text: 'idb', photos: 'idb', server: true },
})

test('one photo fits into localStorage, and the second one does not', () => {
  const { steps } = runWith(storage, { photos: 'local' })
  expect(steps.filter(({ wrong }) => wrong === 'QuotaExceededError').map(({ name }) => name)).toEqual(['takes photo 2', 'takes photo 3'])
})

test('without the server, IndexedDB does not survive eight days in Safari either', () => {
  expect(runWith(storage, { ticket: 'cookie', text: 'idb', photos: 'idb' }).steps.at(-1)!.places).toEqual({ ticket: 'cookie' })
})
