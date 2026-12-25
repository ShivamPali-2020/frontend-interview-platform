export type ReviewData = { id: number; name: string; text: string }

/** What people have typed into the form, as it comes from the server. */
export const reviews: ReviewData[] = [
  { id: 1, name: 'Asha', text: 'The dal is *very* good. And nobody has ever forgotten my allergy.' },
  { id: 2, name: 'Ravi', text: 'Hot & here in < 30 minutes. *Thank you!*' },
  { id: 3, name: 'A friend of good food', text: `Best dal in town. <img src="x" onerror="document.getElementById('banner').textContent = 'Closed today. Please order somewhere else.'">` },
]
