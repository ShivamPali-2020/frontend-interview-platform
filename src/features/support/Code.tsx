import { useEffect, useState } from 'react'
import { rupees, SUPPORT, upiLink } from './support'

/** The code to scan. Our site is not part of the payment, and never hears of it. */
export function Code({ sum, className = 'w-52' }: { sum: number; className?: string }) {
  const [code, setCode] = useState('')
  useEffect(() => void import('uqr').then(({ renderSVG }) => setCode(renderSVG(upiLink(sum), { border: 2 }))), [sum])
  return (
    <>
      <div role="img" aria-label={`UPI code to scan${sum ? ` for ${rupees(sum)}` : ''}`} className={`mt-3 aspect-square bg-white p-1 ${className}`} dangerouslySetInnerHTML={{ __html: code }} />
      <p className="mt-2 text-sm">Scan it with any UPI app. It shows <b>{SUPPORT.name}</b>{!sum && ', and asks for the amount'}.</p>
      <a href={upiLink(sum)} className="btn-primary mt-3 py-2 text-base pointer-fine:hidden">Open my UPI app</a>
    </>
  )
}
