function createQueryClient() {
  return {
    watch({ key, load, staleTime = 0 }, onChange) {
      // TODO: share one result between all watchers of a key

      return {
        get result() {
          // TODO: { status, data, error, isFetching }
        },
        stop() {
          // TODO
        },
      }
    },
  }
}
