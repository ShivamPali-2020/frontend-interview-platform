function createStore(reducer, initialState, middlewares = []) {
  let state = initialState
  let reducing = false
  const subscriptions = new Set()

  const getState = () => state

  function commit(action) {
    if (reducing) throw new Error('Reducers must not dispatch')
    const previous = state
    reducing = true
    try {
      state = reducer(state, action)
    } finally {
      reducing = false
    }
    if (Object.is(state, previous)) return action

    for (const subscription of subscriptions) {
      // Compare with what this listener last heard. If an earlier listener dispatched,
      // the nested round has already delivered the newest state and nothing is left to say.
      const { listener, selector, isEqual, last } = subscription
      const selected = selector(state)
      if (isEqual(selected, last)) continue
      subscription.last = selected
      listener(selected, last)
    }
    return action
  }

  const api = { getState, dispatch: (action) => dispatch(action) }
  const dispatch = middlewares.map((middleware) => middleware(api)).reduceRight((next, wrap) => wrap(next), commit)

  function subscribe(listener, selector = (s) => s, isEqual = Object.is) {
    const subscription = { listener, selector, isEqual, last: selector(state) }
    subscriptions.add(subscription)
    return () => subscriptions.delete(subscription)
  }

  return { getState, dispatch, subscribe }
}
