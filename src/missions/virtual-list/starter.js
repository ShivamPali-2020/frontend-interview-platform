function createVirtualizer({ count, rowHeight, overscan = 0 }) {
  return {
    getWindow(scrollTop, viewportHeight) {
      // TODO: work out which rows are visible
      return { start: 0, end: 0, offset: 0, totalHeight: 0 }
    },
  }
}
