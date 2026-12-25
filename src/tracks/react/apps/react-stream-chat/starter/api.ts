export type Message = { from: 'you' | 'assistant'; text: string }

const ANSWERS = [
  'The train to Pune leaves at 8:05 from platform 4. Be there ten minutes earlier, because the last carriages stop far behind the stairs.',
  'नमस्ते! In Jaipur I would stay near the old town. From there you can walk to the Hawa Mahal before breakfast, when it is still quiet 🌅.',
  'For two days in Hampi, one bag is enough. Take water, shoes in which you can climb, and something against the sun.',
]

/** Answers like a real model: slowly, and in pieces that end anywhere. A message with "break" makes it break off. */
export async function ask(messages: Message[], signal: AbortSignal): Promise<ReadableStream<Uint8Array>> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  signal.throwIfAborted()
  const answer = ANSWERS[Math.floor(messages.length / 2) % ANSWERS.length]!
  const events = answer.split(/(?<= )/).map((text) => `data: ${JSON.stringify({ text })}\n\n`)
  const bytes = new TextEncoder().encode([': hello\n\n', ...events, 'data: [DONE]\n\n'].join(''))
  const end = messages.at(-1)!.text.includes('break') ? bytes.length / 3 : bytes.length

  let sent = 0
  return new ReadableStream({
    async pull(stream) {
      await new Promise((resolve) => setTimeout(resolve, 60))
      if (signal.aborted) return stream.error(signal.reason)
      if (sent >= end) return stream.close()
      const size = 10 + Math.floor(Math.random() * 50)
      stream.enqueue(bytes.slice(sent, Math.min(sent + size, end)))
      sent += size
    },
  })
}
