/** Opens the page with a browser in which this text is saved. */
function start(text) {
  const saved = { Test: text }
  let writes = 0
  try {
    mount({ 'visitors.js': { saved, storageOf: () => ({ getItem: () => saved.Test, setItem: (_key, next) => (writes++, void (saved.Test = String(next))) }) } })
  } catch (error) {
    throw new Error(`the page stays white: ${error.message}`)
  }
  return { get text() { return saved.Test }, get writes() { return writes } }
}
const words = () => screen.queryAllByRole('listitem').map((item) => item.textContent.replace(/\s*Level /, ' '))
const add = async (text) => {
  await user.type(screen.getByRole('textbox', { name: 'New word' }), text)
  await user.click(screen.getByRole('button', { name: 'Add' }))
}
const NEW = '{"version":2,"words":[{"text":"Haus","level":3},{"text":"Baum","level":0}]}'

test('opens for somebody new', async () => {
  const browser = start(null)
  expect(words(), 'words').toEqual([])
  await add('Haus')
  expect(words(), 'words').toEqual(['Haus 0'])
  expect(JSON.parse(browser.text), 'saved').toEqual({ version: 2, words: [{ text: 'Haus', level: 0 }] })
})

test('opens with the words from last year', () => {
  start('["Schule","Brot","Fenster"]')
  expect(words(), 'words').toEqual(['Schule 0', 'Brot 0', 'Fenster 0'])
})

test('still opens after saving them', async () => {
  const { text } = await (async () => {
    const browser = start('["Schule","Brot"]')
    await add('Wolke')
    return browser
  })()
  expect(JSON.parse(text), 'saved').toEqual({ version: 2, words: [{ text: 'Schule', level: 0 }, { text: 'Brot', level: 0 }, { text: 'Wolke', level: 0 }] })
  start(text)
  expect(words(), 'words after the next visit').toEqual(['Schule 0', 'Brot 0', 'Wolke 0'])
})

test('opens with whatever is saved, and keeps levels', async () => {
  start(NEW)
  expect(words()).toEqual(['Haus 3', 'Baum 0'])
  for (const text of ['["Schule","Br', '', 'null', '{}', '[]', '7', '"Haus"', '{"version":2}']) {
    start(text)
    expect(words()).toEqual([])
    screen.getByRole('textbox', { name: 'New word' })
  }
}, { hidden: true })

const FUTURE = '{"version":3,"decks":[{"name":"German","words":[{"text":"Zug","level":4}]}]}'

test('says that a newer version was here', () => {
  start(FUTURE)
  expect(/A newer version has saved your words/.test(screen.getByRole('alert').textContent), 'the message is there').toBe(true)
}, { stage: 2 })

test('leaves the data of a newer version alone', async () => {
  const browser = start(FUTURE)
  const field = screen.queryByRole('textbox', { name: 'New word' })
  const button = screen.queryByRole('button', { name: 'Add' })
  if (field && !field.disabled) await user.type(field, 'Haus')
  if (button) await user.click(button)
  expect(browser.writes).toBe(0)
  expect(browser.text).toBe(FUTURE)
  start('{"version":12,"words":[{"text":"Haus","level":1}]}')
  screen.getByRole('alert')
  start(NEW)
  expect(screen.queryByRole('alert')).toBe(null)
}, { stage: 2, hidden: true })
