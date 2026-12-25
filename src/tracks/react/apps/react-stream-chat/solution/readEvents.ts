/** Gives out the texts of the events, one after the other. Fails if the stream ends before its last event. */
export async function* readEvents(stream: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let rest = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) throw new Error('The stream has ended too early')
      // `stream: true` keeps half a letter for the next piece.
      const lines = (rest + decoder.decode(value, { stream: true })).split('\n')
      // The last line has no end yet.
      rest = lines.pop()!
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6).trimEnd()
        if (data === '[DONE]') return
        yield (JSON.parse(data) as { text: string }).text
      }
    }
  } finally {
    // The rest of the stream has no reader any more. An error of it is no news.
    reader.cancel().catch(() => {})
  }
}
