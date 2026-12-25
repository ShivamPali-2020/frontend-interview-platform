/** A live connection to the kitchen. It costs the kitchen something, so nobody should keep one that they do not need. */
export function listen(onChange: (left: number) => void) {
  console.log('connected to the kitchen')
  let left = 40
  onChange(left)
  const timer = setInterval(() => {
    left = Math.max(0, left - 1)
    console.log(`${left} portions left`)
    onChange(left)
  }, 1000)
  return () => {
    clearInterval(timer)
    console.log('disconnected')
  }
}
