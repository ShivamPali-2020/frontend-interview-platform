function createUpload({ size, chunkSize, sendChunk, onProgress = () => {}, parallel = 1, retries = 0, completed = [] }) {
  const count = Math.ceil(size / chunkSize)
  const done = new Set(completed) // the only record of progress
  let session // an AbortController while chunks are being sent
  let outcome // { resolve, reject } of the promise returned by start
  let paused = false

  const range = (index) => [index * chunkSize, Math.min((index + 1) * chunkSize, size)]

  function sentBytes() {
    let bytes = 0
    for (const index of done) {
      const [from, to] = range(index)
      bytes += to - from
    }
    return bytes
  }

  async function sendWithRetries(index, signal) {
    for (let attempt = 0; ; attempt++) {
      try {
        return await sendChunk(index, ...range(index), signal)
      } catch (error) {
        if (signal.aborted || attempt >= retries) throw error
      }
    }
  }

  async function run() {
    const current = (session = new AbortController())
    const { signal } = current
    const missing = Array.from({ length: count }, (_, i) => i).filter((i) => !done.has(i))

    async function worker() {
      while (missing.length && !signal.aborted) {
        const index = missing.shift()
        await sendWithRetries(index, signal)
        if (signal.aborted) return // an answer for a session that has ended
        done.add(index)
        onProgress(sentBytes() / size)
      }
    }

    try {
      await Promise.all(Array.from({ length: parallel }, worker))
      if (!signal.aborted) outcome.resolve()
    } catch (error) {
      if (signal.aborted) return
      current.abort()
      outcome.reject(error)
    }
  }

  return {
    start() {
      paused = false
      return new Promise((resolve, reject) => {
        outcome = { resolve, reject }
        run()
      })
    },
    pause() {
      if (!session) return
      paused = true
      session.abort()
    },
    resume() {
      if (!paused) return
      paused = false
      run()
    },
  }
}
