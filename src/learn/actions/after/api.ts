export async function placeOrder(address: string) {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  if (address === 'closed') throw new Error('The kitchen is closed')
}
