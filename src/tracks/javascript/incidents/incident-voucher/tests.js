/** A shop that has sold some vouchers, and counts how often somebody asks. */
function start(sold = { 'ABC-1000': 100, 'ABC-2000': 200, 'XYZ-3000': 300 }) {
  const shop = { sold, asked: [] }
  mount({ 'shop.js': { ask: async (code) => (shop.asked.push(code), shop.sold[code]), sell: () => {} } })
  return shop
}
const check = async (text) => {
  const field = screen.getByRole('textbox', { name: 'Code or email' })
  await user.clear(field)
  await user.type(field, text)
  await user.click(screen.getByRole('button', { name: 'Check' }))
  await sleep(20)
}
/** What the page has said, such as `ABC-1000 100`. */
const answers = () => screen.getAllByRole('listitem').map((item) => {
  const [, code, worth, other] = /^(.*?)\s*is (?:worth ₹\s?(\d+)|(unknown|no code))/.exec(item.textContent) ?? []
  return `${code} ${worth ?? other}`
})

test('the same code gets the same answer, three times', async () => {
  start()
  for (let i = 0; i < 3; i++) await check('ABC-1000')
  expect(answers(), 'answers').toEqual(['ABC-1000 100', 'ABC-1000 100', 'ABC-1000 100'])
})

test('finds every code in an email', async () => {
  start()
  await check('Hello, I have XYZ-3000 and also ABC-1000 and ABC-2000, thank you')
  expect(answers(), 'answers').toEqual(['XYZ-3000 300', 'ABC-1000 100', 'ABC-2000 200'])
})

test('knows what is no code, and what nobody has sold', async () => {
  start()
  await check('hello')
  await check('ABC-9999')
  expect(answers(), 'answers').toEqual(['HELLO no code', 'ABC-9999 unknown'])
})

test('different codes after each other, in small letters, and an email in between', async () => {
  start()
  await check('abc-1000')
  await check('XYZ-3000')
  await check('one abc-2000 and one xyz-3000')
  await check('nothing')
  await check('ABC-2000')
  expect(answers()).toEqual(['ABC-1000 100', 'XYZ-3000 300', 'ABC-2000 200', 'XYZ-3000 300', 'NOTHING no code', 'ABC-2000 200'])
}, { hidden: true })

test('knows a voucher as soon as it is sold', async () => {
  const shop = start()
  await check('NEW-4000')
  shop.sold['NEW-4000'] = 400
  await check('NEW-4000')
  expect(answers(), 'answers').toEqual(['NEW-4000 unknown', 'NEW-4000 400'])
}, { stage: 2 })

test('asks only once for what it knows', async () => {
  const shop = start()
  for (let i = 0; i < 3; i++) await check('ABC-1000')
  await check('NEW-4000')
  shop.sold['NEW-4000'] = 400
  await check('NEW-4000')
  await check('NEW-4000')
  expect(shop.asked).toEqual(['ABC-1000', 'NEW-4000', 'NEW-4000'])
}, { stage: 2, hidden: true })
