import { useEffect, useRef, useState } from 'react'
import { MOST_BYTES, upload } from './api'

export type Photo = { key: number; file: File; url: string; status: 'waiting' | 'uploading' | 'done' | 'failed'; share: number; id?: string }

const AT_ONCE = 2

const isSame = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified

export function usePhotos() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [refused, setRefused] = useState<string[]>([])
  const running = useRef(new Map<number, AbortController>())
  const lastKey = useRef(0)
  const latest = useRef(photos)
  latest.current = photos

  // The list is the queue. Whenever it changes, somebody may begin.
  useEffect(() => {
    const waiting = photos.filter(({ key, status }) => status === 'waiting' && !running.current.has(key))
    for (const photo of waiting.slice(0, Math.max(0, AT_ONCE - running.current.size))) void send(photo)
  }, [photos])

  useEffect(() => () => {
    running.current.forEach((controller) => controller.abort())
    latest.current.forEach(({ url }) => URL.revokeObjectURL(url))
  }, [])

  // The key belongs to one place in the list. If that is gone, nothing happens.
  const change = (key: number, part: Partial<Photo>) => setPhotos((now) => now.map((photo) => (photo.key === key ? { ...photo, ...part } : photo)))

  async function send({ key, file }: Photo) {
    const controller = new AbortController()
    running.current.set(key, controller)
    change(key, { status: 'uploading', share: 0 })
    let end: Partial<Photo>
    try {
      const { id } = await upload(file, (share) => change(key, { share }), controller.signal)
      end = { status: 'done', id }
    } catch {
      end = { status: 'failed' }
    }
    running.current.delete(key)
    change(key, end)
  }

  return {
    photos,
    refused,
    add(files: Iterable<File>) {
      const problems: string[] = []
      const added: Photo[] = []
      for (const file of files) {
        if (!file.type.startsWith('image/')) problems.push(`${file.name} is not a photo`)
        else if (file.size > MOST_BYTES) problems.push(`${file.name} is too large`)
        else if (![...photos, ...added].some((photo) => isSame(photo.file, file))) {
          added.push({ key: ++lastKey.current, file, url: URL.createObjectURL(file), status: 'waiting', share: 0 })
        }
      }
      setRefused(problems)
      setPhotos([...photos, ...added])
    },
    remove({ key, url }: Photo) {
      running.current.get(key)?.abort()
      running.current.delete(key)
      URL.revokeObjectURL(url)
      setPhotos((now) => now.filter((photo) => photo.key !== key))
    },
    retry: ({ key }: Photo) => change(key, { status: 'waiting' }),
    moveUp: (index: number) => setPhotos((now) => now.toSpliced(index - 1, 2, now[index]!, now[index - 1]!)),
  }
}
