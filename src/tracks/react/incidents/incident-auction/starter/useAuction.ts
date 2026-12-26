import { useEffect, useState } from 'react'
import { bid, load, subscribe, type Auction } from './auction'

/** The auction as it stands now, and a function to offer a price. */
export function useAuction() {
  const [auction, setAuction] = useState<Auction>()

  useEffect(() => {
    void load().then(setAuction)
    return subscribe(setAuction)
  }, [])

  const offer = (price: number) => void bid(price).then(setAuction)

  return { auction, offer }
}
