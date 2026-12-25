const MARATHI: Record<string, string> = {
  'Rajma chawal': 'राजमा चावल',
  'Thank you! ': 'धन्यवाद! ',
  'You have ordered ': 'तुम्ही मागवलेले डबे: ',
  ' lunches. ': '. ',
  ' lunches.': '.',
  'One more': 'आणखी एक',
}

/** Does what a browser does when it translates a page: it takes out every text and puts an element with the translation in its place. */
export function translate(page: HTMLElement) {
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) texts.push(walker.currentNode as Text)
  for (const text of texts) {
    const font = document.createElement('font')
    font.textContent = MARATHI[text.data] ?? text.data
    text.replaceWith(font)
  }
}
