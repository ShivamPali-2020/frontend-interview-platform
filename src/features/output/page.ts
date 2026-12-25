import type { Files } from '@/lib/content'

/** Every page of a question begins with this. */
export const PLAIN = 'body { margin: 14px; font: 600 15px/1.3 system-ui, sans-serif; color: #17161c }\n\n'
/** The size of a picture, before it gets smaller to fit. */
export const [WIDE, HIGH] = [320, 200]

/** The page of a question, with some more CSS for a wrong picture. */
export const pageOf = (files: Files, more = ''): Files => ({ ...files, 'styles.css': `${PLAIN}${files['styles.css']}\n${more}` })
