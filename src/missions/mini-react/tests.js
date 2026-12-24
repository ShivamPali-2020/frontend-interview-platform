// A tiny DOM. `changes` counts everything that a browser would have to do.
let changes = 0
class FakeNode {
  constructor(document) { this.ownerDocument = document; this.parentNode = null; this.childNodes = [] }
  get firstChild() { return this.childNodes[0] ?? null }
  get lastChild() { return this.childNodes.at(-1) ?? null }
  get parentElement() { return this.parentNode }
  get nextSibling() { return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) + 1] ?? null }
  detach() { if (this.parentNode) { this.parentNode.childNodes.splice(this.parentNode.childNodes.indexOf(this), 1); this.parentNode = null } }
  insertBefore(node, before = null) {
    if (!(node instanceof FakeNode)) throw new TypeError('insertBefore needs a node')
    if (before && before.parentNode !== this) throw new Error('The reference node is not a child of this node')
    if (node === before) return node
    changes++
    node.detach()
    this.childNodes.splice(before ? this.childNodes.indexOf(before) : this.childNodes.length, 0, node)
    node.parentNode = this
    return node
  }
  appendChild(node) { return this.insertBefore(node, null) }
  append(...nodes) { for (const node of nodes) this.appendChild(node instanceof FakeNode ? node : this.ownerDocument.createTextNode(node)) }
  removeChild(node) { if (node.parentNode !== this) throw new Error('The node is not a child of this node'); changes++; node.detach(); return node }
  remove() { if (this.parentNode) this.parentNode.removeChild(this) }
  replaceChild(node, old) { this.insertBefore(node, old); return this.removeChild(old) }
  replaceWith(node) { this.parentNode?.replaceChild(node, this) }
  replaceChildren(...nodes) { while (this.firstChild) this.removeChild(this.firstChild); this.append(...nodes) }
}
class FakeText extends FakeNode {
  constructor(document, text) { super(document); this.text = String(text) }
  get nodeValue() { return this.text }
  set nodeValue(text) { changes++; this.text = String(text) }
  get data() { return this.text }
  set data(text) { this.nodeValue = text }
  get textContent() { return this.text }
  set textContent(text) { this.nodeValue = text }
  get html() { return this.text }
}
class FakeElement extends FakeNode {
  constructor(document, tag) { super(document); this.tag = tag; this.tagName = tag.toUpperCase(); this.attributes = new Map(); this.listeners = {} }
  getAttribute(name) { return this.attributes.get(name) ?? null }
  hasAttribute(name) { return this.attributes.has(name) }
  setAttribute(name, value) { changes++; this.attributes.set(name, String(value)) }
  removeAttribute(name) { changes++; this.attributes.delete(name) }
  addEventListener(type, fn) { (this.listeners[type] ??= new Set()).add(fn) }
  removeEventListener(type, fn) { this.listeners[type]?.delete(fn) }
  fire(type) { for (const fn of [...(this.listeners[type] ?? [])]) typeof fn === 'function' ? fn({ type, target: this }) : fn.handleEvent({ type, target: this }) }
  get textContent() { return this.childNodes.map((n) => n.textContent).join('') }
  set textContent(text) { this.replaceChildren(...(text === '' || text == null ? [] : [text])) }
  get inner() { return this.childNodes.map((n) => n.html).join('') }
  get html() { return `<${this.tag}${[...this.attributes].map(([k, v]) => ` ${k}="${v}"`).join('')}>${this.inner}</${this.tag}>` }
  find(tag) { for (const n of this.childNodes) { const hit = n.tag === tag ? n : n.find?.(tag); if (hit) return hit } }
}
const document = { createElement: (tag) => new FakeElement(document, tag), createTextNode: (text) => new FakeText(document, text) }
const box = () => document.createElement('div')
const h = (...args) => createElement(...args)
const draw = (element, container = box()) => { render(element, container); return container }

test('draws elements, text and attributes', () => {
  const page = draw(h('main', { id: 'top' }, h('p', { className: 'price' }, 'Gold: ', 42), h('input', { disabled: true, title: null, hidden: false })))
  expect(page.inner, 'page').toBe('<main id="top"><p class="price">Gold: 42</p><input disabled=""></input></main>')
})

test('shows lists and skips empty children', () => {
  const page = draw(h('ul', null, null, false, true, undefined, 0, [h('li', null, 'a'), [h('li', null, 'b')]]))
  expect(page.inner, 'page').toBe('<ul>0<li>a</li><li>b</li></ul>')
})

test('calls components with props and children', () => {
  let received
  const Price = (props) => { received = props; return h('p', null, props.children, props.value) }
  const page = draw(h(Price, { value: 42 }, 'Gold: '))
  expect(page.inner, 'page').toBe('<p>Gold: 42</p>')
  expect(received, 'props').toEqual({ value: 42, children: ['Gold: '] })
})

test('listens for events', () => {
  let clicks = 0
  const page = draw(h('button', { onClick: () => clicks++ }, 'Buy'))
  page.find('button').fire('click')
  expect(clicks, 'clicks').toBe(1)
  expect(page.inner, 'page').toBe('<button>Buy</button>')
})

test('draws again into the same container', () => {
  const page = draw(h('p', null, 'one'))
  draw(h('p', null, 'two'), page)
  expect(page.inner, 'second page').toBe('<p>two</p>')
  draw(null, page)
  expect(page.inner, 'after rendering null').toBe('')
})

