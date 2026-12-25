/** Tells the doors about a card. They only want to know what is different. */
export async function saveCard(changes: { added: string[]; removed: string[] }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  console.log('Saved', changes)
}
