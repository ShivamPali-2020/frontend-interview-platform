/** How far an element is from the upper edge of the window. Less than 0 means that it sticks out. */
export const topOf = (element: HTMLElement) => element.getBoundingClientRect().top
