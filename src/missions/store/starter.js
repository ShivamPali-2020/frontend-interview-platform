function createStore(reducer, initialState) {
  return {
    getState() {},
    dispatch(action) {
      // TODO: compute the next state, then tell the listeners
    },
    subscribe(listener) {
      // TODO: return a function that removes the listener
    },
  }
}
