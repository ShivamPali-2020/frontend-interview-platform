function createTracker({ send, maxBatch, maxWait }) {
  return {
    track(event) {
      // TODO: send events together, when there are enough or enough time has passed
    },
  }
}
