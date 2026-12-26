import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { api, type Letter } from '@/lib/api'
import { getLetters } from '@/lib/db'

type Own = Omit<Letter, 'page' | 'wall' | 'done'> & { read: boolean }

/** Something happened since you last looked: there is an answer, or your treat stands on the wall for everybody. */
export const isFresh = ({ answer, things, pinned, read }: Own) => !read && !!(answer || (things && pinned))

/** What you wrote to the team, with the answers. The server is asked only as long as an answer can still be news, or if you want to see all of them. */
export function useLetters(all = false): Own[] {
  const mine = useLiveQuery(getLetters) ?? []
  const [found, setFound] = useState<Omit<Own, 'read'>[]>([])
  const ids = mine.filter(({ read }) => all || !read).map(({ id }) => id).join()
  useEffect(() => {
    if (ids) void api<Omit<Own, 'read'>[]>('GET', `/messages?ids=${ids}`).then(setFound, () => {})
  }, [ids])
  return found.flatMap((letter) => {
    const own = mine.find(({ id }) => id === letter.id)
    return own ? [{ ...letter, read: own.read }] : []
  })
}
