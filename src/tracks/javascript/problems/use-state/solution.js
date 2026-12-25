function createReact() {
  let current = null // the component that is rendering right now
  let position = 0 // which of its hooks comes next

  function useHook(reducer, createInitial) {
    const component = current
    if (!component) throw new Error('Hooks can only be called while a component is rendering')

    let hook = component.hooks[position++]
    if (!hook) {
      if (component.mounted) throw new Error('Rendered more hooks than before')
      hook = { value: createInitial(), queue: [] }
      hook.dispatch = (action) => {
        hook.queue.push(action)
        schedule(component)
      }
      component.hooks.push(hook)
    }
    hook.reducer = reducer
    return [hook.value, hook.dispatch]
  }

  const useReducer = (reducer, initial) => useHook(reducer, () => initial)

  const applyUpdate = (value, update) => (typeof update === 'function' ? update(value) : update)
  const useState = (initial) => useHook(applyUpdate, () => (typeof initial === 'function' ? initial() : initial))

  function schedule(component) {
    if (component.scheduled) return
    component.scheduled = true
    queueMicrotask(() => {
      component.scheduled = false
      if (runQueues(component)) callComponent(component)
    })
  }

  /** Applies all waiting updates and tells whether any value is different now. */
  function runQueues({ hooks }) {
    let changed = false
    for (const hook of hooks) {
      const next = hook.queue.splice(0).reduce(hook.reducer, hook.value)
      if (!Object.is(next, hook.value)) changed = true
      hook.value = next
    }
    return changed
  }

  function callComponent(component) {
    const outer = [current, position]
    current = component
    position = 0
    try {
      const output = component.Component(component.props)
      if (position < component.hooks.length) throw new Error('Rendered fewer hooks than before')
      component.output = output
      component.mounted = true
    } finally {
      ;[current, position] = outer
    }
  }

  function render(Component, props) {
    const component = { Component, props, hooks: [], output: undefined, mounted: false, scheduled: false }
    callComponent(component)
    return {
      get output() {
        return component.output
      },
      update(nextProps) {
        component.props = nextProps
        runQueues(component)
        callComponent(component)
      },
    }
  }

  return { useState, useReducer, render }
}
