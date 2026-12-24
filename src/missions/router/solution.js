function createRouter(routes) {
  const split = (path) => path.split('/').filter(Boolean)
  const kind = (segment) => (segment === '*' ? 2 : segment.startsWith(':') ? 1 : 0)

  const compiled = routes.map(({ name, path }) => {
    const pattern = split(path)
    // '012' reads: fixed, parameter, wildcard. Lower text means a better match.
    return { name, pattern, rank: pattern.map(kind).join('') }
  })

  function read(pattern, parts) {
    const open = pattern.at(-1) === '*'
    if (open ? parts.length < pattern.length : parts.length !== pattern.length) return null

    const params = {}
    for (const [i, segment] of pattern.entries()) {
      if (segment === '*') params['*'] = parts.slice(i).join('/')
      else if (segment.startsWith(':')) params[segment.slice(1)] = parts[i]
      else if (segment !== parts[i]) return null
    }
    return params
  }

  function match(url) {
    const [path, search = ''] = url.split('#')[0].split(/\?(.*)/s)
    let parts
    try {
      parts = split(path).map(decodeURIComponent)
    } catch {
      return null
    }

    let best = null
    for (const route of compiled) {
      const params = read(route.pattern, parts)
      if (params && (!best || route.rank < best.rank)) best = { ...route, params }
    }
    return best && { name: best.name, params: best.params, query: readQuery(search) }
  }

  function readQuery(search) {
    const values = new URLSearchParams(search)
    return Object.fromEntries(
      [...new Set(values.keys())].map((key) => {
        const all = values.getAll(key)
        return [key, all.length > 1 ? all : all[0]]
      }),
    )
  }

  function build(name, params = {}, query = {}) {
    const route = compiled.find((r) => r.name === name)
    if (!route) throw new Error(`Unknown route: ${name}`)

    const path = route.pattern.map((segment) => {
      if (kind(segment) === 0) return segment
      const key = segment === '*' ? '*' : segment.slice(1)
      const value = params[key]
      if (value === undefined || value === '') throw new Error(`Missing parameter "${key}" for route ${name}`)
      return segment === '*' ? value.split('/').map(encodeURIComponent).join('/') : encodeURIComponent(value)
    })
    const search = new URLSearchParams(Object.entries(query).flatMap(([key, value]) => [value].flat().map((v) => [key, v])))
    return `/${path.join('/')}${search.size ? `?${search}` : ''}`
  }

  return { match, build }
}
