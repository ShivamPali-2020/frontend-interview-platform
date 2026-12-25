function start(work = async () => ({ name: 'Asha' })) {
  const calls = []
  mount({ 'api.ts': { login: (...args) => { calls.push(args); return work(...args) } } })
  return calls
}
const email = () => screen.getByLabelText('Email')
const password = () => screen.getByLabelText('Password')
const submit = () => user.click(screen.getByRole('button', { name: 'Log in' }))
const describedBy = (field) => (field.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')

test('logs in with the button', async () => {
  const calls = start()
  await user.type(email(), '  asha@clinic.com ')
  await user.type(password(), 'secret')
  await submit()
  await screen.findByText('Welcome, Asha')
  expect(calls, 'login calls').toEqual([['asha@clinic.com', 'secret']])
  expect(screen.queryByLabelText('Email'), 'email field after login').toBe(null)
})

test('logs in with Enter', async () => {
  const calls = start()
  await user.type(email(), 'a@b.co')
  await user.type(password(), 'x{Enter}')
  await screen.findByText('Welcome, Asha')
  expect(calls.length, 'login calls').toBe(1)
})

test('explains empty fields on submit', async () => {
  const calls = start()
  await submit()
  await screen.findByText('Enter a valid email')
  screen.getByText('Enter your password')
  expect(calls.length, 'login calls').toBe(0)
  expect(email().getAttribute('aria-invalid'), 'aria-invalid').toBe('true')
  expect(describedBy(email()).includes('Enter a valid email'), 'email points to its error').toBe(true)
})

test('shows the server error and keeps the email', async () => {
  start(async () => { throw new Error('Wrong email or password') })
  await user.type(email(), 'a@b.co')
  await user.type(password(), 'x')
  await submit()
  const alert = await screen.findByRole('alert')
  expect(alert.textContent, 'alert').toBe('Wrong email or password')
  expect(email().value, 'email').toBe('a@b.co')
})

test('errors wait for submit, then follow the typing', async () => {
  start()
  await user.type(email(), 'asha')
  await user.tab()
  expect(screen.queryByText('Enter a valid email')).toBe(null)
  await submit()
  await screen.findByText('Enter a valid email')
  await user.type(email(), '@clinic.com')
  await waitFor(() => expect(screen.queryByText('Enter a valid email')).toBe(null))
  expect(email().getAttribute('aria-invalid') === 'true').toBe(false)
  screen.getByText('Enter your password')
}, { hidden: true })

test('rejects emails that only look right', async () => {
  const calls = start()
  await user.type(password(), 'x')
  for (const value of ['asha@clinic', '@clinic.com', 'asha.clinic.com']) {
    await user.clear(email())
    await user.type(email(), value)
    await submit()
    await screen.findByText('Enter a valid email')
  }
  expect(calls.length).toBe(0)
}, { hidden: true })

test('waits without sending twice', async () => {
  let finish
  const calls = start(() => new Promise((resolve) => { finish = resolve }))
  await user.type(email(), 'a@b.co')
  await user.type(password(), 'x')
  await submit()
  const button = await screen.findByRole('button', { name: 'Logging in…' })
  expect(button.disabled, 'disabled').toBe(true)
  await user.type(email(), '{Enter}')
  fireEvent.submit(email().form)
  expect(calls.length, 'login calls').toBe(1)
  finish({ name: 'Asha' })
  await screen.findByText('Welcome, Asha')
}, { stage: 2 })

test('shows and hides the password', async () => {
  const calls = start()
  await user.type(password(), 'secret')
  await user.click(screen.getByRole('button', { name: 'Show password' }))
  expect([password().type, password().value], 'type and value').toEqual(['text', 'secret'])
  await user.click(screen.getByRole('button', { name: 'Hide password' }))
  expect(password().type, 'type').toBe('password')
  expect(screen.queryByText('Enter a valid email'), 'error').toBe(null)
  expect(calls.length, 'login calls').toBe(0)
}, { stage: 2 })

test('moves focus to the first problem', async () => {
  start()
  await submit()
  await waitFor(() => expect(document.activeElement === email(), 'email focused').toBe(true))
  await user.type(email(), 'a@b.co')
  await submit()
  await waitFor(() => expect(document.activeElement === password(), 'password focused').toBe(true))
}, { stage: 2 })

test('recovers after a refusal', async () => {
  let attempt = 0
  start(async () => { if (++attempt === 1) throw new Error('No'); return { name: 'Asha' } })
  await user.type(email(), 'a@b.co')
  await user.type(password(), 'wrong')
  await submit()
  await screen.findByRole('alert')
  await waitFor(() => expect([password().value, document.activeElement === password()]).toEqual(['', true]))
  await user.type(password(), 'right{Enter}')
  await screen.findByText('Welcome, Asha')
}, { stage: 2, hidden: true })
