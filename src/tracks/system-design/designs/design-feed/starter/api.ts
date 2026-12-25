export type Post = { id: string; bird: string; author: string; likes: number; liked: boolean }
/** `next` leads to the posts after these. Without it, this is the end. */
export type Answer = { posts: Post[]; next?: string }

/** So many answers may be in the page at the same time. */
export const MAX_PAGES = 3

const BIRDS = ['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul', 'Drongo', 'Barbet', 'Roller', 'Myna', 'Koel', 'Egret', 'Hornbill', 'Shikra']
const server: Post[] = Array.from({ length: 40 }, (_, i) => ({ id: `p${40 - i}`, bird: BIRDS[i % BIRDS.length]!, author: ['Asha', 'Ravi', 'Zoya'][i % 3]!, likes: (i * 7) % 23, liked: false }))
const slow = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms * (0.6 + Math.random())))

/** Every now and then, people like something, and an old post comes back to the top. */
export async function getPosts(after?: string): Promise<Answer> {
  const from = after ? server.findIndex((post) => post.id === after) + 1 : 0
  const posts = server.slice(from, from + 4).map((post) => ({ ...post }))
  await slow(900)
  if (Math.random() < 0.1) throw new Error('Service unavailable')
  if (after) posts.unshift({ ...server[Math.floor(Math.random() * from)]! })
  return { posts, next: from + 4 < server.length ? posts.at(-1)!.id : undefined }
}

export async function setLiked(id: string, liked: boolean): Promise<void> {
  await slow(500)
  if (Math.random() < 0.15) throw new Error('Service unavailable')
  const post = server.find((p) => p.id === id)!
  post.likes += Number(liked) - Number(post.liked)
  post.liked = liked
}