test('components may return arrays, text, nothing or other components', () => {
  const Pair = () => [h('i', null), 'x']
  const Nothing = () => null
  const Outer = ({ children }) => [h(Pair), h(Nothing), children]
  const page = draw(h('div', null, h(Outer, null, 7, h('b', null)), h('u', null)))
  expect(page.inner).toBe('<div><i></i>x7<b></b><u></u></div>')
  expect(draw(h(Outer)).inner).toBe('<i></i>x')
}, { hidden: true })

test('text is never read as markup, and containers are independent', () => {
  const [a, b] = [draw('<b>'), draw(h('p', { title: 0 }, ''))]
  expect([a.childNodes.length, a.inner, b.inner]).toEqual([1, '<b>', '<p title="0"></p>'])
  draw(null, a)
  expect(b.inner).toBe('<p title="0"></p>')
}, { hidden: true })

test('keeps nodes and changes only what differs', () => {
  const view = (price, tone) => h('main', null, h('p', { className: tone }, 'Gold: ', price), h('input', null))
  const page = draw(view(1, 'up'))
  const before = [page.find('main'), page.find('p'), page.find('input'), page.find('p').lastChild]
  changes = 0
  draw(view(2, 'up'), page)
  expect(changes, 'DOM changes for a new price').toBe(1)
  expect(before[3] === page.find('p').lastChild, 'same text node').toBe(true)
  expect(before.slice(0, 3).every((node, i) => node === page.find(['main', 'p', 'input'][i])), 'same elements').toBe(true)
  draw(view(2, 'up'), page)
  expect(changes, 'DOM changes for the same page').toBe(1)
}, { stage: 2 })

test('updates attributes and listeners', () => {
  const log = []
  const page = draw(h('button', { id: 'a', title: 'x', onClick: () => log.push('old') }))
  const button = page.find('button')
  draw(h('button', { id: 'b', onClick: () => log.push('new') }), page)
  button.fire('click')
  expect([page.inner, log], 'page and calls').toEqual(['<button id="b"></button>', ['new']])
  draw(h('button', null), page)
  button.fire('click')
  expect([page.inner, log], 'page and calls without props').toEqual(['<button></button>', ['new']])
}, { stage: 2 })

test('an empty child keeps its place', () => {
  const view = (alert) => h('main', null, alert && h('p', null, 'Alert'), h('input', null))
  const page = draw(view(false))
  const input = page.find('input')
  draw(view(true), page)
  expect(page.inner, 'page').toBe('<main><p>Alert</p><input></input></main>')
  expect(page.find('input') === input, 'same input').toBe(true)
  draw(view(false), page)
  expect([page.inner, page.find('input') === input], 'page and same input').toEqual(['<main><input></input></main>', true])
}, { stage: 2 })

const list = (...ids) => h('ul', null, ids.map((id) => h('li', { key: id }, id)))
const items = (page) => page.find('ul').childNodes

test('keys move nodes', () => {
  const page = draw(list('gold', 'silver', 'copper'))
  const [gold, silver, copper] = items(page)
  draw(list('copper', 'gold', 'tin', 'silver'), page)
  expect(page.inner, 'page').toBe('<ul><li>copper</li><li>gold</li><li>tin</li><li>silver</li></ul>')
  expect([items(page)[0] === copper, items(page)[1] === gold, items(page)[3] === silver], 'same nodes').toEqual([true, true, true])
  changes = 0
  draw(list('copper', 'tin', 'silver'), page)
  expect(changes, 'DOM changes for removing one').toBe(1)
}, { stage: 2 })

test('keys move whole components', () => {
  const Row = (props) => { seen = props; return [h('dt', null, props.name), h('dd', null)] }
  let seen
  const view = (...names) => h('dl', null, names.map((name) => h(Row, { key: name, name })))
  const page = draw(view('a', 'b', 'c'))
  const before = [...page.find('dl').childNodes]
  draw(view('c', 'a', 'b'), page)
  expect(page.find('dl').childNodes.map((n) => before.indexOf(n))).toEqual([4, 5, 0, 1, 2, 3])
  expect(Object.keys(seen).sort()).toEqual(['children', 'name'])
}, { stage: 2, hidden: true })

test('another type is another tree', () => {
  const page = draw(h('main', null, h('p', { id: 'x' }, h('input', null)), h('i', null)))
  const [input, last] = [page.find('input'), page.find('i')]
  draw(h('main', null, h('section', null, h('input', null)), h('i', null)), page)
  expect([page.inner, page.find('input') === input, page.find('i') === last]).toEqual(['<main><section><input></input></section><i></i></main>', false, true])
  const A = () => h('b', null), B = () => h('b', null)
  const other = draw(h('p', null, h(A, { key: 1 }), 'end'))
  const b = other.find('b')
  draw(h('p', null, h(B, { key: 1 }), 'end'), other)
  expect([other.inner, other.find('b') === b]).toEqual(['<p><b></b>end</p>', false])
}, { stage: 2, hidden: true })

test('components that change what they return', () => {
  const Toggle = ({ on }) => (on ? [h('i', null), h('b', null)] : null)
  const view = (on) => [h(Toggle, { on }), h('input', null)]
  const page = draw(view(false))
  const input = page.find('input')
  draw(view(true), page)
  expect(page.inner).toBe('<i></i><b></b><input></input>')
  draw(view(false), page)
  expect([page.inner, page.find('input') === input]).toEqual(['<input></input>', true])
  draw(list('a', 'b', 'c', 'd'), page)
  draw(list('d', 'c', 'b', 'a'), page)
  expect(items(page).map((n) => n.textContent).join('')).toBe('dcba')
}, { stage: 2, hidden: true })
