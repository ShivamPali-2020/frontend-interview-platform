/** Three letters, a hyphen, and four digits. Without `g`, because such a rule remembers where it stopped. */
const CODE = /[A-Z]{3}-\d{4}/

/** All codes in a text, such as an email. */
export const codesIn = (text) => text.match(new RegExp(CODE, 'g')) ?? []

/** Whether this is a code at all. If not, nobody has to ask the shop. */
export const isCode = (text) => CODE.test(text)
