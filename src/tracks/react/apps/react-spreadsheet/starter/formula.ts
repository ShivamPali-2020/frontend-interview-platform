/** Its message is what a cell shows, such as "#DIV/0!". */
export class CellError extends Error {}

/**
 * Calculates a formula such as `=(A1+B2)*2` or `=SUM(A1:A5)`.
 * `valueOf` is asked for the number of every cell in it. If it fails, `calculate` fails with the same error.
 */
export function calculate(formula: string, valueOf: (cell: string) => number): number {
  const parts = formula.slice(1).toUpperCase().match(/\d+(\.\d+)?|SUM|[A-Z]\d+|[-+*/():]|\S/g) ?? []
  let at = 0
  const take = (part: string) => parts[at] === part && !!++at
  const need = (ok: unknown) => { if (!ok) throw new CellError('#ERROR!') }

  function sum(): number {
    let value = product()
    while (true) {
      if (take('+')) value += product()
      else if (take('-')) value -= product()
      else return value
    }
  }
  function product(): number {
    let value = single()
    while (true) {
      if (take('*')) value *= single()
      else if (take('/')) {
        const divisor = single()
        if (divisor === 0) throw new CellError('#DIV/0!')
        value /= divisor
      } else return value
    }
  }
  function single(): number {
    if (take('-')) return -single()
    if (take('(')) {
      const value = sum()
      need(take(')'))
      return value
    }
    if (take('SUM')) return range()
    const part = parts[at++] ?? ''
    if (/^[A-Z]\d+$/.test(part)) return valueOf(part)
    need(/^\d/.test(part))
    return Number(part)
  }
  function range(): number {
    need(take('('))
    const [from = '', colon, to = ''] = parts.slice(at, at + 3)
    need(colon === ':' && /^[A-Z]\d+$/.test(from) && /^[A-Z]\d+$/.test(to))
    at += 3
    need(take(')'))
    let total = 0
    for (let column = from.charCodeAt(0); column <= to.charCodeAt(0); column++) {
      for (let row = Number(from.slice(1)); row <= Number(to.slice(1)); row++) total += valueOf(String.fromCharCode(column) + row)
    }
    return total
  }

  const result = sum()
  need(at === parts.length)
  return result
}
