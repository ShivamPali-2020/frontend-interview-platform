import type { Card } from './data'

export type Place = { column: string; index: number }

export const cardsIn = (cards: Card[], column: string) => cards.filter((card) => card.column === column)

export function placeOf(cards: Card[], id: string): Place {
  const { column } = cards.find((card) => card.id === id)!
  return { column, index: cardsIn(cards, column).findIndex((card) => card.id === id) }
}

/** Takes the card out first. Afterwards, `index` means the place among all others. */
export function put(cards: Card[], id: string, { column, index }: Place): Card[] {
  const card = cards.find((other) => other.id === id)!
  const others = cards.filter((other) => other.id !== id)
  const next = cardsIn(others, column)[index]
  return others.toSpliced(next ? others.indexOf(next) : others.length, 0, { ...card, column })
}
