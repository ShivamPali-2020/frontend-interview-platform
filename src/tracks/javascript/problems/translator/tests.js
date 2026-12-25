const messages = {
  hello: 'Hello {name}',
  cart: { title: 'Cart for {name}', echo: '{name}, {name}', pair: '{a}{b}', deep: { note: 'Deep' } },
}

test('reads nested messages and fills placeholders', () => {
  const t = createTranslator(messages)
  expect(t('hello', { name: 'Asha' })).toBe('Hello Asha')
  expect(t('cart.title', { name: 'Asha' })).toBe('Cart for Asha')
  expect(t('cart.deep.note')).toBe('Deep')
})

test('fills repeated placeholders and keeps missing ones visible', () => {
  const t = createTranslator(messages)
  expect(t('cart.echo', { name: 'Hi' })).toBe('Hi, Hi')
  expect(t('hello')).toBe('Hello {name}')
})

test('returns the key when there is no message', () => {
  const t = createTranslator(messages)
  expect(t('cart.missing')).toBe('cart.missing')
  expect(t('cart')).toBe('cart')
})

test('values are inserted literally', () => {
  const t = createTranslator(messages)
  expect(t('cart.pair', { a: '{b}', b: '{a}' })).toBe('{b}{a}')
  expect(t('hello', { name: "$& $1 $'" })).toBe("Hello $& $1 $'")
  expect(t('cart.pair', { a: 0, b: false })).toBe('0false')
  expect(t('cart.pair', { a: '', b: 'x' })).toBe('x')
}, { hidden: true })

test('built-in names and paths through text are missing', () => {
  const t = createTranslator(messages)
  for (const key of ['cart.toString', 'constructor', 'hello.length', 'hello.name.x', 'a.b.c']) expect(t(key)).toBe(key)
}, { hidden: true })

test('chooses the plural form for the language', () => {
  const en = createTranslator({ items: { one: '{count} item', other: '{count} items' } })
  expect(en('items', { count: 1 })).toBe('1 item')
  expect(en('items', { count: 0 })).toBe('0 items')
  const pl = createTranslator({ items: { one: 'produkt', few: 'produkty', many: 'produktów', other: 'produktu' } }, { locale: 'pl' })
  expect([1, 2, 5, 22].map((count) => pl('items', { count })), 'Polish forms').toEqual(['produkt', 'produkty', 'produktów', 'produkty'])
}, { stage: 2 })

test('formats numbers for the locale', () => {
  const de = createTranslator({ total: 'Summe {sum}' }, { locale: 'de' })
  expect(de('total', { sum: 1234.5 })).toBe('Summe 1.234,5')
}, { stage: 2 })

test('uses the fallback for missing keys', () => {
  const en = createTranslator({ hello: 'Hello {name}', bye: 'Bye' })
  const pl = createTranslator({ hello: 'Witaj {name}' }, { locale: 'pl', fallback: en })
  expect(pl('hello', { name: 'Jan' })).toBe('Witaj Jan')
  expect(pl('bye')).toBe('Bye')
  expect(pl('nothing')).toBe('nothing')
}, { stage: 2 })

test('missing plural forms and missing counts', () => {
  const en = createTranslator({ items: { one: 'en one', other: 'en other' } })
  const t = createTranslator({ items: { other: '{count} rzeczy' } }, { locale: 'pl', fallback: en })
  expect(t('items', { count: 1 })).toBe('1 rzeczy')
  expect(t('items')).toBe('items')
  expect(t('items', { count: '1' })).toBe('items')
  expect(createTranslator({ items: { few: 'x' } }, { fallback: en })('items', { count: 1 })).toBe('en one')
}, { stage: 2, hidden: true })

test('fallback receives params and its own locale applies', () => {
  const de = createTranslator({ sum: '{n} {who}' }, { locale: 'de' })
  const t = createTranslator({}, { fallback: de })
  expect(t('sum', { n: 1000, who: '{n}' })).toBe('1.000 {n}')
}, { stage: 2, hidden: true })
