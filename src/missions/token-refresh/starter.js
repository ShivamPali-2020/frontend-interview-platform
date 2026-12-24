function createClient({ request, refresh, token }) {
  return {
    async send(path) {
      // TODO: recover quietly from an expired token
    },
  }
}
