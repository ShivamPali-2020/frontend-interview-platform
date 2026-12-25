import { useEffect, useRef, useState } from 'react'

export function Options({ dish, onCancel }: { dish: string; onCancel: () => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // A click outside closes the menu.
  useEffect(() => {
    if (!open) return
    function close(e: PointerEvent) {
      if (!box.current!.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <div ref={box} style={{ position: 'relative' }}>
      <button className="quiet" aria-label={`Options for ${dish}`} aria-expanded={open} onClick={() => setOpen(!open)}>⋯</button>
      {open && (
        <div className="card" style={{ position: 'absolute', top: '100%', right: 0, width: 170, display: 'grid', gap: 6, zIndex: 9999 }}>
          <button className="quiet">Change the day</button>
          <button className="quiet">Pause for a week</button>
          <button onClick={onCancel}>Cancel the order</button>
        </div>
      )}
    </div>
  )
}
