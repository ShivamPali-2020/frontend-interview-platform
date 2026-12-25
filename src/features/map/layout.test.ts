import { expect, test } from 'vitest'
import { cards } from '@/lib/registry'
import { layOut, NOTE } from './layout'

const rows = cards.map((card) => ({ ...card, label: 'New', started: false, open: false, done: false }))

test('every exercise has a place of its own inside its zone', () => {
  const { zones, width, height } = layOut(rows)
  const spots = zones.flatMap((zone) => zone.spots)
  expect(spots.map((spot) => spot.row.path).toSorted()).toEqual(cards.map((card) => card.path).toSorted())
  for (const zone of zones) {
    expect(zone.x + zone.width).toBeLessThanOrEqual(width)
    expect(zone.height).toBeLessThanOrEqual(height)
    for (const spot of zone.spots) {
      expect(spot.x, spot.row.path).toBeGreaterThanOrEqual(zone.x)
      expect(spot.x + NOTE.width, spot.row.path).toBeLessThanOrEqual(zone.x + zone.width)
      expect(spot.y + NOTE.height, spot.row.path).toBeLessThanOrEqual(zone.height)
    }
  }
  const overlap = spots.some((a, i) => spots.slice(i + 1).some((b) => Math.abs(a.x - b.x) < NOTE.width && Math.abs(a.y - b.y) < NOTE.height))
  expect(overlap).toBe(false)
})
