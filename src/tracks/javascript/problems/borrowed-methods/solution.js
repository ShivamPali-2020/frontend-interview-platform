function call(fn, context, ...args) {
  if (context === null || context === undefined) return fn(...args)

  const key = Symbol() // can never match an existing property
  context[key] = fn
  try {
    return context[key](...args)
  } finally {
    delete context[key]
  }
}

function bind(fn, context, ...preset) {
  return function bound(...rest) {
    if (new.target) return construct(fn, ...preset, ...rest)
    return call(fn, context, ...preset, ...rest)
  }
}

const isObject = (value) => (typeof value === 'object' && value !== null) || typeof value === 'function'

function construct(Constructor, ...args) {
  const { prototype } = Constructor
  const instance = Object.create(isObject(prototype) ? prototype : Object.prototype)
  const result = call(Constructor, instance, ...args)
  return isObject(result) ? result : instance
}

function instanceOf(value, Constructor) {
  if (!isObject(value)) return false
  let prototype = Object.getPrototypeOf(value)
  while (prototype) {
    if (prototype === Constructor.prototype) return true
    prototype = Object.getPrototypeOf(prototype)
  }
  return false
}
