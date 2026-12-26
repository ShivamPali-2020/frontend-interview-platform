type NameFieldProps = { label: string; name: string; onName: (name: string) => void }

/** A name for a card on the table. There is room for 20 letters. The field always stands at the same place, or it would lose the focus. */
export function NameField({ label, name, onName }: NameFieldProps) {
  return (
    <div>
      <input aria-label={label} value={name} onChange={(e) => onName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
      {name.length > 20 && <p className="mt-1 text-sm text-rose-700">Too long for the card</p>}
    </div>
  )
}
