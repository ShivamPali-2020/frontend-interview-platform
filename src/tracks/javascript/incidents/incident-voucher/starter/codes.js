/** Three letters, a hyphen, and four digits. `g` finds all of them in a text. */
const CODE = /[A-Z]{3}-\d{4}/g

/** All codes in a text, such as an email. */
export const codesIn = (text) => text.match(CODE) ?? []

/** Whether this is a code at all. If not, nobody has to ask the shop. */
export const isCode = (text) => CODE.test(text)
