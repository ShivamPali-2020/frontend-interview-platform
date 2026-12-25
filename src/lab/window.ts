import { useCallback, useState, type CSSProperties } from 'react'

type Room = { width: number; height: number }

/** How much room an element has, now and after every change. */
export function useRoom() {
  const [room, setRoom] = useState<Room>()
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setRoom(entry!.contentRect))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [room, ref] as const
}

/** For a frame that has a width of its own, like a phone, and is at least `low` pixels high. Where there is less room, it gets smaller, as if you stepped back. */
export function fit(room: Room, width: number, low = 1): CSSProperties {
  const scale = Math.min(1, room.width / width, room.height / low)
  return { width, height: room.height / scale, marginLeft: (room.width - width * scale) / 2, transform: `scale(${scale})`, transformOrigin: '0 0' }
}
