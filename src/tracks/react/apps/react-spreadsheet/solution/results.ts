import { calculate } from './formula'

export type Texts = Readonly<Record<string, string>>

/** Answers what a cell shows. Every formula is calculated once, when somebody asks for it first. */
export function resultsOf(texts: Texts) {
  const known = new Map<string, number | Error>()
  const onTheWay = new Set<string>()

  function valueOf(cell: string): number {
    const text = texts[cell]?.trim() ?? ''
    if (!text.startsWith('=')) {
      const value = Number(text)
      if (Number.isNaN(value)) throw new Error('#VALUE!')
      return value
    }
    if (!known.has(cell)) known.set(cell, attempt(cell, text))
    const result = known.get(cell)!
    if (result instanceof Error) throw result
    return result
  }

  function attempt(cell: string, formula: string) {
    // Somebody asks for a cell while it is being calculated: a circle.
    if (onTheWay.has(cell)) return new Error('#CYCLE!')
    onTheWay.add(cell)
    try {
      return calculate(formula, valueOf)
    } catch (error) {
      return error as Error
    } finally {
      onTheWay.delete(cell)
    }
  }

  return (cell: string) => {
    const text = texts[cell] ?? ''
    if (!text.trim().startsWith('=')) return text
    try {
      return String(Math.round(valueOf(cell) * 100) / 100)
    } catch (error) {
      return (error as Error).message
    }
  }
}

/** Every name of a cell moves down one row. `SUM(` has no number behind it, so it stays. */
export const oneRowDown = (text: string) => (text.startsWith('=') ? text.replace(/([A-Za-z])(\d+)/g, (_, column: string, row: string) => `${column}${Number(row) + 1}`) : text)
