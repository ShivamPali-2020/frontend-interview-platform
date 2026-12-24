function takeLatest(fn) {
  let current // the controller of the newest unfinished call

  function run(...args) {
    current?.abort()
    const controller = new AbortController()
    const { signal } = controller
    current = controller

    return new Promise((resolve, reject) => {
      // Settle from the signal, so a fn that ignores it cannot keep callers waiting.
      signal.addEventListener('abort', () => resolve({ status: 'stale' }), { once: true })

      const finish = (settle) => (result) => {
        if (signal.aborted) return
        current = undefined
        settle(result)
      }
      const work = (async () => fn(...args, signal))()
      work.then(finish((value) => resolve({ status: 'done', value })), finish(reject))
    })
  }

  run.cancel = () => {
    current?.abort()
    current = undefined
  }
  return run
}
