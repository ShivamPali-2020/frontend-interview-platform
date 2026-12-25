import { useEffect, useEffectEvent, useReducer, useRef } from 'react'
import { getPosts, MAX_PAGES, setLiked, type Post } from './api'
import { empty, reduce } from './store'

export function useFeed() {
  const [store, tell] = useReducer(reduce, empty)
  const { now, posts, pages, top, next, loading, alert, likeKnown } = store
  // State arrives with the next picture. Two quick taps are faster.
  const open = useRef(false)

  async function ask() {
    if (open.current) return
    open.current = true
    tell({ type: 'asked' })
    try {
      tell({ type: 'answered', answer: await getPosts(next), asked: now + 1, room: MAX_PAGES })
    } catch {
      tell({ type: 'not answered' })
    }
    open.current = false
  }
  const start = useEffectEvent(ask)
  useEffect(() => void start(), [])

  async function like({ id, liked }: Post) {
    tell({ type: 'liked', id, liked: !liked })
    try {
      await setLiked(id, !liked)
      tell({ type: 'like saved', id })
    } catch {
      tell({ type: 'like refused', id })
    }
  }

  const below = top + MAX_PAGES < pages.length
  return {
    shown: pages.slice(top, top + MAX_PAGES).flat().map((id) => posts[id]!),
    isSaving: (id: string) => likeKnown[id] === Infinity,
    like,
    loading,
    alert,
    more: below || next || !pages.length ? () => (below ? tell({ type: 'moved', by: 1 }) : ask()) : undefined,
    earlier: top > 0 ? () => tell({ type: 'moved', by: -1 }) : undefined,
  }
}
