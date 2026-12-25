import { useState, useSyncExternalStore, type SubmitEvent } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'

/** Plays the browser, because this lab has no address bar of its own. You do not need to change it. */
export function Browser({ routes, start }: { routes: RouteObject[]; start: string }) {
  const open = (address: string) => ({ id: Date.now(), router: createMemoryRouter(routes, { initialEntries: [address] }) })
  const [{ id, router }, setVisit] = useState(() => open(start))
  const { pathname, search } = useSyncExternalStore(router.subscribe, () => router.state.location)
  const address = pathname + search

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setVisit(open(String(new FormData(event.currentTarget).get('address'))))
  }

  return (
    <>
      <form className="browser" onSubmit={submit}>
        <button type="button" className="quiet" onClick={() => router.navigate(-1)}>← Back</button>
        {/* A reload starts the app again. Only the address survives. */}
        <button type="button" className="quiet" onClick={() => setVisit(open(address))}>Reload</button>
        <input key={address} name="address" aria-label="Address" defaultValue={address} />
      </form>
      <RouterProvider key={id} router={router} />
    </>
  )
}
