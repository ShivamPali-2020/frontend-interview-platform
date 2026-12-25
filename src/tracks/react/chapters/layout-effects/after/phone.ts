/** Your computer is too fast to see the problem. This makes a render as slow as on an old phone. */
export function slowPhone() {
  const end = performance.now() + 120
  while (performance.now() < end) {
    // busy
  }
}
