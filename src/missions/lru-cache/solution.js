class LruCache {
  // A Map keeps insertion order, so the first key is always the least recently used.
  #entries = new Map()
  #weight = 0
  #capacity
  #maxWeight
  #weigh
  #onEvict

  constructor(capacity, { maxWeight = Infinity, weigh = () => 0, onEvict } = {}) {
    this.#capacity = capacity
    this.#maxWeight = maxWeight
    this.#weigh = weigh
    this.#onEvict = onEvict
  }

  get size() {
    return this.#entries.size
  }

  has(key) {
    return this.#entries.has(key)
  }

  get(key) {
    const entry = this.#entries.get(key)
    if (!entry) return undefined
    this.#entries.delete(key)
    this.#entries.set(key, entry)
    return entry.value
  }

  set(key, value) {
    const weight = this.#weigh(value)
    const fits = weight <= this.#maxWeight
    const old = this.#entries.get(key)
    if (old) {
      if (fits && Object.is(old.value, value)) this.#detach(key)
      else this.delete(key)
    }
    if (!fits) return false

    this.#entries.set(key, { value, weight })
    this.#weight += weight
    while (this.#entries.size > this.#capacity || this.#weight > this.#maxWeight) {
      this.delete(this.#entries.keys().next().value)
    }
    return true
  }

  delete(key) {
    const entry = this.#detach(key)
    if (!entry) return false
    this.#onEvict?.(key, entry.value)
    return true
  }

  #detach(key) {
    const entry = this.#entries.get(key)
    if (!entry) return undefined
    this.#entries.delete(key)
    this.#weight -= entry.weight
    return entry
  }
}
