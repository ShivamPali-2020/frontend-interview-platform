function createCache(fetcher, { ttl }) {
  return {
    async get(key) {
      // TODO: reuse a fresh value, otherwise fetch it
    },
  }
}
