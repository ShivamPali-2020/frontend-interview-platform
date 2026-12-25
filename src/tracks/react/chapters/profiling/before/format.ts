/** 1250 becomes "₹1,250". */
export function price(rupees: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(rupees)
}

/** The time of day in our kitchens, also if somebody looks at it from abroad: "10:24 am". */
export function time(date: Date) {
  return new Intl.DateTimeFormat('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(date)
}
