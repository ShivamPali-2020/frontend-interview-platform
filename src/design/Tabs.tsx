import { Children, useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'

/** A row of links that may be wider than the window. The one that is open is always in sight. */
export function Strip({ label, open, className = '', children }: { label: string; open?: string; className?: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const link = list.current!.querySelector<HTMLElement>('[aria-current]')
    if (link) list.current!.scrollLeft = link.offsetLeft - 60
  }, [open, Children.count(children)])
  return <nav aria-label={label}><ul ref={list} className={`relative flex overflow-x-auto [scrollbar-width:none] ${className}`}>{children}</ul></nav>
}

/** Index tabs across a page. Each one has an address, and `open` is the one of this page. */
export const Tabs = ({ label, tabs, open }: { label: string; tabs: { to: string; title: string; short?: string }[]; open: string }) => (
  <div className="mt-10 border-b-[1.5px] border-edge">
    <Strip label={label} open={open} className="-mb-[1.5px] min-h-12 items-end gap-1.5 px-1 sm:gap-2 sm:px-4">
      {tabs.map(({ to, title, short = title }) => (
        <li key={to} className="shrink-0">
          <Link to={to} aria-current={to === open ? 'page' : undefined} aria-label={title} className="tab block aria-[current=page]:border-b-canvas aria-[current=page]:bg-canvas max-sm:px-2.5 sm:px-5 sm:text-base">
            <span className="sm:hidden">{short}</span>
            <span className="max-sm:hidden">{title}</span>
          </Link>
        </li>
      ))}
    </Strip>
  </div>
)
