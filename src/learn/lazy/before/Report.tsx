console.log('Loaded: charts, dates, Excel export (1.4 MB)')

const days = [40, 65, 52, 80, 95]

export default function Report() {
  return (
    <section className="card">
      <h2>Revenue this week</h2>
      <div style={{ display: 'flex', alignItems: 'end', gap: 8, height: 100 }}>
        {days.map((value, i) => (
          <div key={i} style={{ width: 34, height: `${value}%`, background: '#c2410c', borderRadius: 6 }} />
        ))}
      </div>
    </section>
  )
}
