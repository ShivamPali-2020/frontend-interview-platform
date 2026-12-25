import { memo } from 'react'
import { format } from './format'

/** The text can end anywhere, also in the middle of `**`. For now, this makes a finished paragraph out of it. */
function close(text: string) {
  const whole = text.replace(/(?<!\*)\*$/, '')
  const isOpen = whole.split('**').length % 2 === 0
  if (!isOpen) return whole
  return whole.endsWith('**') ? whole.slice(0, -2) : `${whole}**`
}

/** What has not changed is not read again. So only the last paragraph costs something. */
const Paragraph = memo(({ text }: { text: string }) => <p>{format(close(text))}</p>)

export const Answer = ({ text }: { text: string }) => (
  <section aria-label="Answer" className="mt-6 space-y-3 leading-relaxed">
    {text.split(/\n{2,}/).map((paragraph, i) => paragraph.trim() && <Paragraph key={i} text={paragraph.trim()} />)}
  </section>
)
