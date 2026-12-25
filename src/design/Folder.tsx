import type { ReactNode } from 'react'

type FolderProps<T extends string> = {
  label: string
  tabs: readonly T[]
  value: T
  onChange?: (tab: T) => void
  /** What a tab says, if that is not its name. */
  show?: (tab: T) => ReactNode
  /** Why you cannot open a tab now. */
  locked?: (tab: T) => string | undefined
  /** Buttons next to the tabs. */
  actions?: ReactNode
  /** Its place in a `call`. */
  part?: string
  className?: string
  children: ReactNode
}

/** A sheet with index tabs on its upper edge. */
export function Folder<T extends string>({ label, tabs, value, onChange, show = (tab) => tab, locked, actions, part, className = '', children }: FolderProps<T>) {
  return (
    <section aria-label={label} data-part={part} className={`flex min-h-0 min-w-0 flex-col ${className}`}>
      <div className="z-1 -mb-[1.5px] flex min-h-11 items-end justify-between gap-3 px-4">
        <div role="tablist" aria-label={label} className="flex min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((tab) => (
            <button key={tab} role="tab" className="tab" aria-selected={tab === value} disabled={!!locked?.(tab)} title={locked?.(tab)} onClick={() => onChange?.(tab)}>{show(tab)}</button>
          ))}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2 pb-2">{actions}</div>}
      </div>
      <div className="sheet flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
    </section>
  )
}
