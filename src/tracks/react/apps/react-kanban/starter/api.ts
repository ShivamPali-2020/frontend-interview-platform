/** Saves where a card is now. Slow, and one of four moves fails. */
export async function moveCard(id: string, column: string, index: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 900))
  if (Math.random() < 0.25) throw new Error(`Could not move ${id} to ${column}, ${index}`)
}
