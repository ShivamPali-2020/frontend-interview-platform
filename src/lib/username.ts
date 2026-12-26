// The browser and the server follow the same rules (`server/names.ts`).

const LONGEST = 20
export const isUsername = (text: string) => text.length >= 3 && text.length <= LONGEST && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(text)
export const USERNAME_RULE = 'A username has 3 to 20 small letters and numbers. A - or _ may stand between them.'

/** A username that fits to a name, such as `gita-g` for "Gita G." It can be empty, because not every name has Latin letters. */
export const usernameFrom = (name: string, longest = LONGEST) =>
  name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-/, '').slice(0, longest).replace(/-$/, '')
