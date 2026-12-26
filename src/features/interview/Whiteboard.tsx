import { CaptureUpdateAction, convertToExcalidrawElements, Excalidraw, exportToBlob, exportToCanvas, getDataURL, getVisibleSceneBounds, hashElementsVersion, MainMenu, newElementWith } from '@excalidraw/excalidraw'
import '@excalidraw/excalidraw/index.css'
import type { Collaborator, ExcalidrawImperativeAPI, SocketId } from '@excalidraw/excalidraw/types'
import { animate } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useCalm, useTheme } from '@/design/look'
import { between, find, freePlace, marksOf, middleOf, sizeOf, type Drawn } from './board'

// The fonts come from this site (`build/fonts.ts`). Otherwise Excalidraw loads them from another one.
Object.assign(window, { EXCALIDRAW_ASSET_PATH: import.meta.env.DEV ? '/node_modules/@excalidraw/excalidraw/dist/prod/' : '/excalidraw/' })

/** The interviewer draws in this colour, and `yours` tells them which things are their own. */
const PEN = { strokeColor: '#c2255c', customData: { yours: true } }

/** Excalidraw loads its font only with the first word, and measures that one too narrow: it loses the edge of its last letter. */
const loadPen = (text = 'a') => document.fonts.load('20px Excalifont', text).catch(() => {})

/** Every new `drawing` is drawn once. */
export type Drawing = { text: string }
type Props = {
  elements: Drawn[]
  name: string
  drawing?: Drawing
  looking: boolean
  speaking: boolean
  onChange: (board: Drawn[], sketch?: string) => void
}

/** A whiteboard for two. You see the cursor of the interviewer, and what they draw. */
export default function Whiteboard({ elements, name, drawing, looking, speaking, onChange }: Props) {
  const [api, setApi] = useState<ExcalidrawImperativeAPI>()
  const still = useCalm()
  const theme = useTheme()
  const drawn = useRef<Drawing>(undefined)
  // Your pen: whether it is down, and when it was the last time.
  const pen = useRef({ down: false, at: 0 })
  const open = useRef(true)
  const queue = useRef(Promise.resolve())
  const person = useRef<Collaborator>({ username: name, pointer: { x: 260, y: 120, tool: 'pointer' } })

  function show(changes: Collaborator) {
    person.current = { ...person.current, ...changes }
    // Excalidraw makes the colour of the cursor out of this id. This one is pink, like the pen.
    api!.updateScene({ collaborators: new Map([['interviewer 5' as SocketId, person.current]]) })
  }

  async function moveTo(to: { x: number; y: number }, selected?: Drawn) {
    const from = person.current.pointer!
    await animate(0, 1, {
      duration: still ? 0 : 0.7,
      ease: 'easeInOut',
      onUpdate: (t) => show({ pointer: { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, tool: 'pointer' } }),
    })
    show({ selectedElementIds: selected && { [selected.id]: true } })
  }

  useEffect(() => {
    open.current = true
    // On the window, because a long line can end outside of the board.
    const lift = () => pen.current.down && void (pen.current = { down: false, at: Date.now() })
    window.addEventListener('pointerup', lift)
    window.addEventListener('pointercancel', lift)
    return () => {
      open.current = false
      window.removeEventListener('pointerup', lift)
      window.removeEventListener('pointercancel', lift)
    }
  }, [])

  /** Nothing moves under your hand: the interviewer waits until your pen is up, and until you have finished a word. */
  async function yourPenRests(ms = 400) {
    while (open.current && (pen.current.down || api!.getAppState().editingTextElement || Date.now() - pen.current.at < ms)) await new Promise((done) => setTimeout(done, 120))
    return open.current
  }

  /** The board moves only after you have not drawn for some seconds. */
  async function bringIntoView(things: Drawn[]) {
    if (!(await yourPenRests(4000))) return
    const app = api!.getAppState()
    const [left, top, right, bottom] = getVisibleSceneBounds(app)
    if (!things.some((e) => e.x < left || e.y < top || e.x + e.width > right || e.y + e.height > bottom)) return
    // Not below the tools at the top and at the bottom, nor below the colours on the left, which a narrow board does not have.
    api!.scrollToContent(undefined, { fitToContent: true, animate: !still, canvasOffsets: { top: 70, bottom: 70, left: app.width > 730 ? 220 : 0 } })
  }

  /** One thing after the other, like a person who draws while they talk. */
  async function draw(text: string) {
    await loadPen(text)
    for (const mark of marksOf(text)) {
      if (!(await yourPenRests())) return
      const board = api!.getSceneElements()
      if (mark.kind === 'point') {
        const target = find(mark.to, board)
        if (target) await moveTo(middleOf(target), target)
        continue
      }
      let ends: Drawn[] = []
      let added: Drawn[]
      if (mark.kind === 'arrow') {
        const from = find(mark.from, board)
        const to = find(mark.to, board)
        if (!from || !to || from === to) continue
        const { x, y, end } = between(from, to)
        ends = [from, to]
        await moveTo({ x: x + end[0], y: y + end[1] })
        const bind = (e: Drawn) => ({ elementId: e.id, focus: 0, gap: 8 })
        added = convertToExcalidrawElements([{ ...PEN, type: 'arrow', x, y, points: [[0, 0], end] as never, label: mark.text ? { ...PEN, text: mark.text, fontSize: 16 } : undefined }])
          // Attached, so that the arrow follows when you move a box.
          .map((e) => (e.type === 'arrow' ? { ...e, startBinding: bind(from), endBinding: bind(to) } : e))
      } else {
        const place = freePlace({ x: mark.x, y: mark.y, ...sizeOf(mark.text) }, board)
        await moveTo({ x: place.x + place.width, y: place.y + place.height })
        const type = mark.kind === 'box' ? 'rectangle' : mark.kind === 'circle' ? 'ellipse' : mark.kind
        added = convertToExcalidrawElements([type === 'text' ? { ...PEN, type, x: place.x, y: place.y, text: mark.text } : { ...PEN, ...place, type, label: { ...PEN, text: mark.text } }])
      }
      if (!(await yourPenRests())) return
      const arrow = added.find((e) => e.type === 'arrow')
      const rest = api!.getSceneElementsIncludingDeleted().map((e) => (arrow && ends.some(({ id }) => id === e.id) ? newElementWith(e, { boundElements: [...(e.boundElements ?? []), { id: arrow.id, type: 'arrow' }] }) : e))
      // Your undo takes back your own steps only.
      api!.updateScene({ elements: [...rest, ...added], captureUpdate: CaptureUpdateAction.NEVER })
      void bringIntoView(added)
    }
  }

  // The first change is the end of its start. Before that, it does not know its fonts.
  useEffect(() => {
    const stop = api?.onChange(() => {
      stop!()
      void loadPen()
    })
    return stop
  }, [api])

  useEffect(() => {
    if (!api || !drawing || drawing === drawn.current) return
    drawn.current = drawing
    // One drawing waits for the one before.
    queue.current = queue.current.catch(() => {}).then(() => draw(drawing.text))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, drawing])

  useEffect(() => {
    if (api) show({ isSpeaking: speaking })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, speaking])

  // A look goes to what you changed last.
  useEffect(() => {
    if (!api || !looking) return
    const last = api.getSceneElements().filter((e) => !e.customData?.yours).toSorted((a, b) => a.updated - b.updated).at(-1)
    if (last) void moveTo(middleOf(last))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, looking])

  // Excalidraw reports every movement of the mouse. Only a change of the drawing counts.
  const version = useRef(hashElementsVersion(elements))
  const saving = useRef<ReturnType<typeof setTimeout>>(undefined)
  function change(all: readonly Drawn[]) {
    const next = hashElementsVersion(all)
    if (next === version.current) return
    version.current = next
    clearTimeout(saving.current)
    saving.current = setTimeout(async () => {
      const board = structuredClone(all.filter((e) => !e.isDeleted))
      onChange(board, board.some((e) => e.type === 'freedraw') ? await pictureOf(board) : undefined)
    }, 300)
  }

  return (
    <div className="h-full" onPointerDownCapture={() => void (pen.current.down = true)}>
      <Excalidraw
        excalidrawAPI={setApi}
        initialData={{ elements, scrollToContent: elements.length > 0 }}
        theme={theme === 'night' ? 'dark' : 'light'}
        isCollaborating
        aiEnabled={false}
        UIOptions={{ canvasActions: { loadScene: false, saveToActiveFile: false, export: false, saveAsImage: false, toggleTheme: false, changeViewBackgroundColor: false }, tools: { image: false } }}
        onChange={change}
      >
        <MainMenu>
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
        </MainMenu>
      </Excalidraw>
    </div>
  )
}

