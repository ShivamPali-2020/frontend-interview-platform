import { COLUMNS, ROWS, start } from './data'

// TODO: results instead of formulas, and editing
export function Sheet() {
  return (
    <div role="grid" aria-label="Sheet" className="inline-block rounded border border-gray-300">
      {Array.from({ length: ROWS }, (_, row) => (
        <div key={row} role="row" className="flex">
          {COLUMNS.map((column) => (
            <div key={column} role="gridcell" aria-label={`${column}${row + 1}`} className="h-9 w-32 border border-gray-200 px-2 py-1">
              {start[`${column}${row + 1}`]}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
