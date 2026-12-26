const LOOK = { day: 'numeric', month: 'long' }

/** '1994-03-15' becomes '15 March'. That is a day and no moment, so it is read and written in the same zone, and nobody's own zone matters. */
export const birthday = (born) => new Date(born).toLocaleDateString('en-GB', { ...LOOK, timeZone: 'UTC' })

/** Whether it is their birthday. Now is a moment, and which day it belongs to depends on where one stands. */
export const isToday = (born, now, zone) => now.toLocaleDateString('en-GB', { ...LOOK, timeZone: zone }) === birthday(born)