/** For the AI: text says nothing about lines that were drawn by hand. */
async function pictureOf(elements: Drawn[]) {
  const picture = await exportToBlob({ elements, files: null, mimeType: 'image/png', maxWidthOrHeight: 1000, exportPadding: 20, appState: { exportBackground: true, viewBackgroundColor: '#ffffff' } })
  return (await getDataURL(picture)).split(',')[1]
}

/** A board that one can only look at. It is a canvas, because Excalidraw packs whole fonts into an SVG. */
export function Picture({ elements }: { elements: Drawn[] }) {
  const host = useRef<HTMLDivElement>(null)
  const night = useTheme() === 'night'
  useEffect(() => {
    // Two points for each one, so that it is sharp. Phones refuse a canvas that is too large.
    const getDimensions = (width: number, height: number) => {
      const scale = Math.min(2, 3000 / Math.max(width, height))
      return { width: width * scale, height: height * scale, scale }
    }
    void exportToCanvas({ elements, files: null, exportPadding: 20, appState: { exportBackground: false }, getDimensions }).then((canvas: HTMLCanvasElement) => {
      canvas.style.width = `${canvas.width / 2}px`
      host.current?.replaceChildren(canvas)
    })
  }, [elements])
  // At night, Excalidraw changes the colours of its board in the same way.
  return <div ref={host} role="img" aria-label="Your whiteboard" style={{ filter: night ? 'invert(93%) hue-rotate(180deg)' : undefined }} className="[&>canvas]:mx-auto [&>canvas]:h-auto [&>canvas]:max-h-[70vh] [&>canvas]:max-w-full [&>canvas]:object-contain" />
}
