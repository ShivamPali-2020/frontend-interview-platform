import type { Place } from './data'

/** All doors below a place, or the place itself if it is a door. */
export const doorsOf = (place: Place): Place[] => (place.children ? place.children.flatMap(doorsOf) : [place])

/** Only the doors that match, and the groups that lead to them. */
export function findDoors(places: Place[], text: string): Place[] {
  return places.flatMap((place) => {
    if (!place.children) return place.name.toLowerCase().includes(text) ? [place] : []
    const children = findDoors(place.children, text)
    return children.length ? [{ ...place, children }] : []
  })
}
