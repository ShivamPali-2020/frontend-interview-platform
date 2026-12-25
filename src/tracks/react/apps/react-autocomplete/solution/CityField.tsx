import { useId, useState, type KeyboardEvent } from 'react'
import { useCitySearch } from './useCitySearch'

export function CityField() {
  const id = useId()
  const [text, setText] = useState('')
  // What to search for. Choosing a city changes the text but not this.
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const search = useCitySearch(query)
  const cities = open && search.status === 'done' ? search.cities : []
  const expanded = cities.length > 0
  const activeCity = cities[active]

  function type(value: string) {
    setText(value)
    setQuery(value.trim())
    setOpen(true)
    setActive(-1)
  }

  function choose(city: string) {
    setText(city)
    setQuery('')
    setOpen(false)
    setActive(-1)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!expanded || event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown') setActive((active + 1) % cities.length)
    else if (event.key === 'ArrowUp') setActive(active <= 0 ? cities.length - 1 : active - 1)
    else if (event.key === 'Enter' && activeCity) choose(activeCity)
    else if (event.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    } else return
    event.preventDefault()
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="block text-sm font-medium">City</label>
      <input
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? `${id}-list` : undefined}
        aria-activedescendant={activeCity ? `${id}-${active}` : undefined}
        autoComplete="off"
        className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2"
        value={text}
        onChange={(event) => type(event.target.value)}
        onKeyDown={onKeyDown}
      />
      {expanded && (
        <ul id={`${id}-list`} role="listbox" aria-label="Cities" className="mt-1 overflow-hidden rounded-lg border border-gray-300">
          {cities.map((city, index) => (
            <li
              key={city}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              className="cursor-pointer px-3 py-2 hover:bg-gray-100 aria-selected:bg-blue-100"
              // Keeps the focus in the field.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(city)}
            >
              {city}
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="mt-2 text-sm text-gray-600">
        {search.status === 'loading' && 'Searching…'}
        {search.status === 'done' && !search.cities.length && 'No cities found'}
      </p>
      {search.status === 'failed' && <p role="alert" className="text-sm text-red-700">Could not load cities</p>}
    </div>
  )
}
