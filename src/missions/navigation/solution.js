function createBrowserRouter(window, render, { load } = {}) {
  const positions = new Map() // history entry -> scroll position when it was left
  let entry // id of the current history entry
  let drawn = false // whether its page is on the screen
  let running // AbortController of the current navigation

  const address = ({ pathname, search, hash } = window.location) => pathname + search + hash

  /** Draws whatever the address says now. */
  async function show(nextEntry, scrollY) {
    // If the page was never drawn, the scroll position belongs to an earlier one.
    if (drawn) positions.set(entry, window.scrollY)
    entry = nextEntry
    drawn = false

    running?.abort()
    running = new AbortController()
    const { signal } = running
    const url = address()

    if (load) {
      let page
      try {
        page = { data: await load(url, signal) }
      } catch (error) {
        page = { error }
      }
      if (signal.aborted) return false
      render(url, page)
    } else {
      render(url)
    }
    drawn = true
    window.scrollTo(0, scrollY)
    return true
  }

  function navigate(url, { replace = false } = {}) {
    const target = address(new URL(url, window.location.href))
    const id = crypto.randomUUID()
    const method = replace || target === address() ? 'replaceState' : 'pushState'
    window.history[method]({ entry: id }, '', target)
    return show(id, 0)
  }

  function onPopState() {
    const id = window.history.state?.entry
    show(id, positions.get(id) ?? 0)
  }

  function handleClick(event) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest('a')
    if (!link?.href || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
    if (new URL(link.href).origin !== window.location.origin) return
    event.preventDefault()
    navigate(link.href)
  }

  window.history.scrollRestoration = 'manual'
  window.addEventListener('popstate', onPopState)
  // The first entry was created by the browser, so it has no id yet.
  const first = window.history.state?.entry ?? crypto.randomUUID()
  window.history.replaceState({ entry: first }, '', address())
  show(first, 0)

  return {
    navigate,
    handleClick,
    stop() {
      window.removeEventListener('popstate', onPopState)
      running?.abort()
    },
  }
}
