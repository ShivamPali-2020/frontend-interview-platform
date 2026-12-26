import { motion, useScroll } from 'motion/react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import type { Example, Teaching } from '@/lib/teaching'
import { Blocks } from './Blocks'
import { Rich } from './Text'

export const Title = ({ children }: { children: ReactNode }) => <h1 className="title text-4xl leading-[1.05] sm:text-5xl">{children}</h1>
export const Heading = ({ children }: { children: ReactNode }) => <h2 className="title mb-4 text-2xl">{children}</h2>
export const Footer = ({ children }: { children: ReactNode }) => <footer className="flex flex-wrap items-center gap-3 border-t-[1.5px] border-dashed border-edge pt-6">{children}</footer>

/** How far somebody had read when they left. The browser does not remember it for a sheet, and on a phone it looks before the text is there. */
const places = new Map<string, number>()

/** The scrolling page. The line at its edge shows how far you have read, and after "back" you are there again. */
export function Page({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ container: page })
  const { pathname, search } = useLocation()
  const back = useNavigationType() === 'POP'
  useLayoutEffect(() => {
    const sheet = innerWidth >= 1024 ? page.current! : document.documentElement
    const place = back ? places.get(pathname + search) : 0
    if (place !== undefined) sheet.scrollTop = place
    return () => void places.set(pathname + search, sheet.scrollTop)
  }, [])
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <motion.span aria-hidden style={{ scaleY: scrollYProgress }} className="absolute inset-y-0 left-0 z-1 w-1.5 origin-top bg-note max-lg:hidden" />
      <article ref={page} role="tabpanel" className="space-y-12 overscroll-contain px-5 py-8 leading-relaxed sm:px-10 lg:min-h-0 lg:flex-1 lg:overflow-auto">{children}</article>
    </div>
  )
}

type LessonProps = {
  lesson: Pick<Teaching, 'intro' | 'steps'>
  /** The title. */
  children: ReactNode
  picture: ReactNode
  /** The example that is open in the lab. */
  open?: Example
  onRun: (example: Example) => void
}

/** What a `learn.md` says: the introduction, what is in it, and one step after the other. */
export const Lesson = ({ lesson: { intro, steps }, children, picture, open, onRun }: LessonProps) => (
  <>
    <header>
      {children}
      <p className="max-w-prose text-[1.08rem]"><Rich text={intro} /></p>
      <nav aria-label="In this lesson" className="mt-6 max-w-prose rounded-2xl border-[1.5px] border-dashed border-edge px-5 py-4 text-sm">
        <ol className="gap-x-8 sm:columns-2">
          {steps.map((step, i) => (
            <li key={step.title}>
              <a href={`#step-${i + 1}`} className="grid grid-cols-[1.7rem_minmax(0,1fr)] py-1 text-muted hover:text-accent">
                <span className="hand text-lg leading-5 text-accent">{i + 1}</span><span><Rich text={step.title} /></span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </header>
    {steps.map((step, i) => (
      <section key={step.title} id={`step-${i + 1}`} className="scroll-mt-6">
        <Heading><Rich text={step.title} /></Heading>
        <Blocks items={step.blocks} picture={picture} open={open} onRun={onRun} />
      </section>
    ))}
  </>
)
