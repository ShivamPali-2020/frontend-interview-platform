type Props = { dish: string; minutes: number; allergy?: string; dark: boolean }

export function Lunch({ dish, minutes, allergy, dark }: Props) {
  return (
    <div style={{ padding: 14, marginBottom: 10, borderRadius: 14, background: dark ? '#33291f' : '#ffffff', border: `1px solid ${dark ? '#4a3c2e' : '#f0e2d0'}` }}>
      <h3 style={{ color: dark ? '#fdf8f1' : '#2b2118' }}>{dish}</h3>
      <span style={{ color: '#7b6a5a' }}>in {minutes} minutes</span>
      {allergy && <b style={{ color: '#9a3412', marginLeft: 12 }}>No {allergy}!</b>}
    </div>
  )
}
