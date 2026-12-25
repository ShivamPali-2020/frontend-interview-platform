/** Opens a live line to a kitchen. Returns a function that hangs up. */
export function connect(city: string, onStatus: (status: string) => void) {
  console.log(`${city}: line opened`)
  let waiting = 8
  const timer = setInterval(() => {
    waiting = 4 + Math.floor(Math.random() * 9)
    onStatus(`${city}: ${waiting} orders waiting`)
  }, 700)
  return () => {
    console.log(`${city}: line closed`)
    clearInterval(timer)
  }
}
