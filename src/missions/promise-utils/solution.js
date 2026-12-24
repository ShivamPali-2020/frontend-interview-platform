function all(items) {
  return new Promise((resolve, reject) => {
    const list = [...items]
    const values = new Array(list.length)
    let remaining = list.length
    if (remaining === 0) return resolve(values)

    list.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        values[index] = value
        remaining -= 1
        if (remaining === 0) resolve(values)
      }, reject)
    })
  })
}

function race(items) {
  return new Promise((resolve, reject) => {
    for (const item of items) Promise.resolve(item).then(resolve, reject)
  })
}

function allSettled(items) {
  // Once every outcome is described as a value, this is just `all`.
  return all(
    [...items].map((item) =>
      Promise.resolve(item).then(
        (value) => ({ status: 'fulfilled', value }),
        (reason) => ({ status: 'rejected', reason }),
      ),
    ),
  )
}

function any(items) {
  // `any` is `all` with success and failure swapped.
  return new Promise((resolve, reject) => {
    const list = [...items]
    const errors = new Array(list.length)
    let remaining = list.length
    const fail = () => reject(new AggregateError(errors, 'Every promise was rejected'))
    if (remaining === 0) return fail()

    list.forEach((item, index) => {
      Promise.resolve(item).then(resolve, (error) => {
        errors[index] = error
        remaining -= 1
        if (remaining === 0) fail()
      })
    })
  })
}
