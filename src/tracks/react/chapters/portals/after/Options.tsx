import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export function Options({ dish, onCancel }: { dish: string; onCancel: () => void }) {
  const [place, setPlace] = useState<{ top: number; right: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  // A click outside closes the menu. On the page, the menu is not inside of anything here, so it has to be asked, too.
  useEffect(() => {
    if (!place) return
    function close(e: PointerEvent) {
      const inside = [button, menu].some((ref) => ref.current?.contains(e.target as Node))
      if (!inside) setPlace(null)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [place])

  function toggle() {
    const { bottom, right } = button.current!.getBoundingClientRect()
    setPlace(place ? null : { top: bottom + 4, right: document.documentElement.clientWidth - right })
  }

  return (
    <>
      <button ref={button} className="quiet" aria-label={`Options for ${dish}`} aria-expanded={!!place} onClick={toggle}>⋯</button>
      {place && createPortal(
        <div ref={menu} className="card" style={{ position: 'fixed', ...place, width: 170, display: 'grid', gap: 6 }}>
          <button className="quiet">Change the day</button>
          <button className="quiet">Pause for a week</button>
          <button onClick={onCancel}>Cancel the order</button>
        </div>,
        document.body,
      )}
    </>
  )
}
