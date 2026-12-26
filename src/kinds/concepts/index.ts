import designs, { type DesignBrief } from '@/kinds/designs'
import type { Kind } from '@/lib/registry'

/** One idea behind many designs: a lesson, a small experiment and three questions. It is a design without an app, a board and a call. */
export type ConceptBrief = Omit<DesignBrief, 'build' | 'drawing' | 'call' | 'sources'> & Required<Pick<DesignBrief, 'sources'>>

export default {
  ...designs,
  title: 'One idea at a time',
  order: 1,
  about: 'What every design is made of. A short lesson, a small model that you can break, and what interviewers ask about it.',
  unit: 'idea',
  verb: 'Learn',
  teaches: true,
  places: () => [
    { tab: 'learn' },
    { tab: 'practice', steps: ['Simulate'], title: 'Small experiments', about: 'One idea, a few knobs and three goals. There is nothing to write, and a lot to break.' },
  ],
} satisfies Kind
