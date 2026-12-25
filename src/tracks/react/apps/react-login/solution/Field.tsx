import { useId, type ComponentProps } from 'react'

type FieldProps = Omit<ComponentProps<'input'>, 'onChange'> & {
  label: string
  error: string
  onChange: (value: string) => void
}

export function Field({ label, error, onChange, ...input }: FieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-gray-400 px-3 py-2 aria-invalid:border-red-700"
        {...input}
      />
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  )
}
