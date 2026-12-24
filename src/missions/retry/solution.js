async function retry(operation, options) {
  const {
    retries,
    baseDelay,
    maxDelay = Infinity,
    jitter = false,
    shouldRetry = () => true,
    signal,
  } = options

  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted()
    try {
      return await operation(attempt)
    } catch (error) {
      signal?.throwIfAborted()
      if (attempt > retries || !shouldRetry(error)) throw error
    }
    const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay)
    await wait(jitter ? Math.random() * delay : delay, signal)
  }
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      // Without this, a long-lived signal collects one listener per wait.
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}
