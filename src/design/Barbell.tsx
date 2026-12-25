import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { tracks } from '@/lib/registry'
import { isReady, nameOf, roleNames, ROLES, saveRoles, stackOf, type Role } from '@/lib/roles'
import { useCalm } from './look'

const topicsOf = (role: Role) => stackOf([role]).map((slug) => tracks[slug]!.title)
/** On a real bar, the heaviest plate comes first. */
const size = (role: Role, first: number, step: number) => first - step * roleNames.indexOf(role)

/** A bar with the plates of your roles, and its name above the grip. */
export function Barbell({ roles }: { roles: Role[] }) {
  const name = nameOf(roles)
  return (
    <div className="flex h-60 items-center max-sm:mt-3">
      <i aria-hidden className="h-8 w-3 shrink-0 rounded-[5px] border-[1.5px] border-edge bg-line" />
      <Sleeve roles={roles.toReversed()} side={-1} />
      <Collar />
      <div className="flex h-full min-w-0 flex-1 flex-col items-center text-center">
        <p className="flex flex-1 items-end pb-3"><strong key={name} aria-live="polite" className="hand rise text-[clamp(2.1rem,5.4vw,4.9rem)] leading-[0.9] text-accent">{name}</strong></p>
        <i aria-hidden className="grip h-4 self-stretch border-y-[1.5px] border-edge" />
        <p className="flex-1 pt-3 text-muted max-sm:opacity-0">{stackOf(roles).length} topics, in the row at the top</p>
      </div>
      <Collar />
      <Sleeve roles={roles} side={1} />
      <i aria-hidden className="h-8 w-3 shrink-0 rounded-[5px] border-[1.5px] border-edge bg-line" />
    </div>
  )
}

const Collar = () => <i aria-hidden className="h-15 w-3.5 shrink-0 rounded-[5px] border-[1.5px] border-edge bg-line" />

