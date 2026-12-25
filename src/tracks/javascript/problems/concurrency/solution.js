function runPool(tasks, limit, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)

    const results = new Array(tasks.length)
    let next = 0

    async function worker() {
      while (next < tasks.length && !signal?.aborted) {
        const index = next++
        try {
          results[index] = { status: 'fulfilled', value: await tasks[index](signal) }
        } catch (reason) {
          results[index] = { status: 'rejected', reason }
        }
      }
    }

    // Reject here instead of in the workers, because a running task may ignore the signal.
    const onAbort = () => reject(signal.reason)
    signal?.addEventListener('abort', onAbort, { once: true })

    const workers = Array.from({ length: Math.min(limit, tasks.length) }, worker)
    Promise.all(workers).then(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve(results)
    })
  })
}
