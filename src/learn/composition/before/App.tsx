type DishCardProps = {
  name: string
  price: number
  rating?: number
  showRating?: boolean
  isFestival?: boolean
  isSoldOut?: boolean
  hideButton?: boolean
}

function DishCard({ name, price, rating, showRating, isFestival, isSoldOut, hideButton }: DishCardProps) {
  return (
    <div className="card">
      <h3>{isFestival ? `✨ ${name} ✨` : name}</h3>
      {showRating && <small>Rated {rating} of 5</small>}
      <p>₹{price}</p>
      {isSoldOut && <span className="badge off">Sold out</span>}
      {isFestival ? (
        <button>Order for Diwali</button>
      ) : (
        !hideButton && !isSoldOut && <button>Order</button>
      )}
    </div>
  )
}

export default function App() {
  return (
    <div className="grid">
      <DishCard name="Rajma chawal" price={120} showRating rating={4.6} />
      <DishCard name="Diwali box" price={499} isFestival isSoldOut />
      <DishCard name="Curd rice" price={90} isSoldOut />
    </div>
  )
}
