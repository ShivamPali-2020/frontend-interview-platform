type Options = { city: string; retry: boolean }

let callers = 0

/** Opens a line to a kitchen. The kitchen is polite and greets everybody who calls. */
export function connect({ city }: Options, onMessage: (message: string) => void) {
  const caller = ++callers
  console.log(`line ${caller} to ${city}: opened`)
  const hello = setTimeout(() => onMessage(`${city}: Namaste! You are caller ${caller} today.`), 600)
  return {
    close() {
      console.log(`line ${caller} to ${city}: closed`)
      clearTimeout(hello)
    },
  }
}
