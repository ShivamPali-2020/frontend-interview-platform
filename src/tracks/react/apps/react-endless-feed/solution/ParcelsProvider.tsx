import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { loadParcels, onArrival, type Parcel } from './api'

/** Everything that has to outlive a row, and even the whole list. */
function useParcelsState() {
  const [parcels, setParcels] = useState<Parcel[]>([])
  const [next, setNext] = useState<{ cursor?: string } | null>({})
  const [status, setStatus] = useState<'ready' | 'loading' | 'failed'>('ready')
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set())
  const [unseen, setUnseen] = useState(0)
  const scrollTop = useRef(0)
  const loading = useRef(false)

  async function loadMore() {
    // A reference, because somebody can ask twice before the next drawing.
    if (loading.current || !next) return
    loading.current = true
    setStatus('loading')
    try {
      const page = await loadParcels(next.cursor)
      setParcels((now) => [...now, ...page.parcels])
      setNext(page.next ? { cursor: page.next } : null)
      setStatus('ready')
    } catch {
      setStatus('failed')
    }
    loading.current = false
  }

  useEffect(() => onArrival((parcel) => {
    setParcels((now) => [parcel, ...now])
    setUnseen((count) => count + 1)
  }), [])

  function toggle(id: string) {
    const after = new Set(checked)
    if (!after.delete(id)) after.add(id)
    setChecked(after)
  }

  return { parcels, status, hasMore: !!next, loadMore, checked, toggle, unseen, seeAll: () => setUnseen(0), scrollTop }
}

const ParcelsContext = createContext<ReturnType<typeof useParcelsState> | null>(null)

export function ParcelsProvider({ children }: { children: ReactNode }) {
  return <ParcelsContext value={useParcelsState()}>{children}</ParcelsContext>
}

export function useParcels() {
  const parcels = useContext(ParcelsContext)
  if (!parcels) throw new Error('useParcels needs a ParcelsProvider')
  return parcels
}
