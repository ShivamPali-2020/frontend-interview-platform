/** Asks the bank. The right code is 428913. */
export async function verify(code: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  return code === '428913'
}

/** Sends another SMS with a new code. Every one of them costs money. */
export async function sendCode(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
}

/** So many seconds pass until somebody may ask for the next code. */
export const PAUSE = 30
