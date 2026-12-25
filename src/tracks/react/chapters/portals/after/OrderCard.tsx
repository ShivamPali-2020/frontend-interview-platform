import { Options } from './Options'

export function OrderCard({ dish, when, onCancel }: { dish: string; when: string; onCancel: () => void }) {
  // The photo gets its round corners from the card. Please leave `overflow` as it is.
  return (
    <article className="row" style={{ overflow: 'hidden', borderRadius: 16, background: '#fff', marginBottom: 12, height: 72, paddingRight: 14 }}>
      <div style={{ width: 72, height: 72, background: 'linear-gradient(135deg, #f59e0b, #b45309)' }} />
      <div style={{ flex: 1 }}><h3>{dish}</h3><small>{when}</small></div>
      <Options dish={dish} onCancel={onCancel} />
    </article>
  )
}
