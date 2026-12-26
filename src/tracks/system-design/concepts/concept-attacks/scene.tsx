import { delay } from '@/design/timing'

export default (
  <>
    {/* A comment that is more than a text. */}
    <path d="M28 18h112a10 10 0 0 1 10 10v38a10 10 0 0 1-10 10H66l-18 18V76H28a10 10 0 0 1-10-10V28a10 10 0 0 1 10-10z" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M50 36L36 47l14 11M118 36l14 11-14 11M90 32L78 62" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <g className="fly" style={delay(0.4, { '--x': '-34px', '--y': '-8px' })}>
      <circle cx="204" cy="78" r="17" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="198" cy="74" r="2.6" /><circle cx="209" cy="80" r="2.6" /><circle cx="201" cy="84" r="2.6" />
    </g>
  </>
)
