function createAutosaver(save, { onStatus = () => {}, retryDelay = 1000 } = {}) {
  let waiting // { doc }, wrapped so that any document value is allowed
  let saving = false
  let retryTimer
  let status
  let resolvers = []

  function report(next) {
    if (next === status) return
    status = next
    onStatus(next)
  }

  function start() {
    clearTimeout(retryTimer)
    const job = waiting
    waiting = undefined
    saving = true
    report('saving')
    const attempt = (async () => save(job.doc))()
    attempt.then(succeeded, () => failed(job))
  }

  function succeeded() {
    saving = false
    if (waiting) return start()
    const ready = resolvers
    resolvers = []
    ready.forEach((resolve) => resolve())
    report('saved')
  }

  function failed(job) {
    saving = false
    waiting ??= job // a newer document replaces the one that failed
    retryTimer = setTimeout(start, retryDelay)
    report('error')
  }

  return {
    update(doc) {
      waiting = { doc }
      if (!saving) start()
    },
    whenSaved() {
      if (!saving && !waiting) return Promise.resolve()
      return new Promise((resolve) => resolvers.push(resolve))
    },
  }
}
