let active // the computed or effect that is running now
let batchDepth = 0
const queue = new Set() // effects waiting to run

function createNode(props) {
  // sources: what this node read, with the version it saw. observers: who read this node.
  return { version: 0, sources: new Map(), observers: new Set(), refresh() {}, ...props }
}

function track(node) {
  if (!active) return
  active.sources.set(node, node.version)
  node.observers.add(active)
}

function forgetSources(node) {
  for (const source of node.sources.keys()) source.observers.delete(node)
  node.sources.clear()
}

/** Runs fn and records everything it reads as a source of node. */
function runTracked(node, fn) {
  forgetSources(node)
  const outer = active
  active = node
  try {
    return fn()
  } finally {
    active = outer
  }
}

function sourcesChanged(node) {
  for (const [source, seen] of node.sources) {
    source.refresh()
    if (source.version !== seen) return true
  }
  return false
}

/** Warns everything downstream. Nothing is recalculated yet. */
function invalidate(node) {
  for (const observer of node.observers) {
    if (observer.isEffect) queue.add(observer)
    else if (!observer.outdated) {
      observer.outdated = true
      invalidate(observer)
    }
  }
}

function batch(fn) {
  batchDepth++
  try {
    return fn()
  } finally {
    try {
      // Still inside the batch here, so changes made by effects join this queue.
      if (batchDepth === 1) {
        for (const node of queue) {
          queue.delete(node)
          node.run()
        }
      }
    } finally {
      batchDepth--
    }
  }
}

function signal(value) {
  const node = createNode()
  return {
    get value() {
      track(node)
      return value
    },
    set value(next) {
      if (Object.is(next, value)) return
      value = next
      node.version++
      batch(() => invalidate(node))
    },
  }
}

function computed(fn) {
  let value
  const node = createNode({
    outdated: true,
    refresh() {
      if (!node.outdated) return
      if (node.version === 0 || sourcesChanged(node)) {
        const next = runTracked(node, fn)
        if (node.version === 0 || !Object.is(next, value)) {
          value = next
          node.version++
        }
      }
      node.outdated = false
    },
  })
  return {
    get value() {
      node.refresh()
      track(node)
      return value
    },
  }
}

function effect(fn) {
  let cleanup
  let started = false
  let stopped = false

  function clean() {
    const previous = cleanup
    cleanup = undefined
    if (typeof previous === 'function') previous()
  }

  const node = createNode({
    isEffect: true,
    run() {
      if (stopped || (started && !sourcesChanged(node))) return
      started = true
      clean()
      cleanup = runTracked(node, fn)
    },
  })
  batch(node.run)

  return () => {
    if (stopped) return
    stopped = true
    queue.delete(node)
    forgetSources(node)
    clean()
  }
}
