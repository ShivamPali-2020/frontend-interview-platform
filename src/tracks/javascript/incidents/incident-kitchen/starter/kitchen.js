/** How often the screen asks for the open orders, in milliseconds. */
export const REFRESH = 1000

const DISHES = ['Masala dosa', 'Paneer tikka', 'Lemon rice', 'Dal makhani', 'Idli', 'Biryani', 'Chole', 'Pav bhaji']
let calls = 0
let number = 0
let open = []

/**
 * The orders that nobody has cooked yet, the oldest one first. The numbers begin at 1 every morning.
 * So that you need not wait for that, a day in this kitchen has only eight orders.
 */
export function load() {
  if (calls++ % 3 === 0) {
    number = number === 8 ? 1 : number + 1
    open = [...open.slice(-3), { id: number, dish: DISHES[number - 1], table: 2 + ((number * 5) % 9), at: Date.now() }]
  }
  return open
}
