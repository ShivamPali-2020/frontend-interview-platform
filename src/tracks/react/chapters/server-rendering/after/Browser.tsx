import { useEffect, useRef, useState, type ComponentType } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

/** Plays a server and a slow network. You do not have to change this file. */
export function Browser({ page: Page }: { page: ComponentType }) {
  const frame = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState('HTML from the server. You can read it, but React has not started yet.')

  useEffect(() => {
    const page = document.createElement('div')
    page.innerHTML = renderToString(<Page />)
    frame.current!.replaceChildren(page)

    let root: Root | undefined
    const timer = setTimeout(() => {
      setStatus('Hydrated. The server HTML was reused, and the buttons work.')
      root = hydrateRoot(page, <Page />, {
        onRecoverableError: () => setStatus('Mismatch. React threw the server HTML away and built the page again.'),
      })
    }, 1500)
    return () => {
      clearTimeout(timer)
      root?.unmount()
    }
  }, [Page])

  return (
    <>
      <p role="status"><small>{status}</small></p>
      <div ref={frame} className="card" />
    </>
  )
}
