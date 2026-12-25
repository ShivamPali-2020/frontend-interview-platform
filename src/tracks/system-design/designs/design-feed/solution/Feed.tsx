import { useFeed } from './useFeed'

const button = 'rounded-full bg-black px-4 py-2 text-white disabled:opacity-40'

export function Feed() {
  const { shown, isSaving, like, loading, alert, more, earlier } = useFeed()
  return (
    <>
      {earlier && <button onClick={earlier} className={`${button} mb-4`}>Show earlier</button>}
      <div role="feed" aria-label="Birds" aria-busy={loading} className="space-y-3">
        {shown.map((post) => (
          <article key={post.id} className="rounded-xl border border-gray-300 p-4">
            <h2 className="font-semibold">{post.bird}</h2>
            <p className="text-sm text-gray-600">by {post.author}</p>
            <p className="mt-2 flex items-center gap-3">
              <button aria-pressed={post.liked} disabled={isSaving(post.id)} onClick={() => like(post)} className="rounded-full border px-3 py-1 text-sm aria-pressed:bg-pink-200">Like</button>
              <span>{post.likes} likes</span>
            </p>
          </article>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {alert && <p role="alert" className="text-red-700">{alert}</p>}
        {more ? <button onClick={more} disabled={loading} className={button}>Show more</button> : <p>You have seen everything</p>}
      </div>
    </>
  )
}
