function buildThread(comments) {
  const nodes = new Map(comments.map((comment) => [comment.id, { ...comment, replies: [], total: 0 }]))
  const roots = []

  for (const node of nodes.values()) {
    const parent = nodes.get(node.parentId)
    if (parent) parent.replies.push(node)
    else {
      if (node.parentId !== null) node.orphan = true
      roots.push(node)
    }
  }

  const isVisible = (node) => !node.deleted || node.replies.length > 0

  // Parents are listed before their replies, so going backwards visits every reply first.
  const order = [...roots]
  for (let i = 0; i < order.length; i++) {
    for (const reply of order[i].replies) order.push(reply)
  }
  for (const node of order.reverse()) {
    node.replies = node.replies.filter(isVisible)
    for (const reply of node.replies) node.total += reply.total + (reply.deleted ? 0 : 1)
    if (node.deleted) node.text = null
  }
  return roots.filter(isVisible)
}
