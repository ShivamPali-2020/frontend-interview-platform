function createHistory(initial, { limit = Infinity } = {}) {
  const past = []
  let present = initial
  let future = []
  let grouping = false

  function record(previous) {
    past.push(previous)
    if (past.length > limit) past.shift()
    future = []
  }

  return {
    get value() {
      return present
    },
    get canUndo() {
      return past.length > 0
    },
    get canRedo() {
      return future.length > 0
    },
    set(next) {
      if (Object.is(next, present)) return
      const previous = present
      present = next
      if (!grouping) record(previous)
    },
    undo() {
      if (grouping || !past.length) return
      future.push(present)
      present = past.pop()
    },
    redo() {
      if (grouping || !future.length) return
      past.push(present)
      present = future.pop()
    },
    group(fn) {
      if (grouping) return fn()
      const start = present
      grouping = true
      try {
        const result = fn()
        if (!Object.is(present, start)) record(start)
        return result
      } catch (error) {
        present = start
        throw error
      } finally {
        grouping = false
      }
    },
  }
}
