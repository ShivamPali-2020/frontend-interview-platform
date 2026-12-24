import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { isOnTop, openLayer } from './layers'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'

type ModalProps = { title: string; onClose: () => void; children: ReactNode }

/** Focus starts on the element marked with data-autofocus, or on the first control. */
export function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)
  // Always sees the latest onClose, without making the effect run again.
  const close = useEffectEvent(onClose)

  useEffect(() => {
    const opener = document.activeElement
    const layer = openLayer()
    const controls = () => [...panel.current!.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const first = panel.current!.querySelector<HTMLElement>('[data-autofocus]') ?? controls()[0] ?? panel.current!
    first.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (!isOnTop(layer)) return
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab') return
      event.preventDefault()
      const all = controls()
      const index = all.indexOf(document.activeElement as HTMLElement)
      const next = event.shiftKey ? (index <= 0 ? all.length - 1 : index - 1) : (index + 1) % all.length
      all[next]?.focus()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      // Release the page first: an element inside something inert cannot take focus.
      layer.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  return createPortal(
    <div
      data-testid="backdrop"
      className="fixed inset-0 grid place-items-center bg-black/50"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="max-w-sm rounded-xl bg-white p-6">
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  )
}
