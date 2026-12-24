function createTracker({ send, maxBatch, maxWait, maxQueue = Infinity }) {
  const queue = []
  let timer
  let sending // a promise for whether the running send succeeded
  let recovering = false // true while waiting to retry after a failure

  function trim() {
    if (queue.length > maxQueue) queue.splice(0, queue.length - maxQueue)
  }

  function schedule() {
    if (sending || recovering || !queue.length) return
    if (queue.length >= maxBatch) deliver()
    else timer ??= setTimeout(deliver, maxWait)
  }

  function deliver() {
    clearTimeout(timer)
    timer = undefined
    recovering = false

    const batch = queue.splice(0, maxBatch)
    const attempt = (async () => send(batch))()
    sending = attempt.then(() => true, () => false).then((ok) => {
      sending = undefined
      if (ok) schedule()
      else {
        queue.unshift(...batch)
        trim()
        recovering = true
        timer = setTimeout(deliver, maxWait)
      }
      return ok
    })
    return sending
  }

  return {
    track(event) {
      queue.push(event)
      trim()
      schedule()
    },
    async flush() {
      while (sending || queue.length) {
        if (!(await (sending ?? deliver()))) return false
      }
      return true
    },
  }
}
