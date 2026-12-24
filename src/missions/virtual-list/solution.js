function createVirtualizer({ count, rowHeight, overscan = 0 }) {
  // A Fenwick tree of differences from rowHeight. Updates and sums take O(log n) steps.
  const tree = new Float64Array(count + 1)
  const measured = new Map()
  const highestStep = count ? 2 ** Math.floor(Math.log2(count)) : 0

  function offsetOf(index) {
    let sum = index * rowHeight
    for (let i = index; i > 0; i -= i & -i) sum += tree[i]
    return sum
  }

  /** The number of rows that end at or before y, which is also the index of the row at y. */
  function rowsAbove(y) {
    let row = 0
    let rest = y
    for (let step = highestStep; step >= 1; step /= 2) {
      const next = row + step
      if (next > count) continue
      const height = step * rowHeight + tree[next]
      if (height > rest) continue
      row = next
      rest -= height
    }
    return row
  }

  return {
    offsetOf,
    measure(index, height) {
      const change = height - (measured.get(index) ?? rowHeight)
      measured.set(index, height)
      for (let i = index + 1; i <= count; i += i & -i) tree[i] += change
    },
    getWindow(scrollTop, viewportHeight) {
      const totalHeight = offsetOf(count)
      const top = Math.max(0, Math.min(scrollTop, totalHeight - viewportHeight))
      const bottom = Math.min(top + viewportHeight, totalHeight)

      const above = rowsAbove(bottom)
      const last = offsetOf(above) < bottom ? above + 1 : above
      const start = Math.max(0, rowsAbove(top) - overscan)
      return { start, end: Math.min(count, last + overscan), offset: offsetOf(start), totalHeight }
    },
  }
}
