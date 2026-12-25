const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
let stock = 12 // lives on the server

export async function fetchStock() {
  console.log('GET /stock')
  await wait(500)
  return stock
}

export async function placeOrder() {
  console.log('POST /orders')
  await wait(300)
  stock--
}
