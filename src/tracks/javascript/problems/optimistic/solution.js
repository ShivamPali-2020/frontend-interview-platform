function createOptimistic(initial) {
  let confirmed = initial
  let actions = [] // { update, done }, in the order they were started
  let value = initial
  const listeners = new Set()

  function refresh() {
    // Finished actions become part of the confirmed value, but only from the front.
    // One that is still behind an open action has to wait, or the order would change.
    while (actions[0]?.done) confirmed = actions.shift().update(confirmed)

    const next = actions.reduce((current, action) => action.update(current), confirmed)
    if (Object.is(next, value)) return
    value = next
    for (const listener of [...listeners]) listener(value)
  }

  return {
    get value() {
      return value
    },
    async run(update, commit) {
      const action = { update, done: false }
      actions.push(action)
      refresh()
      try {
        const result = await commit()
        action.done = true
        return result
      } catch (error) {
        actions = actions.filter((other) => other !== action)
        throw error
      } finally {
        refresh()
      }
    },
    reset(serverValue) {
      confirmed = serverValue
      actions = actions.filter((action) => !action.done)
      refresh()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
