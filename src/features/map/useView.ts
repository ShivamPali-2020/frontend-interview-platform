import { animate } from 'motion/react'
import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { useCalm } from '@/design/look'

export type View = { x: number; y: number; scale: number }
export type Area = { x: number; y: number; width: number; height: number }

const DOTS = 26
// Coming back from an exercise, you find the board as you left it.
let last: View | undefined

/** Moving and zooming a board. It changes the styles directly, because React would be too slow for every step of the mouse. */
export function useView(start: (width: number) => Area) {
  const board = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const view = useRef<View>(last ?? { x: 0, y: 0, scale: 1 })
  const gliding = useRef<{ stop: () => void }>(undefined)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const moved = useRef(0)
  const calm = useCalm()

  function show(next: View) {
    const { x, y, scale } = (view.current = last = next)
    world.current!.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    // What should stay readable divides its size by this.
    world.current!.style.setProperty('--zoom', String(scale))
    // The dots belong to the board. When they come too close together, every second one is left out.
    let step = DOTS * scale
    while (step < 18) step *= 2
    board.current!.style.backgroundSize = `${step}px ${step}px`
    board.current!.style.backgroundPosition = `${x - step / 2}px ${y - step / 2}px`
  }

  function move(next: View) {
    gliding.current?.stop()
    show(next)
  }

  function glide(to: View) {
    gliding.current?.stop()
    if (calm) return show(to)
    const from = view.current
    const between = (a: number, b: number, t: number) => a + (b - a) * t
    gliding.current = animate(0, 1, { duration: 0.7, ease: [0.3, 0.9, 0.3, 1], onUpdate: (t) => show({ x: between(from.x, to.x, t), y: between(from.y, to.y, t), scale: between(from.scale, to.scale, t) }) })
  }

  /** Keeps a point of the window where it is: the mouse, or the middle between two fingers. */
  function zoomed(factor: number, clientX: number, clientY: number): View {
    const area = board.current!.getBoundingClientRect()
    const { x, y, scale } = view.current
    const next = Math.max(0.12, Math.min(2.2, scale * factor))
    const [px, py] = [clientX - area.x, clientY - area.y]
    return { x: px - ((px - x) * next) / scale, y: py - ((py - y) * next) / scale, scale: next }
  }

  function zoom(factor: number) {
    const { x, y, width, height } = board.current!.getBoundingClientRect()
    glide(zoomed(factor, x + width / 2, y + height / 2))
  }

  function fitted(area: Area): View {
    const { width, height } = board.current!.getBoundingClientRect()
    // Never zero or less, not even while the board has no size yet.
    const scale = Math.max(0.02, Math.min(1.1, (width - 60) / area.width, (height - 60) / area.height))
    return { x: (width - area.width * scale) / 2 - area.x * scale, y: (height - area.height * scale) / 2 - area.y * scale, scale }
  }

  /** The point of the board in the middle of the window. */
  function middle() {
    const { width, height } = board.current!.getBoundingClientRect()
    const { x, y, scale } = view.current
    return { x: (width / 2 - x) / scale, y: (height / 2 - y) / scale }
  }

  useEffect(() => {
    const element = board.current!
    show(last ?? fitted(start(element.clientWidth)))

    // React listens to the wheel passively, and then the page would zoom as well.
    function wheel(event: WheelEvent) {
      event.preventDefault()
      if (event.ctrlKey || event.metaKey) return move(zoomed(Math.exp(-event.deltaY * 0.012), event.clientX, event.clientY))
      const { x, y, scale } = view.current
      move({ x: x - event.deltaX, y: y - event.deltaY, scale })
    }
    /** With the keyboard, the board follows. */
    function focus({ target }: FocusEvent) {
      if (!(target instanceof HTMLElement) || !world.current!.contains(target) || !target.matches(':focus-visible')) return
      // The browser scrolls to what has the focus, but here only the view may move.
      element.scrollTo(0, 0)
      const area = element.getBoundingClientRect()
      const { x, y, right, bottom, width, height } = target.getBoundingClientRect()
      if (x > area.x && y > area.y && right < area.right && bottom < area.bottom) return
      const now = view.current
      glide({ ...now, x: now.x + area.x + area.width / 2 - x - width / 2, y: now.y + area.y + area.height / 2 - y - height / 2 })
    }
    element.addEventListener('wheel', wheel, { passive: false })
    element.addEventListener('focusin', focus)
    return () => {
      gliding.current?.stop()
      element.removeEventListener('wheel', wheel)
      element.removeEventListener('focusin', focus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const release = (event: PointerEvent) => void fingers.current.delete(event.pointerId)
  const events = {
    onPointerDownCapture() {
      if (!fingers.current.size) moved.current = 0
    },
    onPointerDown(event: PointerEvent) {
      if (event.button) return
      fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    },
    onPointerMove(event: PointerEvent) {
      const before = fingers.current.get(event.pointerId)
      if (!before) return
      const now = { x: event.clientX, y: event.clientY }
      moved.current += Math.hypot(now.x - before.x, now.y - before.y)
      // Only now it is certain that this is no click.
      if (moved.current > 5) board.current!.setPointerCapture(event.pointerId)
      const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1]
      fingers.current.set(event.pointerId, now)
      if (other) return move(zoomed(Math.hypot(now.x - other.x, now.y - other.y) / Math.hypot(before.x - other.x, before.y - other.y), (now.x + other.x) / 2, (now.y + other.y) / 2))
      const { x, y, scale } = view.current
      move({ x: x + now.x - before.x, y: y + now.y - before.y, scale })
    },
    onPointerUp: release,
    onPointerCancel: release,
    /** A drag that ends on a note does not open it. A click by keyboard has no `detail`. */
    onClickCapture(event: MouseEvent) {
      if (moved.current <= 5 || !event.detail) return
      event.preventDefault()
      event.stopPropagation()
    },
  }
  return { board, world, view, events, zoom, middle, glideTo: (area: Area) => glide(fitted(area)) }
}
