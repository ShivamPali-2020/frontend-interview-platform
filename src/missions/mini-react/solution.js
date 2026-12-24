const TEXT = Symbol('text')
const EMPTY = Symbol('empty')

function createElement(type, props, ...children) {
  const { key, ...rest } = props ?? {}
  return { type, key, props: { ...rest, children } }
}

/** Turns anything that is allowed as children into a flat list of descriptions. */
function describe(children) {
  return [children].flat(Infinity).map((child) => {
    // Empty children stay in the list, so the ones after them keep their place.
    if (child == null || typeof child === 'boolean') return { type: EMPTY, props: {} }
    if (typeof child === 'object') return child
    return { type: TEXT, props: { text: String(child) } }
  })
}

const roots = new WeakMap() // container -> instances

function render(element, container) {
  const instances = reconcile(roots.get(container) ?? [], describe(element), container.ownerDocument)
  place(container, instances)
  roots.set(container, instances)
}

/** An instance remembers which node belongs to which description: { type, key, props, node, children }. */
function reconcile(previous, descriptions, document) {
  const byKey = new Map(previous.filter((p) => p.key != null).map((p) => [p.key, p]))
  const unused = new Set(previous)

  const instances = descriptions.map((next, index) => {
    const candidate = next.key != null ? byKey.get(next.key) : previous[index]
    const reusable = candidate && unused.has(candidate) && candidate.type === next.type && candidate.key == next.key
    if (reusable) unused.delete(candidate)
    return update(reusable ? candidate : { type: next.type, key: next.key, props: {}, children: [] }, next.props, document)
  })

  for (const instance of unused) for (const node of nodesOf(instance)) node.remove()
  return instances
}

function update(instance, props, document) {
  const { type, props: before } = instance
  instance.props = props

  if (type === TEXT) {
    if (!instance.node) instance.node = document.createTextNode(props.text)
    else if (before.text !== props.text) instance.node.nodeValue = props.text
  } else if (typeof type === 'function') {
    // No node of its own: its children belong to the nearest element above.
    instance.children = reconcile(instance.children, describe(type(props)), document)
  } else if (type !== EMPTY) {
    instance.node ??= document.createElement(type)
    updateProps(instance.node, before, props)
    instance.children = reconcile(instance.children, describe(props.children), document)
    place(instance.node, instance.children)
  }
  return instance
}

function updateProps(node, before, after) {
  for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (name === 'children' || Object.is(before[name], after[name])) continue
    const value = after[name]
    if (/^on[A-Z]/.test(name)) {
      const event = name.slice(2).toLowerCase()
      if (before[name]) node.removeEventListener(event, before[name])
      if (value) node.addEventListener(event, value)
    } else {
      const attribute = name === 'className' ? 'class' : name
      if (value == null || value === false) {
        if (before[name] != null && before[name] !== false) node.removeAttribute(attribute)
      } else {
        node.setAttribute(attribute, value === true ? '' : String(value))
      }
    }
  }
}

const nodesOf = (instance) => (instance.node ? [instance.node] : instance.children.flatMap(nodesOf))

/** Walks along the existing nodes and moves only those that are not where they should be. */
function place(parent, instances) {
  let current = parent.firstChild
  for (const node of instances.flatMap(nodesOf)) {
    if (node === current) current = current.nextSibling
    else parent.insertBefore(node, current)
  }
}
