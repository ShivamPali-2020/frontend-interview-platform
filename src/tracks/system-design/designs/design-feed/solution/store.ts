import type { Answer, Post } from './api'

/** Everything that happens gets a number, so that one can say what came first. */
type Store = {
  now: number
  /** Every post once. */
  posts: Record<string, Post>
  /** When the server knew about a like. As long as it is being saved, that is never. */
  likeKnown: Record<string, number>
  /** The ids of every answer, without those that have a place already. */
  pages: string[][]
  next?: string
  /** The first answer that is in the page. */
  top: number
  loading: boolean
  alert?: string
}

export const empty: Store = { now: 0, posts: {}, likeKnown: {}, pages: [], top: 0, loading: false }

export type Event =
  | { type: 'asked' }
  | { type: 'answered'; answer: Answer; asked: number; room: number }
  | { type: 'not answered' }
  | { type: 'moved'; by: 1 | -1 }
  | { type: 'liked'; id: string; liked: boolean }
  | { type: 'like saved'; id: string }
  | { type: 'like refused'; id: string }

/** What somebody sees right after a tap. */
const withLike = (post: Post, liked: boolean): Post => ({ ...post, liked, likes: post.likes + Number(liked) - Number(post.liked) })

export function reduce(store: Store, event: Event): Store {
  const now = store.now + 1
  switch (event.type) {
    case 'asked':
      return { ...store, now, loading: true, alert: undefined }
    case 'answered': {
      const { answer, asked, room } = event
      const posts = { ...store.posts }
      const fresh: string[] = []
      for (const post of answer.posts) {
        const known = posts[post.id]
        if (!known) fresh.push(post.id)
        // An answer cannot know about a like that was saved after its question.
        const knows = asked > (store.likeKnown[post.id] ?? -1)
        posts[post.id] = known && !knows ? { ...post, liked: known.liked, likes: known.likes } : post
      }
      const pages = [...store.pages, fresh]
      return { ...store, now, posts, pages, next: answer.next, loading: false, top: Math.max(0, pages.length - room) }
    }
    case 'not answered':
      return { ...store, now, loading: false, alert: 'Could not load more birds' }
    case 'moved':
      return { ...store, now, top: store.top + event.by }
    case 'liked': {
      const { id, liked } = event
      return { ...store, now, posts: { ...store.posts, [id]: withLike(store.posts[id]!, liked) }, likeKnown: { ...store.likeKnown, [id]: Infinity }, alert: undefined }
    }
    case 'like saved':
      return { ...store, now, likeKnown: { ...store.likeKnown, [event.id]: now } }
    case 'like refused': {
      const post = store.posts[event.id]!
      return { ...store, now, posts: { ...store.posts, [event.id]: withLike(post, !post.liked) }, likeKnown: { ...store.likeKnown, [event.id]: now }, alert: 'Your like was not saved' }
    }
  }
}
