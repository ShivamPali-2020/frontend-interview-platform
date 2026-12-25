import { Fragment, useState, type SubmitEvent, type ReactNode } from 'react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'

/** Plays the browser, because this lab has no address bar of its own. You do not need to change it. */
export function Browser({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0)
  return (
    // The visitor was on another website before.
    <MemoryRouter initialEntries={['/another-website', '/']} initialIndex={1}>
      <Bar onLoad={() => setVisit(visit + 1)} />
      {/* A new key starts the app again, like a reload does. */}
      <Fragment key={visit}>
        <Page>{children}</Page>
      </Fragment>
    </MemoryRouter>
  )
}

function Bar({ onLoad }: { onLoad: () => void }) {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const address = pathname + search

  function open(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(String(new FormData(event.currentTarget).get('address')))
    onLoad()
  }

  return (
    <form className="browser" onSubmit={open}>
      <button type="button" className="quiet" onClick={() => navigate(-1)}>← Back</button>
      <button type="button" className="quiet" onClick={onLoad}>Reload</button>
      <input key={address} name="address" aria-label="Address" defaultValue={address} />
    </form>
  )
}

function Page({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  if (useLocation().pathname !== '/another-website') return children
  return (
    <>
      <h2>Another website</h2>
      <p>You have left Dabba.</p>
      <button className="quiet" onClick={() => navigate(1)}>Forward →</button>
    </>
  )
}
