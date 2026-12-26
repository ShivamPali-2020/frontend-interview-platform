import { Packet, Place, Road, share, Words } from '@/design/stage'
import { FORM, FRIEND, GAME, OPENS, RUNS, stepAt, WRITES, type Props } from './simulate'

const [THIEF, LEFT, RIGHT, SERVER] = [[126, 146], [152, 146], [424, 146], [454, 146]] as const

export default function Stage({ run, t, settings: { show, hidden, token } }: Props) {
  const { runs, stolen, sent, forged, known } = run
  const step = stepAt(run, t)
  const away = t >= GAME && t < FRIEND
  const [ran, changed] = [runs && t >= RUNS, forged && t >= FORM + 1]
  const glow = ran && t < GAME
  return (
    <>
      <Road from={THIEF} to={LEFT} />
      <Road from={RIGHT} to={SERVER} />
      <Place x={14} y={84} w={112} h={124} name="Somebody">
        <circle cx="56" cy="60" r="17" className="fill-ink" />
        <path d="M43 58h26" className="stroke-panel" strokeWidth="5" strokeLinecap="round" />
        {stolen && t >= RUNS + 1.4 ? <g data-note="orange"><rect x="10" y="88" width="92" height="24" rx="5" className="fill-note stroke-edge" strokeWidth="1.2" /><Words x={56} y={104} by="middle" size={12} className="fill-pen">Anna’s cookie</Words></g> : <Words x={56} y={104} by="middle" size={12.5} className="fill-muted">has nothing</Words>}
      </Place>

      <rect x="152" y="14" width="272" height="292" rx="13" className="fill-panel stroke-edge" strokeWidth="2.5" />
      {[['your site', !away], ['a free game', away]].map(([name, open], i) => (
        <g key={String(name)} opacity={i === 1 && t < GAME ? 0 : 1}>
          <rect x={164 + i * 112} y="23" width="104" height="25" rx="7" className={open ? 'fill-raised stroke-edge' : 'fill-panel'} strokeWidth="1.5" />
          <Words x={216 + i * 112} y={40} by="middle" size={13} className={open ? 'fill-ink' : 'fill-muted'}>{name}</Words>
        </g>
      ))}
      <path d="M152 56h272" className="stroke-edge" strokeWidth="1.5" opacity="0.5" />
      {away ? (
        <g data-note="violet">
          <rect x="172" y="72" width="232" height="112" rx="12" className="fill-note" />
          <path d="M272 104l44 26-44 26z" className="fill-pen" />
          <Words x={288} y={210} by="middle" size={22} hand>Play now, for free!</Words>
          <rect x="172" y="226" width="232" height="62" rx="8" fill="none" className="stroke-fail" strokeWidth="2" strokeDasharray="5 6" />
          <text x="184" y="248" fontSize="12" className="fill-fail font-mono">form → your site</text>
          <text x="184" y="268" fontSize="12" className="fill-fail font-mono">email=evil@…</text>
          <Words x={396} y={248} by="end" size={16} hand className="fill-fail">nobody sees it</Words>
        </g>
      ) : t >= OPENS ? (
        <>
          <Words x={172} y={84} size={19} className="title fill-ink">Banana bread</Words>
          <Words x={404} y={84} by="end" size={13} className={t >= FRIEND && !known ? 'fill-fail' : 'fill-pass'}>{t >= FRIEND && !known ? 'Sign in' : 'Hello, Anna'}</Words>
          <g data-note="yellow">
            <rect x="172" y="100" width="232" height="44" rx="8" className="fill-note" />
            <Words x={184} y={118} size={12} className="fill-pen">Ben</Words>
            <Words x={184} y={135} size={13} className="fill-pen">Lovely, thank you!</Words>
          </g>
          <rect x="172" y="154" width="232" height={show === 'text' ? 62 : 84} rx="8" className={glow ? 'fill-fail' : 'fill-raised'} opacity={glow ? 0.18 + 0.1 * Math.sin(t * 9) : 1} />
          <Words x={184} y={172} size={12}>x</Words>
          {show === 'text' ? (
            <>
              <text x="184" y="190" fontSize="12" className="fill-ink font-mono">&lt;img src=x</text>
              <text x="184" y="206" fontSize="12" className="fill-ink font-mono"> onerror="send(…)"&gt;</text>
            </>
          ) : (
            <>
              <rect x="184" y="180" width="38" height="34" rx="4" fill="none" className="stroke-edge" strokeWidth="1.5" />
              <path d="M190 208l9-12 6 7 4-4 7 9M196 187l18 20" fill="none" className="stroke-edge" strokeWidth="1.5" />
              <Words x={234} y={202} size={18} hand className={runs ? 'fill-fail' : 'fill-pass'}>{t < RUNS ? '' : runs ? 'its code runs!' : 'the CSP says no'}</Words>
            </>
          )}
          {token && <Words x={184} y={264} size={12} className="fill-muted">Each form here carries a secret.</Words>}
        </>
      ) : <Words x={288} y={170} by="middle" size={20} hand className="fill-muted">not opened yet</Words>}
      <g data-note="orange">
        <rect x="324" y="274" width="88" height="22" rx="5" className="fill-note stroke-edge" strokeWidth="1.2" />
        <Words x={368} y={289} by="middle" size={11.5} className="fill-pen">{hidden ? 'HttpOnly' : 'cookie'}</Words>
      </g>

      <Place x={454} y={76} w={134} h={140} name="Your server">
        <Words x={14} y={56} size={13}>Anna</Words>
        <Words x={14} y={76} size={12.5} className="fill-muted">email:</Words>
        <Words x={14} y={94} size={13} className={changed ? 'fill-fail' : 'fill-ink'}>{changed ? 'evil@…' : 'anna@…'}</Words>
        {ran && t >= RUNS + 1 && !stolen && <Words x={14} y={122} size={17} hand className="fill-fail">“Anna” clicks</Words>}
      </Place>

      {/* A comment goes past Anna, straight to the server. */}
      <Packet from={[126, 330]} to={[500, 330]} way={share(t, WRITES, WRITES + 2.4)} text="a comment" colour="fill-raised" ink="fill-ink" />
      <Packet from={SERVER} to={RIGHT} way={share(t, OPENS - 0.8, OPENS)} text="page" />
      {stolen && <Packet from={LEFT} to={THIEF} way={share(t, RUNS + 0.4, RUNS + 1.4)} text="cookie" colour="fill-fail" ink="fill-panel" />}
      {runs && !stolen && <Packet from={RIGHT} to={SERVER} way={share(t, RUNS + 0.3, RUNS + 1)} text="click" colour="fill-fail" ink="fill-panel" />}
      <Packet from={[400, 146]} to={SERVER} way={share(t, FORM, FORM + 1)} text={sent ? 'form + cookie' : 'form'} colour="fill-fail" ink="fill-panel" />
      <Packet from={RIGHT} to={SERVER} way={share(t, FRIEND, FRIEND + 0.8)} text={known ? 'link + cookie' : 'link'} />

      {step && <Words x={14} y={358} size={21} hand>{step.name}</Words>}
      {(step?.wrong ?? step?.fine) && t >= step!.at + 1 && <Words x={14} y={386} size={24} hand className={step!.wrong ? 'fill-fail' : 'fill-pass'}>{step!.wrong ?? step!.fine}</Words>}
    </>
  )
}
