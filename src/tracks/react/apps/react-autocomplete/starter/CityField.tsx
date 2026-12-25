import { useState } from 'react'

export function CityField() {
  const [text, setText] = useState('')

  // TODO: suggest cities with searchCities() from ./api

  return (
    <label className="block text-sm font-medium">
      City
      <input
        role="combobox"
        aria-expanded={false}
        className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2 text-base font-normal"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </label>
  )
}
