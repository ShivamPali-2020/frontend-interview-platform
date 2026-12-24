function deepClone(value, copies = new Map()) {
  if (typeof value !== 'object' || value === null) return value
  if (copies.has(value)) return copies.get(value)

  const copy = createEmpty(value)
  // Recorded before its contents are copied, so circular references can find it.
  copies.set(value, copy)

  if (value instanceof Map) {
    for (const [key, item] of value) copy.set(deepClone(key, copies), deepClone(item, copies))
  } else if (value instanceof Set) {
    for (const item of value) copy.add(deepClone(item, copies))
  }

  for (const key of Reflect.ownKeys(value)) {
    if (!Object.prototype.propertyIsEnumerable.call(value, key)) continue
    // Plain assignment to __proto__ would replace the prototype.
    Object.defineProperty(copy, key, {
      value: deepClone(value[key], copies),
      writable: true,
      enumerable: true,
      configurable: true,
    })
  }
  return copy
}

function createEmpty(value) {
  if (Array.isArray(value)) return new Array(value.length)
  if (value instanceof Date) return new Date(value)
  if (value instanceof RegExp) return new RegExp(value)
  if (value instanceof Map) return new Map()
  if (value instanceof Set) return new Set()
  return Object.create(Object.getPrototypeOf(value))
}
