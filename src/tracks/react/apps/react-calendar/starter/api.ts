/** Books all nights from the arrival to the departure. */
export async function book(arrival: string, departure: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  // Somebody is always faster on this weekend.
  if (arrival <= '2026-12-19' && departure > '2026-12-19') throw Object.assign(new Error('Taken'), { nights: ['2026-12-19'] })
}
