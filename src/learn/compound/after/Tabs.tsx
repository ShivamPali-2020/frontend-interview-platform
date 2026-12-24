import { createContext, useContext, useState, type ReactNode } from 'react'

const TabsContext = createContext<{ active: string; setActive: (value: string) => void } | null>(null)

function useTabs() {
  const tabs = useContext(TabsContext)
  if (!tabs) throw new Error('Tab and TabPanel must be used inside Tabs')
  return tabs
}

export function Tabs({ defaultValue, children }: { defaultValue: string; children: ReactNode }) {
  const [active, setActive] = useState(defaultValue)
  return <TabsContext value={{ active, setActive }}>{children}</TabsContext>
}

export const TabList = ({ children }: { children: ReactNode }) => <div role="tablist" className="row">{children}</div>

type PartProps = { value: string; children: ReactNode }

export function Tab({ value, children }: PartProps) {
  const { active, setActive } = useTabs()
  return (
    <button role="tab" id={`tab-${value}`} aria-controls={`panel-${value}`} aria-selected={value === active} onClick={() => setActive(value)}>
      {children}
    </button>
  )
}

export function TabPanel({ value, children }: PartProps) {
  if (useTabs().active !== value) return null
  return <div role="tabpanel" id={`panel-${value}`} aria-labelledby={`tab-${value}`}>{children}</div>
}
