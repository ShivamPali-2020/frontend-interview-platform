import { useEffect, useState } from 'react'
import { getPosts, setLiked, type Post } from './api'

export function Feed() {
  const [posts, setPosts] = useState<Post[]>([])
  const [next, setNext] = useState<string>()

  // TODO: every answer is glued to the end, whatever is in it.
  async function load(after?: string) {
    const answer = await getPosts(after)
    setPosts((all) => [...all, ...answer.posts])
    setNext(answer.next)
  }

  useEffect(() => {
    load()
  }, [])

  // TODO: the heart waits for the server, and an old answer can undo it.
  async function like(post: Post) {
    await setLiked(post.id, !post.liked)
    setPosts((all) => all.map((p) => (p === post ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p)))
  }

  return (
    <>
      <div role="feed" aria-label="Birds" className="space-y-3">
        {posts.map((post, i) => (
          <article key={i} className="rounded-xl border border-gray-300 p-4">
            <h2 className="font-semibold">{post.bird}</h2>
            <p className="text-sm text-gray-600">by {post.author}</p>
            <p className="mt-2 flex items-center gap-3">
              <button aria-pressed={post.liked} onClick={() => like(post)} className="rounded-full border px-3 py-1 text-sm aria-pressed:bg-pink-200">Like</button>
              <span>{post.likes} likes</span>
            </p>
          </article>
        ))}
      </div>
      {next ? <button onClick={() => load(next)} className="mt-4 rounded-full bg-black px-4 py-2 text-white disabled:opacity-40">Show more</button> : <p className="mt-4">You have seen everything</p>}
    </>
  )
}
