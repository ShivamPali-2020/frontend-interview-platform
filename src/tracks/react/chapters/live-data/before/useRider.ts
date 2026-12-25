import { useEffect, useState } from 'react'
import { openFeed, type Place } from './feed'

/** The place of the rider who brings this order, or nothing as long as we do not know it. */
export function useRider(order: number) {
  const [place, setPlace] = useState<Place>()

  useEffect(() => {
    const feed = openFeed(order)
    feed.onmessage = (message) => setPlace(message)
    return () => feed.close()
  }, [order])

  return place
}
