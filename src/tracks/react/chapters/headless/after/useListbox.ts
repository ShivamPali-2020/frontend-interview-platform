import { useId, useState, type KeyboardEvent } from 'react'

type Options = { label: string; options: string[]; value: string; onChange: (option: string) => void }

/** The behaviour of a listbox, without any look. */
export function useListbox({ label, options, value, onChange }: Options) {
  const id = useId()
  const [active, setActive] = useState(0)

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') setActive((active + 1) % options.length)
    else if (event.key === 'ArrowUp') setActive((active + options.length - 1) % options.length)
    else if (event.key === 'Enter') onChange(options[active]!)
    else return
    event.preventDefault()
  }

  return {
    active,
    listProps: { role: 'listbox', 'aria-label': label, 'aria-activedescendant': `${id}-${active}`, tabIndex: 0, onKeyDown },
    optionProps: (index: number) => ({
      id: `${id}-${index}`,
      role: 'option',
      'aria-selected': options[index] === value,
      onClick: () => onChange(options[index]!),
    }),
  }
}
