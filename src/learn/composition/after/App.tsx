import type { ReactNode } from 'react'

type CardProps = { title: string; children: ReactNode; footer: ReactNode }

function Card({ title, children, footer }: CardProps) {
  return (
    <div>
      <h3>{title}</h3>
      {children}
      {footer}
    </div>
  )
}

const SoldOut = () => <span className="badge off">Sold out</span>

export default function App() {
  return (
    <div className="grid">
      <Card title="Rajma chawal" footer={<button>Order</button>}>
        <small>Rated 4.6 of 5</small>
        <p>₹120</p>
      </Card>

      <Card title="✨ Diwali box ✨" footer={<SoldOut />}>
        <small>4 days left</small>
        <p>₹499</p>
      </Card>

      <Card title="Curd rice" footer={<SoldOut />}>
        <p>₹90</p>
      </Card>
    </div>
  )
}
