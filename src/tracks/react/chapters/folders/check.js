const folderOf = (path) => path.split('/').slice(0, -1).join('/')

test('everything about the cart lives in features/cart', () => {
  const folders = Object.keys(files).filter((path) => /cart|coupon/i.test(path)).map(folderOf)
  expect([...new Set(folders)], 'folders with cart code').toEqual(['features/cart'])
})

test('App uses features only through their front door', () => {
  const imports = [...files['App.tsx'].matchAll(/from '(\.[^']+)'/g)].map((match) => match[1])
  const deep = imports.filter((path) => !/^\.\/(features\/[\w-]+(\/index)?|shared\/.+)$/.test(path))
  expect(deep, 'imports that go around it').toEqual([])
})

test('the menu does not look inside the cart', () => {
  const menu = Object.entries(files).filter(([path]) => path.startsWith('features/menu/'))
  expect(menu.length > 0, 'a menu feature exists').toBe(true)
  expect(menu.filter(([, code]) => /\/cart\/|coupon'/.test(code)).map(([path]) => path), 'menu files that do').toEqual([])
})

test('the app works as before', async () => {
  mount()
  await user.click(screen.getAllByRole('button', { name: 'Add' })[1])
  screen.getByText('To pay: ₹162')
})
