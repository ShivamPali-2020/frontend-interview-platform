import type { ReactNode } from 'react'

// TODO: a dialog that takes over cleanly and gives everything back
export function Modal({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div data-testid="backdrop" className="fixed inset-0 grid place-items-center bg-black/50">
      <div className="w-80 rounded-xl bg-white p-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  )
}
