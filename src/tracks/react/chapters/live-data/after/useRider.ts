import { useEffect, useState } from 'react'
import { openFeed, type Place } from './feed'

/** The place of the rider who brings this order, or nothing as long as we do not know it. */
export function useRider(order: number) {
  const [place, setPlace] = useState<Place>()

  useEffect(() => {
    const feed = openFeed(order)
    // The newest message counts, and that is not always the last one that arrives.
    feed.onmessage = (message) => setPlace((known) => (known && known.number >= message.number ? known : message))
    return () => feed.close()
  }, [order])

  return place
}
