class MyPromise {
  #state = 'pending'
  #result
  #reactions = []

  constructor(executor) {
    const { resolve, reject } = this.#createResolvers()
    try {
      executor(resolve, reject)
    } catch (error) {
      reject(error)
    }
  }

  /** A pair of functions of which only the first call has any effect. */
  #createResolvers() {
    let called = false
    const once = (fn) => (value) => {
      if (called) return
      called = true
      fn(value)
    }
    return {
      resolve: once((value) => this.#resolve(value)),
      reject: once((reason) => this.#settle('rejected', reason)),
    }
  }

  #resolve(value) {
    if (value === this) return this.#settle('rejected', new TypeError('A promise cannot wait for itself'))
    if ((typeof value !== 'object' || value === null) && typeof value !== 'function') {
      return this.#settle('fulfilled', value)
    }

    // Reading `then` may throw too, and it must be read only once.
    const { resolve, reject } = this.#createResolvers()
    try {
      const then = value.then
      if (typeof then !== 'function') return this.#settle('fulfilled', value)
      queueMicrotask(() => {
        try {
          then.call(value, resolve, reject)
        } catch (error) {
          reject(error)
        }
      })
    } catch (error) {
      reject(error)
    }
  }

  #settle(state, result) {
    this.#state = state
    this.#result = result
    for (const reaction of this.#reactions) queueMicrotask(reaction)
    this.#reactions = []
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      const reaction = () => {
        const fulfilled = this.#state === 'fulfilled'
        const callback = fulfilled ? onFulfilled : onRejected
        if (typeof callback !== 'function') return (fulfilled ? resolve : reject)(this.#result)
        try {
          resolve(callback(this.#result))
        } catch (error) {
          reject(error)
        }
      }
      if (this.#state === 'pending') this.#reactions.push(reaction)
      else queueMicrotask(reaction)
    })
  }

  catch(onRejected) {
    return this.then(undefined, onRejected)
  }

  finally(callback) {
    return this.then(
      (value) => MyPromise.resolve(callback()).then(() => value),
      (reason) => MyPromise.resolve(callback()).then(() => { throw reason }),
    )
  }

  static resolve(value) {
    return value instanceof MyPromise ? value : new MyPromise((resolve) => resolve(value))
  }

  static reject(reason) {
    return new MyPromise((_, reject) => reject(reason))
  }
}
