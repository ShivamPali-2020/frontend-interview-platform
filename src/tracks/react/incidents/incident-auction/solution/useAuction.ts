import { useEffect, useState } from 'react'
import { bid, load, subscribe, type Auction } from './auction'

/** The versions begin at 1 again when the server starts. So they only count within one session. */
const isNewer = (a: Auction, b: Auction) => (a.session === b.session ? a.version > b.version : a.session > b.session)

/** The auction as it stands now, and a function to offer a price. */
export function useAuction() {
  const [auction, setAuction] = useState<Auction>()

  /** Three ways lead here, and none of them waits for the others. What arrives last need not be the newest. */
  const take = (next: Auction) => setAuction((now) => (now && !isNewer(next, now) ? now : next))

  useEffect(() => {
    void load().then(take)
    return subscribe(take)
  }, [])

  const offer = (price: number) => void bid(price).then(take)

  return { auction, offer }
}
