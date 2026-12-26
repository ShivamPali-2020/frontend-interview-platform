/** Two files. `work` is how long it takes to compare one row with all pupils of the school, in milliseconds. */
export const files = {
  'pupils-2024.csv': { rows: 1500, work: 1 },
  'whole-district.csv': { rows: 20_000, work: 0 },
}

export const rowsOf = (name) => Array.from({ length: files[name].rows }, (_, i) => ({ name: `Pupil ${i + 1}`, work: files[name].work }))

/** Compares a row with all pupils of the school. That is pure computing, without a server. */
export async function check(row) {
  const end = performance.now() + row.work
  while (performance.now() < end);
  return row
}
