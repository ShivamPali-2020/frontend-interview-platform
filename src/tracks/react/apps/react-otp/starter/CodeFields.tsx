import { useState } from 'react'

// TODO: six fields that feel like one, and verify() from ./api
export function CodeFields() {
  const [digits, setDigits] = useState(['', '', '', '', '', ''])

  return (
    <div role="group" aria-label="Code" className="flex gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          aria-label={`Digit ${index + 1}`}
          maxLength={1}
          className="h-14 w-12 rounded-lg border border-gray-400 text-center text-2xl"
          value={digit}
          onChange={(event) => setDigits(digits.with(index, event.target.value))}
        />
      ))}
    </div>
  )
}
