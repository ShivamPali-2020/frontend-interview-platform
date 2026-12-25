function combineReducers(reducers) {
  return (state, action) => {
    const next = {}
    let changed = state === undefined
    for (const [key, reducer] of Object.entries(reducers)) {
      next[key] = reducer(state?.[key], action)
      if (next[key] === undefined) throw new Error(`The reducer "${key}" returned undefined`)
      if (!Object.is(next[key], state?.[key])) changed = true
    }
    return changed ? next : state
  }
}

function createSelector(...functions) {
  const combine = functions.pop()
  let lastInputs // undefined until the first call, so any result can be remembered
  let lastResult
  return (...args) => {
    const inputs = functions.map((input) => input(...args))
    if (!lastInputs || inputs.some((value, i) => !Object.is(value, lastInputs[i]))) {
      lastResult = combine(...inputs)
      lastInputs = inputs
    }
    return lastResult
  }
}

const isContainer = (value) => Array.isArray(value) || (typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype)
const copyOf = (value) => (Array.isArray(value) ? [...value] : { ...value })

/** Runs `recipe` on a draft of `base` and returns what base would look like afterwards. */
function produce(base, recipe) {
  const drafts = new Map() // draft -> { base, copy, old }

  /** `old` tells whether the original belongs to the previous state, or was added by the recipe. */
  function createDraft(original, old) {
    // Copies one level now. Deeper levels are copied only when somebody looks at them.
    const copy = copyOf(original)
    const draft = new Proxy(copy, {
      get(target, key, receiver) {
        const value = Reflect.get(target, key, receiver)
        if (!Object.hasOwn(target, key) || !isContainer(value) || drafts.has(value)) return value
        return (target[key] = createDraft(value, old && Object.is(value, original[key])))
      },
    })
    drafts.set(draft, { base: original, copy, old })
    return draft
  }

  /** Replaces drafts by ordinary values, and reuses the original wherever nothing differs. */
  function finish(value) {
    if (!isContainer(value)) return value
    const draft = drafts.get(value)
    const source = draft ? draft.copy : value
    const original = draft ? draft.base : value

    const result = copyOf(source)
    for (const key of Object.keys(source)) {
      // Untouched parts of the previous state cannot contain drafts. Added values can.
      if (!draft?.old || !Object.is(source[key], original[key])) result[key] = finish(source[key])
    }
    const keys = Object.keys(result)
    const same = keys.length === Object.keys(original).length && keys.every((key) => Object.hasOwn(original, key) && Object.is(result[key], original[key]))
    return same ? original : result
  }

  const draft = isContainer(base) ? createDraft(base, true) : base
  const returned = recipe(draft)
  return finish(returned === undefined ? draft : returned)
}

function createSlice({ name, initialState, reducers }) {
  const byType = new Map(Object.entries(reducers).map(([key, reducer]) => [`${name}/${key}`, reducer]))
  return {
    reducer(state = initialState, action) {
      const reducer = byType.get(action.type)
      return reducer ? produce(state, (draft) => reducer(draft, action)) : state
    },
    actions: Object.fromEntries(Object.keys(reducers).map((key) => [key, (payload) => ({ type: `${name}/${key}`, payload })])),
  }
}
