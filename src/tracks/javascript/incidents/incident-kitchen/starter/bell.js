/** Rings for an order. This bell makes no sound. It shows for whom it rings, and moves. */
export function ring(id) {
  const bell = document.getElementById('bell')
  bell.textContent = `🔔 Order ${id}`
  bell.animate?.([{ rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], { duration: 260, iterations: 2 })
}
