/** Saves the quantity of one product. Slow, and one in four requests fails. */
export async function updateQuantity(id: string, quantity: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 900))
  if (Math.random() < 0.25) throw new Error(`Could not save ${quantity} × ${id}`)
}
