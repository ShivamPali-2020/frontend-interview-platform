function createScheduler({ budget }) {
  // Most important first. A job stays at the front of its level until it is finished.
  const levels = { user: [], normal: [], idle: [] }
  let scheduled = false

  const nextJob = () => Object.values(levels).find((jobs) => jobs.length)?.[0]

  function schedule() {
    if (scheduled || !nextJob()) return
    scheduled = true
    setTimeout(turn)
  }

  function turn() {
    scheduled = false
    const deadline = performance.now() + budget
    let job
    // Asking again after every step lets a more important job go first.
    while ((job = nextJob())) {
      advance(job)
      if (performance.now() >= deadline) break
    }
    schedule()
  }

  function advance(job) {
    try {
      if (job.iterator) {
        const { done, value } = job.iterator.next()
        if (done) job.finish(job.resolve, value)
        return
      }
      const result = job.task()
      if (typeof result?.next === 'function') job.iterator = result
      else job.finish(job.resolve, result)
    } catch (error) {
      job.finish(job.reject, error)
    }
  }

  function add(task, { priority = 'normal', signal } = {}) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(signal.reason)
      const jobs = levels[priority]

      const finish = (settle, result) => {
        const index = jobs.indexOf(job)
        if (index >= 0) jobs.splice(index, 1)
        signal?.removeEventListener('abort', cancel)
        settle(result)
      }
      const cancel = () => {
        finish(reject, signal.reason)
        job.iterator?.return()
      }
      const job = { task, resolve, reject, finish, iterator: undefined }

      signal?.addEventListener('abort', cancel)
      jobs.push(job)
      schedule()
    })
  }

  return { add }
}
