function createClient({ request, refresh, token, onLogout }) {
  let refreshing // shared by everyone who needs a new token
  let ended // { error } once the session cannot be renewed

  async function renew() {
    try {
      token = await refresh()
    } catch (error) {
      ended = { error }
      onLogout?.()
      throw error
    } finally {
      refreshing = undefined
    }
  }

  async function ready() {
    if (refreshing) await refreshing
    if (ended) throw ended.error
  }

  return {
    async send(path) {
      await ready()
      const used = token
      const response = await request(path, used)
      if (response.status !== 401) return response

      await ready()
      // If the token has changed since, this 401 is old news and no refresh is needed.
      if (used === token) await (refreshing ??= renew())
      return request(path, token)
    },
    setToken(next) {
      token = next
      ended = undefined
    },
  }
}
