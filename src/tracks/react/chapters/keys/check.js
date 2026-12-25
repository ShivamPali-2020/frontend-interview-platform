test('the note stays with Asha when Imran is done', async () => {
  mount()
  await user.type(screen.getByLabelText('Note for Asha'), 'no peanuts')
  await user.click(within(screen.getByText('Imran').closest('li')).getByRole('button', { name: 'Done' }))
  expect(screen.getByLabelText('Note for Asha').value, 'the note for Asha').toBe('no peanuts')
  expect(screen.getByLabelText('Note for Ravi').value, 'the note for Ravi').toBe('')
})
