function createReact() {
  let current = null // the component that is rendering right now

  function nextSlot() {
    if (!current) throw new Error('Hooks can only be called while a component is rendering')
    return (current.slots[current.position++] ??= {})
  }

  const changed = (before, after) => !before || !after || before.length !== after.length || after.some((value, i) => !Object.is(value, before[i]))

  function useEffect(effect, dependencies) {
    const slot = nextSlot()
    if (changed(slot.dependencies, dependencies)) current.due.push(slot)
    else return
    slot.effect = effect
    slot.dependencies = dependencies
  }

  function useMemo(calculate, dependencies) {
    const slot = nextSlot()
    if (changed(slot.dependencies, dependencies)) {
      slot.value = calculate()
      slot.dependencies = dependencies
    }
    return slot.value
  }

  const useCallback = (fn, dependencies) => useMemo(() => fn, dependencies)
  const useRef = (initial) => useMemo(() => ({ current: initial }), [])

  function start(slots) {
    for (const slot of slots) {
      const result = slot.effect()
      slot.cleanup = typeof result === 'function' ? result : undefined
    }
  }

  function stop(slots) {
    for (const slot of slots) {
      const { cleanup } = slot
      slot.cleanup = undefined // never clean up twice
      cleanup?.()
    }
  }

  function render(Component, props, { strict = false } = {}) {
    const component = { slots: [], position: 0, due: [] }
    let output
    let mounted = true

    function run(nextProps) {
      const outer = current
      current = component
      component.position = 0
      component.due = []
      try {
        output = Component(nextProps)
      } finally {
        current = outer
      }
      const { due } = component
      stop(due)
      start(due)
    }

    run(props)
    if (strict) {
      const effects = component.slots.filter((slot) => slot.effect)
      stop(effects)
      start(effects)
    }

    return {
      get output() {
        return output
      },
      update(nextProps) {
        if (mounted) run(nextProps)
      },
      unmount() {
        mounted = false
        stop(component.slots)
      },
    }
  }

  return { useEffect, useMemo, useCallback, useRef, render }
}
