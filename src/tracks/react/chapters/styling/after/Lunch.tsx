type Props = { dish: string; minutes: number; allergy?: string }

export function Lunch({ dish, minutes, allergy }: Props) {
  return (
    <div style={{ padding: 14, marginBottom: 10, borderRadius: 14, background: 'var(--card)', border: '1px solid var(--line)' }}>
      <h3>{dish}</h3>
      <span style={{ color: 'var(--soft)' }}>in {minutes} minutes</span>
      {allergy && <b style={{ color: 'var(--warning)', marginLeft: 12 }}>No {allergy}!</b>}
    </div>
  )
}
