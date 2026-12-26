// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { tellErrors } from './errors'
import { sleep } from './harness'

test('where a browser hides errors, they come with their message', async () => {
  // As Safari does it in a locked frame.
  window.reportError = () => void window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.' }))
  tellErrors()

  const said: string[] = []
  window.addEventListener('error', ({ message }) => said.push(message))
  const click = () => {
    throw new TypeError('in a listener')
  }
  document.body.addEventListener('click', click)
  document.body.click()
  document.body.removeEventListener('click', click)
  document.body.click()
  setTimeout((name: string) => { throw new Error(`in a ${name}`) }, 0, 'timer')
  await sleep(5)
  expect(said).toEqual(['Uncaught TypeError: in a listener', 'Uncaught Error: in a timer'])
})
