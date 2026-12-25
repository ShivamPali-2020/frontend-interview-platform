import { useState, type SubmitEvent } from 'react'
import { useCart } from './CartContext'
import { discountOf, findCoupon, formatPrice } from './money'

const small = 'rounded border border-gray-400 px-2 disabled:opacity-40'

export function Cart() {
  const { items, subtotal, failedProduct, setQuantity } = useCart()
  const [percent, setPercent] = useState<number>()
  const discount = percent ? discountOf(subtotal, percent) : 0

  return (
    <section aria-label="Cart" className="space-y-4">
      {failedProduct && <p role="alert" className="text-red-700">{`Could not update ${failedProduct.name}`}</p>}
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <ul className="space-y-2">
            {items.map(({ product: { id, name, stock }, quantity }) => (
              <li key={id} className="flex items-center gap-2">
                <span className="flex-1">{name}</span>
                <button className={small} aria-label={`Decrease ${name}`} disabled={quantity === 1} onClick={() => setQuantity(id, quantity - 1)}>−</button>
                <output aria-label={`Quantity of ${name}`}>{quantity}</output>
                <button className={small} aria-label={`Increase ${name}`} disabled={quantity >= stock} onClick={() => setQuantity(id, quantity + 1)}>+</button>
                <button className={small} aria-label={`Remove ${name}`} onClick={() => setQuantity(id, 0)}>×</button>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-2 border-t border-gray-300 pt-3">
            <dt>Subtotal</dt>
            <dd data-testid="subtotal" className="text-right">{formatPrice(subtotal)}</dd>
            {percent && (
              <>
                <dt>Discount</dt>
                <dd data-testid="discount" className="text-right">{formatPrice(discount)}</dd>
              </>
            )}
            <dt className="font-semibold">Total</dt>
            <dd data-testid="total" className="text-right font-semibold">{formatPrice(subtotal - discount)}</dd>
          </dl>
        </>
      )}
      <CouponForm onApply={setPercent} />
    </section>
  )
}

function CouponForm({ onApply }: { onApply: (percent: number) => void }) {
  const [code, setCode] = useState('')
  const [unknown, setUnknown] = useState(false)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const percent = findCoupon(code)
    setUnknown(!percent)
    if (percent) onApply(percent)
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col text-sm">
        Coupon
        <input className="rounded border border-gray-400 px-2 py-1" value={code} onChange={(event) => setCode(event.target.value)} />
      </label>
      <button className="rounded border border-gray-400 px-3 py-1">Apply</button>
      {unknown && <p role="alert" className="w-full text-sm text-red-700">Unknown coupon</p>}
    </form>
  )
}
