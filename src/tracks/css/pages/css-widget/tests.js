const [BEGIN, END] = ['/* chat.css, begin */', '/* chat.css, end */']

/** The page with another version of their file. */
function monday(version) {
  const css = files['styles.css']
  const [from, to] = [css.indexOf(BEGIN), css.indexOf(END)]
  if (from < 0 || to < from) throw new Error('The lines "chat.css, begin" and "chat.css, end" have to stay as they are')
  mount({ 'styles.css': css.slice(0, from + BEGIN.length) + version + css.slice(to) })
}

const STRONGER = `
.chat { margin-top: 20px; padding: 20px; border-radius: 0; background: #3b1145; color: white }
html body h2:not(#chat) { color: #7ef0c1; font-style: italic; letter-spacing: 2px }
html body p:not(#chat) { color: #7ef0c1; font-size: 11px; text-align: right }
html body button:not(#chat) { width: 50%; border: 3px solid; background: #7ef0c1; box-shadow: 0 0 9px; text-decoration: underline }
html body aside.chat button:not(#chat) { background: #7ef0c1 !important; color: #3b1145 !important }
`

// These depend on the size of the window, and on whether there is a scrollbar.
const SIZES = /^(width|height|inline-size|block-size|perspective-origin|transform-origin)$/
/** Every property of every element in the shop. */
const shop = () => [...document.querySelectorAll('.shop, .shop *')].map((one) => {
  const style = getComputedStyle(one)
  const all = Object.fromEntries([...style].filter((name) => !SIZES.test(name)).map((name) => [name, style.getPropertyValue(name)]))
  return { name: one.className ? `.${one.className}` : one.localName, all, wide: one.localName === 'button' && Math.round(one.getBoundingClientRect().width) }
})
/** What is different in the shop because of their file. */
function changed(version) {
  monday('')
  const before = shop()
  if (version) monday(version)
  else mount()
  const found = new Set()
  shop().forEach((after, i) => {
    for (const name in after.all) if (after.all[name] !== before[i].all[name]) found.add(`${name} of ${after.name}`)
    if (Math.abs(after.wide - before[i].wide) > 1) found.add(`width of ${after.name}`)
  })
  return [...found]
}
const ours = () => ({ title: look('.bike h2', 'font-size'), button: look('.bike button', 'background-color'), radius: look('.bike button', 'border-top-left-radius') })
const OURS = { title: '18px', button: 'rgb(228, 87, 46)', radius: '8px' }

test('the shop has its orange buttons back, and they are only as wide as their text', async () => {
  await width(420)
  mount()
  expect(ours(), 'the shop').toEqual(OURS)
  expect(box('.bike button').width < 160, 'whether the button is as wide as its text').toBe(true)
})

test('the titles of the shop are dark, and not in capital letters', () => {
  mount()
  expect({ color: look('.bike h2', 'color'), letters: look('.bike h2', 'text-transform') }, 'a title').toEqual({ color: 'rgb(29, 43, 58)', letters: 'none' })
})

test('nothing in the shop depends on the chat', async () => {
  await width(420)
  const found = changed()
  expect(found.slice(0, 5), 'what their file still changes in the shop').toEqual([])
  expect(ours(), 'the shop').toEqual(OURS)
}, { hidden: true })

test('the chat keeps its look', async () => {
  await width(420)
  mount()
  expect({ back: look('.chat', 'background-color'), title: look('.chat h2', 'color'), size: look('.chat h2', 'font-size'), letters: look('.chat h2', 'text-transform'), text: look('.chat p', 'font-size'), radius: look('.chat button', 'border-top-left-radius') }, 'the chat')
    .toEqual({ back: 'rgb(16, 36, 62)', title: 'rgb(255, 209, 102)', size: '15px', letters: 'uppercase', text: '13px', radius: '99px' })
  expect(Math.round(box('.chat').width - box('.chat button').width), 'the space next to the button in the chat').toBe(32)
}, { hidden: true })

test('on Monday, the chat changes and the shop does not', async () => {
  await width(420)
  const found = changed(STRONGER)
  expect(found.slice(0, 5), 'what the new file changes in the shop').toEqual([])
  expect(ours(), 'the shop').toEqual(OURS)
  expect([look('.chat', 'background-color'), look('.chat h2', 'color'), look('.chat p', 'font-size')], 'the new look of the chat').toEqual(['rgb(59, 17, 69)', 'rgb(126, 240, 193)', '11px'])
}, { hidden: true })

const button = () => [look('.chat button', 'background-color'), look('.chat button', 'color')]
const ORANGE = ['rgb(228, 87, 46)', 'rgb(255, 255, 255)']

test('the button in the chat is orange, with white text', () => {
  mount()
  expect(button(), 'the colours of the button').toEqual(ORANGE)
}, { stage: 2 })

test('it stays orange on Monday', () => {
  monday(STRONGER)
  expect(button(), 'the colours of the button').toEqual(ORANGE)
}, { stage: 2, hidden: true })

test('everything else about the button is still theirs', () => {
  mount()
  expect([look('.chat button', 'border-top-left-radius'), look('.chat button', 'text-transform')], 'the radius and the letters').toEqual(['99px', 'uppercase'])
  monday(STRONGER)
  expect(look('.chat button', 'text-decoration-line'), 'the line below its text').toBe('underline')
}, { stage: 2, hidden: true })
