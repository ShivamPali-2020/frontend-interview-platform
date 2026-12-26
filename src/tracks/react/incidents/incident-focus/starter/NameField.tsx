type NameFieldProps = { label: string; name: string; onName: (name: string) => void }

/** A name for a card on the table. There is room for 20 letters. */
export function NameField({ label, name, onName }: NameFieldProps) {
  const field = <input aria-label={label} value={name} onChange={(e) => onName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" />

  if (name.length <= 20) return field
  return (
    <div>
      {field}
      <p className="mt-1 text-sm text-rose-700">Too long for the card</p>
    </div>
  )
}
