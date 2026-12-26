/** '1994-03-15' becomes '15 March', for somebody in this time zone. */
export const birthday = (born, zone) =>
  new Date(born).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: zone })

/** Whether it is their birthday. */
export const isToday = (born, now, zone) => now.toISOString().slice(5, 10) === born.slice(5)