/** One end of the bar. Plates slide on from outside. */
function Sleeve({ roles, side }: { roles: Role[]; side: 1 | -1 }) {
  const calm = useCalm()
  const outside = { x: side * 150, opacity: 0 }
  return (
    <div aria-hidden className={`relative flex h-full w-[clamp(5.25rem,13vw,11.6rem)] shrink-0 items-center gap-[3px] ${side < 0 ? 'justify-end' : ''}`}>
      <i className="absolute inset-x-0 h-5 border-y-[1.5px] border-edge bg-raised" />
      <AnimatePresence mode="popLayout">
        {roles.map((role) => (
          <motion.span
            key={role}
            layout={!calm}
            initial={calm ? false : outside}
            animate={{ x: 0, opacity: 1 }}
            exit={calm ? undefined : outside}
            transition={{ type: 'spring', stiffness: 210, damping: 19 }}
            data-plate={role}
            style={{ height: size(role, 216, 30) }}
            className="relative grid w-[clamp(1.6rem,4vw,3.5rem)] shrink-0 place-items-center rounded-[13px] border-[1.5px] border-pen bg-note text-pen shadow-[inset_7px_0_0_#ffffff66,inset_-7px_0_0_#17161c12]"
          >
            <span className={`text-[clamp(0.85rem,1.4vw,1.2rem)] font-extrabold [writing-mode:vertical-rl] ${side < 0 ? 'rotate-180' : ''}`}>{ROLES[role].title}</span>
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** The bar as a small drawing. */
export const MiniBar = ({ roles }: { roles: Role[] }) => {
  const plates = (side: Role[]) => side.map((role) => <i key={role} data-plate={role} style={{ height: size(role, 26, 4) }} className="w-2 rounded-[3px] border-[1.2px] border-pen bg-note" />)
  return (
    <span aria-hidden className="flex items-center gap-[1.5px]">
      <i className="h-1 w-1.5 rounded-xs bg-ink" />{plates(roles.toReversed())}<i className="h-1 w-6 bg-ink" />{plates(roles)}<i className="h-1 w-1.5 rounded-xs bg-ink" />
    </span>
  )
}

/** The plates to choose from. Each one is a checkbox. `small` is for the menu. */
export function Rack({ roles, small = false }: { roles: Role[]; small?: boolean }) {
  const [stuck, setStuck] = useState(false)
  const choice = roleNames.filter(isReady).length > 1
  function turn(role: Role) {
    const next = roles.includes(role) ? roles.filter((r) => r !== role) : [...roles, role]
    setStuck(!next.length)
    if (next.length) void saveRoles(next)
  }
  return (
    <>
      <div className={`flex justify-center ${small ? 'gap-3' : 'mt-6 gap-[clamp(0.6rem,5vw,4.75rem)]'}`}>
        {roleNames.map((role) => {
          const { title, soon } = ROLES[role]
          const on = roles.includes(role)
          const ready = isReady(role)
          return (
            <label key={role} data-plate={role} className={`group relative block text-center has-enabled:cursor-pointer ${small ? 'w-28' : 'w-[clamp(5.5rem,27vw,6.5rem)] sm:w-[clamp(6.5rem,15vw,13.5rem)]'}`}>
              <input type="checkbox" className="peer absolute inset-0 z-1 size-full opacity-0 enabled:cursor-pointer" checked={on} disabled={!ready} onChange={() => turn(role)} />
              {small ? <Small title={title} on={on} say={on ? 'on the bar' : soon ? 'soon' : 'put it on'} /> : <Large title={title} on={on} ready={!soon} say={on ? 'on the bar' : soon ? 'soon' : `${topicsOf(role).length} topics`} />}
              {!small && <span className="mt-3.5 block text-[0.94rem] leading-snug text-balance text-muted max-sm:text-xs">{soon ? `Coming: ${soon}` : topicsOf(role).join(', ')}</span>}
            </label>
          )
        })}
      </div>
      <p role="status" className="hand mt-4 text-center text-2xl leading-tight text-fail empty:hidden">{stuck && `One plate always stays on.${choice ? ' Put another one on first.' : ' The others come soon.'}`}</p>
    </>
  )
}

const focus = 'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent'

/** A plate from the front. While it is on the bar, its place in the rack is empty. */
const Large = ({ title, on, ready, say }: { title: string; on: boolean; ready: boolean; say: string }) => (
  <span className={`relative mx-auto grid aspect-square w-[clamp(5.25rem,26vw,6.25rem)] place-content-center place-items-center gap-1.5 rounded-full border-[1.5px] transition-transform duration-500 sm:w-[clamp(6.25rem,10.4vw,9.4rem)] ease-spring group-has-enabled:group-hover:-translate-y-1.5 group-has-enabled:group-hover:rotate-6 ${focus} ${on ? 'border-dashed border-edge' : ready ? 'border-pen bg-note text-pen shadow-[0_16px_20px_-14px_#0009]' : 'border-faint bg-raised text-muted'}`}>
    {!on && <><i aria-hidden className="absolute inset-[11%] rounded-full border-[1.5px] border-current opacity-25" /><i aria-hidden className="absolute size-[18%] rounded-full border-[1.5px] border-current bg-canvas" /></>}
    <span className={`text-[clamp(0.88rem,1.35vw,1.2rem)] leading-none font-extrabold ${on ? '' : 'absolute top-[21%]'}`}>{title}</span>
    <span className={`hand text-[clamp(1.05rem,1.55vw,1.4rem)] leading-none ${on ? 'text-accent' : 'absolute bottom-[17%]'}`}>{say}</span>
  </span>
)

const Small = ({ title, on, say }: { title: string; on: boolean; say: string }) => (
  <>
    <span className={`mx-auto grid size-26 place-items-center rounded-full border-[1.5px] border-edge font-extrabold ${focus} ${on ? 'bg-note text-pen' : 'border-dashed'}`}>{title}</span>
    <span className="hand mt-2 block text-xl leading-none text-muted">{say}</span>
  </>
)
