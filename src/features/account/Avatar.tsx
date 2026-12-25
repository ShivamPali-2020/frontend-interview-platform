import type { Person } from '@/lib/api'

/** The picture of somebody, or their first letter. */
export const Avatar = ({ person: { name, image }, className = 'size-9' }: { person: Person; className?: string }) =>
  image ? <img src={image} alt="" referrerPolicy="no-referrer" className={`shrink-0 rounded-full object-cover ${className}`} /> : (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-you font-bold text-white ${className}`}>{[...name][0]?.toUpperCase()}</span>
  )
