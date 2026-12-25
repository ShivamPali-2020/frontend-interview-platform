import type { ReactNode } from 'react'

/** Stands around the whole page, also while a single parcel is shown. You decide whether you need it. */
export function ParcelsProvider({ children }: { children: ReactNode }) {
  return children
}
