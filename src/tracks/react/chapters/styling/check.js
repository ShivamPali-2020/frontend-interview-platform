/** [red, green, blue, alpha] of any colour that a browser knows. */
function rgb(color) {
  const numbers = color.match(/^rgba?\(([^)]+)\)$/)?.[1].split(/[\s,/]+/).map(Number)
  if (numbers) return [...numbers, 1].slice(0, 4)
  const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

function brightness(color) {
  const [r, g, b] = rgb(color).map((n) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The first colour behind an element that is not transparent. */
function behind(element) {
  for (let e = element; e; e = e.parentElement) {
    const color = getComputedStyle(e).backgroundColor
    if (color && rgb(color)[3] > 0.5) return color
  }
  return 'rgb(255, 255, 255)'
}

function contrast(element) {
  const [light, dark] = [brightness(getComputedStyle(element).color), brightness(behind(element))].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

const texts = () => [...document.body.querySelectorAll('h1, h2, h3, p, span, b, strong, small, label, div')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))
const unreadable = () => texts().filter((e) => contrast(e) < 4.5).map((e) => e.textContent.trim())

/** Colours may change slowly, so it waits a moment. */
const allReadable = (when) => waitFor(() => {
  const [first] = unreadable()
  if (first) throw new Error(`"${first}" can hardly be read ${when}: the contrast is under 4.5 to 1`)
})

test('in the dark, every text can be read', async () => {
  mount()
  const paper = behind(screen.getByRole('heading', { name: 'Next lunches' }))
  await user.click(screen.getByRole('checkbox'))
  await waitFor(() => { if (brightness(behind(screen.getByRole('heading', { name: 'Next lunches' }))) > 0.1) throw new Error('The page should be dark') })
  expect(behind(screen.getByRole('heading', { name: 'Next lunches' })) !== paper, 'the page has changed').toBe(true)
  await allReadable('in the dark')
  expect(!!screen.getByText(/No peanuts/), 'the warning is there').toBe(true)
})

test('in the light, too', async () => {
  mount()
  await allReadable('in the light')
  await user.click(screen.getByRole('checkbox'))
  await user.click(screen.getByRole('checkbox'))
  await waitFor(() => { if (brightness(behind(screen.getByRole('heading', { name: 'Next lunches' }))) < 0.7) throw new Error('The page should be light again') })
  await allReadable('in the light')
})

test('the components know neither the theme nor a colour', () => {
  for (const name of ['Board.tsx', 'Lunch.tsx']) {
    const code = (files[name] ?? '').replace(/\/\*[^]*?\*\/|\/\/.*/g, '')
    expect(/\bdark\b/.test(code), `${name} asks whether it is dark`).toBe(false)
    expect(code.match(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/i)?.[0] ?? 'none', `the first colour in ${name}`).toBe('none')
  }
})
