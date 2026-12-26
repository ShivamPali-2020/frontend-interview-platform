const ROW = 60
/** Pages of 50. Only the pages in `fails` go wrong, each of them once. */
function start({ pages = 40, fails = [], wait = 0 } = {}) {
  const calls = []
  const arrivals = new Set()
  mount({
    'settings.ts': { ROW, HEIGHT: 600 },
    'api.ts': {
      loadParcels: async (cursor) => {
        calls.push(cursor)
        const page = Number(cursor ?? 0)
        await sleep(wait)
        if (fails.includes(page)) { fails.splice(fails.indexOf(page), 1); throw new Error('no') }
        return { parcels: Array.from({ length: 50 }, (_, i) => ({ id: `P${page * 50 + i + 1}`, city: 'Pune' })), next: page + 1 < pages ? String(page + 1) : undefined }
      },
      onArrival: (listener) => { arrivals.add(listener); return () => void arrivals.delete(listener) },
    },
  })
  return { calls, arrivals, arrive: async (id) => { for (const listener of arrivals) listener({ id, city: 'Goa' }); await sleep(50) } }
}
const list = () => screen.getByRole('list', { name: 'Parcels' })
const items = () => within(list()).queryAllByRole('listitem')
const ids = () => items().map((item) => item.textContent.match(/P\d+|N\d+/)[0])
const row = (id) => items().find((item) => new RegExp(`${id}\\b`).test(item.textContent))
const scroll = async (rows) => { list().scrollTop = rows * ROW; fireEvent.scroll(list()); await sleep(50) }
const ready = () => waitFor(() => expect(items().length > 0, 'rows are there').toBe(true))

test('draws only what one can see', async () => {
  start()
  await ready()
  expect(ids()[0], 'first row').toBe('P1')
  expect(['P10', 'P1', 'P5'].map((id) => !!row(id)), 'P10, P1 and P5 in the page').toEqual([true, true, true])
  expect(items().length, 'rows at the top').toBeAtMost(15)
  await scroll(20)
  expect(['P21', 'P25', 'P30'].map((id) => !!row(id)), 'P21, P25 and P30 after scrolling by 20 rows').toEqual([true, true, true])
  expect(items().length, 'rows in the middle').toBeAtMost(21)
})

test('the list is as long as everything that is loaded', async () => {
  start()
  await ready()
  expect(screen.getByTestId('all').style.height, 'height').toBe(`${50 * ROW}px`)
  await scroll(20)
  expect([row('P25').style.top, row('P25').getAttribute('aria-posinset')], 'top and aria-posinset of P25').toEqual([`${24 * ROW}px`, '25'])
})

test('loads the next page in time', async () => {
  const { calls } = start({ wait: 300 })
  await ready()
  expect(calls, 'cursors at first').toEqual([undefined])
  await scroll(30)
  expect(calls.length, 'pages with ten rows left').toBe(1)
  await scroll(31)
  await scroll(32)
  screen.getByText('Loading…')
  expect(calls, 'cursors with nine rows left').toEqual([undefined, '1'])
  await waitFor(() => expect(screen.getByTestId('all').style.height, 'height').toBe(`${100 * ROW}px`))
  await sleep(50)
  expect(calls.length, 'pages afterwards').toBe(2)
})

test('a failed page can be loaded again', async () => {
  const { calls } = start({ fails: [1] })
  await ready()
  await scroll(38)
  expect((await screen.findByRole('alert')).textContent, 'alert').toBe('Could not load parcels')
  await scroll(39)
  expect(calls.length, 'pages without a click').toBe(2)
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  await waitFor(() => expect(screen.getByTestId('all').style.height, 'height').toBe(`${100 * ROW}px`))
  expect([calls, screen.queryByRole('alert')], 'cursors and alert').toEqual([[undefined, '1', '1'], null])
})

test('a tick outlives its row', async () => {
  start()
  await ready()
  await user.click(screen.getByRole('checkbox', { name: 'Checked P2' }))
  await scroll(25)
  expect(screen.queryByRole('checkbox', { name: 'Checked P2' }), 'P2 far away').toBe(null)
  await scroll(0)
  expect(['P1', 'P2', 'P3'].map((id) => screen.getByRole('checkbox', { name: `Checked ${id}` }).checked), 'P1, P2, P3').toEqual([false, true, false])
})

test('short lists, half rows and the end', async () => {
  const { calls } = start({ pages: 2 })
  await ready()
  await scroll(20.5)
  expect([!!row('P21'), !!row('P31'), items().length <= 21]).toEqual([true, true, true])
  await scroll(40)
  await waitFor(() => screen.getByText('That is all'))
  await scroll(90)
  expect([ids().at(-1), calls.length, screen.queryByText('Loading…')]).toEqual(['P100', 2, null])
}, { hidden: true })

test('new parcels do not move what one reads', async () => {
  const { arrive } = start()
  await ready()
  await scroll(20)
  await arrive('N1')
  expect([list().scrollTop / ROW, row('P25').style.top], 'scrolled rows, and top of P25').toEqual([21, `${25 * ROW}px`])
  screen.getByRole('button', { name: '1 new parcel' })
  await arrive('N2')
  await user.click(screen.getByRole('button', { name: '2 new parcels' }))
  expect([list().scrollTop, ids().slice(0, 3)], 'after the click').toEqual([0, ['N2', 'N1', 'P1']])
  expect(screen.queryByRole('button', { name: /new parcel/ }), 'button afterwards').toBe(null)
}, { stage: 2 })

test('at the top, new parcels are there at once', async () => {
  const { arrive } = start()
  await ready()
  await arrive('N1')
  expect([ids()[0], list().scrollTop, screen.queryByRole('button', { name: /new parcel/ })], 'first row, place and button').toEqual(['N1', 0, null])
  await scroll(5)
  await arrive('N2')
  screen.getByRole('button', { name: '1 new parcel' })
  await scroll(0)
  expect(screen.queryByRole('button', { name: /new parcel/ }), 'button after scrolling to the top').toBe(null)
}, { stage: 2 })

test('back from a parcel to the same place', async () => {
  const { calls } = start()
  await ready()
  await scroll(38)
  await waitFor(() => expect(screen.getByTestId('all').style.height).toBe(`${100 * ROW}px`))
  await user.click(screen.getByRole('checkbox', { name: 'Checked P40' }))
  await user.click(screen.getByRole('button', { name: 'Open P41' }))
  screen.getByRole('heading', { name: 'Parcel P41' })
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect([list().scrollTop / ROW, !!row('P41'), screen.getByRole('checkbox', { name: 'Checked P40' }).checked], 'scrolled rows, P41, and the tick at P40').toEqual([38, true, true])
  await sleep(30)
  expect(calls.length, 'loaded pages').toBe(2)
}, { stage: 2 })

test('parcels that come in during a visit elsewhere, and while loading', async () => {
  const { arrive, calls } = start({ wait: 80 })
  await ready()
  await scroll(35)
  await arrive('N1')
  await waitFor(() => expect(screen.getByTestId('all').style.height).toBe(`${101 * ROW}px`))
  expect([list().scrollTop / ROW, new Set(ids()).size === ids().length, calls.length]).toEqual([36, true, 2])
  start({ wait: 0 })
  await sleep(30)
  expect(document.querySelectorAll('[data-testid=all]').length).toBe(1)
}, { stage: 2, hidden: true })
