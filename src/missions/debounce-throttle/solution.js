function debounce(fn, wait, { leading = false, trailing = true } = {}) {
  let timer // set while a burst is active
  let pending // the latest call that has not been delivered

  function deliver() {
    if (!pending) return
    const { context, args } = pending
    pending = undefined // cleared first, so fn may safely call the debounced function
    fn.apply(context, args)
  }

  function endBurst() {
    clearTimeout(timer)
    timer = undefined
  }

  function debounced(...args) {
    const startsBurst = timer === undefined
    const deliverNow = leading && startsBurst
    if (deliverNow || trailing) pending = { context: this, args }

    clearTimeout(timer)
    timer = setTimeout(() => {
      endBurst()
      deliver()
    }, wait)

    if (deliverNow) deliver()
  }

  debounced.cancel = () => {
    endBurst()
    pending = undefined
  }
  debounced.flush = () => {
    if (!pending) return
    endBurst()
    deliver()
  }
  return debounced
}

function throttle(fn, wait, { trailing = false } = {}) {
  let timer // set while the gate is closed
  let pending

  function open(context, args) {
    timer = setTimeout(() => {
      timer = undefined
      if (!pending) return
      const next = pending
      pending = undefined
      open(next.context, next.args)
    }, wait)
    fn.apply(context, args)
  }

  function throttled(...args) {
    if (timer === undefined) open(this, args)
    else if (trailing) pending = { context: this, args }
  }

  throttled.cancel = () => {
    clearTimeout(timer)
    timer = undefined
    pending = undefined
  }
  return throttled
}
