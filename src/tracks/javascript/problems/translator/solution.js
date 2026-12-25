function createTranslator(messages, { locale = 'en', fallback } = {}) {
  const plurals = new Intl.PluralRules(locale)
  const numbers = new Intl.NumberFormat(locale)

  // Own properties only, so names like toString never look like messages.
  const read = (object, name) =>
    typeof object === 'object' && object !== null && Object.hasOwn(object, name) ? object[name] : undefined

  function find(key, params) {
    const found = key.split('.').reduce(read, messages)
    if (typeof found === 'object' && typeof params.count === 'number') {
      return read(found, plurals.select(params.count)) ?? read(found, 'other')
    }
    return found
  }

  return function t(key, params = {}) {
    const message = find(key, params)
    if (typeof message !== 'string') return fallback ? fallback(key, params) : key

    // One pass with a function: inserted values are never scanned again.
    return message.replace(/\{(\w+)\}/g, (placeholder, name) => {
      const value = read(params, name)
      if (value === undefined) return placeholder
      return typeof value === 'number' ? numbers.format(value) : String(value)
    })
  }
}
