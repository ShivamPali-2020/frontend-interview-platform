class PubSub {
  #events = new Map()

  subscribe(event, handler) {
    // A fresh object gives each subscription its own identity, even for a repeated handler.
    const subscription = { handler }
    if (!this.#events.has(event)) this.#events.set(event, new Set())
    this.#events.get(event).add(subscription)

    return () => {
      const subscriptions = this.#events.get(event)
      if (!subscriptions?.delete(subscription)) return
      if (subscriptions.size === 0) this.#events.delete(event)
    }
  }

  once(event, handler) {
    let called = false
    const unsubscribe = this.subscribe(event, (payload) => {
      // A nested publish may already hold this subscription in its snapshot.
      if (called) return
      called = true
      unsubscribe()
      handler(payload)
    })
    return unsubscribe
  }

  publish(event, payload) {
    const errors = []
    const snapshot = [...(this.#events.get(event) ?? [])]
    for (const { handler } of snapshot) {
      try {
        handler(payload)
      } catch (error) {
        errors.push(error)
      }
    }
    return errors
  }
}
