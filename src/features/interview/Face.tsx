import type { Name } from './people'

type Look = {
  skin: string
  hair: string
  shirt: string
  /** Hair in front of the head, and behind the shoulders. */
  front: string
  back?: string
  beard?: string
  /** A short beard is only a shadow. */
  shadow?: boolean
  moustache?: boolean
  glasses?: boolean
  rings?: boolean
  freckles?: boolean
}

const LOOKS: Record<Name, Look> = {
  Rishi: { skin: '#c98d62', hair: '#1d1a21', shirt: '#2f6f8f', front: 'M36 47c-3-19 7-31 25-31 17 0 27 11 24 31-2-7-5-12-9-15-11 3-22 2-31-2-5 4-8 10-9 17z', beard: 'M37.5 55c1.5 17 10 27 22.5 27s21-10 22.5-27c-1.5 6-4 9.5-7.5 11-3-4-8-5.5-15-5.5s-12 1.5-15 5.5c-3.5-1.5-6-5-7.5-11z', shadow: true },
  Meera: { skin: '#b9764c', hair: '#1a171d', shirt: '#7b5cff', back: 'M33 52c-3-26 9-38 27-38s30 12 27 38c-1 13 4 25 6 40H27c2-15 7-27 6-40z', front: 'M36 50c-1-17 8-28 24-29 16 1 25 12 24 29-6-3-11-10-13-18-3 4-7 6-11 7-4-1-8-3-11-7-2 8-7 15-13 18z', rings: true },
  Kiran: { skin: '#a9693f', hair: '#4a4650', shirt: '#c93066', front: 'M35 46c-4-8-1-14 4-17 0-6 6-10 12-9 4-5 13-5 17 0 6-1 12 3 12 9 5 3 8 9 4 17-2-6-4-10-8-12-10 2-23 2-33 0-4 2-6 6-8 12z', glasses: true, moustache: true },
  Maya: { skin: '#7a4a2e', hair: '#17131a', shirt: '#0a7d5d', back: 'M29 56c-9-6-9-18-2-24-1-11 9-19 18-18 7-8 23-8 30 0 10-1 19 7 18 18 7 6 7 18-2 24-2 8-10 12-17 10H46c-7 2-15-2-17-10z', front: 'M37 46c-1-15 9-24 23-24s24 9 23 24c-4-7-9-12-14-13-6 2-12 2-18 0-5 1-10 6-14 13z', rings: true },
  Alex: { skin: '#eab993', hair: '#7a4a26', shirt: '#45434d', front: 'M36 47c-5-13-1-24 9-26 5-8 22-9 29-2 9 1 14 13 10 28-2-6-4-10-7-13-4 1-8 0-11-3-5 4-12 5-18 3-5 2-9 7-12 13z' },
  Emma: { skin: '#f3cdb2', hair: '#b4532a', shirt: '#e8a13a', back: 'M34 48c-2 9 0 16-3 24 6 4 13 3 18 1h22c5 2 12 3 18-1-3-8-1-15-3-24z', front: 'M35 56c-5-24 5-40 25-40s30 16 25 40c-4-3-7-10-8-17-13 1-22-3-28-9-3 9-8 20-14 26z', glasses: true },
  Daniel: { skin: '#e8b48e', hair: '#a09dab', shirt: '#4a2bd6', front: 'M36 46c-2-10 0-17 5-20 4-8 12-10 19-10s15 2 19 10c5 3 7 10 5 20-2-5-3-9-5-13-5-6-12-8-19-8s-14 2-19 8c-2 4-3 8-5 13z', beard: 'M37 52c1 19 10 32 23 32s22-13 23-32c-3 7-6 10-10 11-4-3-8-4-13-4s-9 1-13 4c-4-1-7-4-10-11z' },
  Ruby: { skin: '#f1c6a6', hair: '#e0ac45', shirt: '#0a7d5d', back: 'M50 21c-4-9 2-15 10-15s14 6 10 15z', front: 'M35 51c-3-21 7-33 25-33s28 12 25 33c-3-8-7-14-13-18-7 3-17 3-24 0-6 4-10 10-13 18z', freckles: true },
}

const HEAD = 'M37 47c0-17 9-27 23-27s23 10 23 27c0 21-9 35-23 35S37 68 37 47z'

/** An interviewer. They blink, and whatever has `data-state` around them says what else they do (`styles.css`). */
export function Face({ name, className = 'size-full' }: { name: Name; className?: string }) {
  const { skin, hair, shirt, front, back, beard, shadow, moustache, glasses, rings, freckles } = LOOKS[name]
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={`face ${className}`} fill="none" stroke="#17161c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {back && <path className="head" d={back} fill={hair} />}
      <path d="M10 124c1-22 15-31 34-34h32c19 3 33 12 34 34z" fill={shirt} />
      <path d="M49 74h22v15c0 7-5 11-11 11s-11-4-11-11z" fill={skin} />
      <g className="head">
        <path d="M36.5 45.5a4.5 6.5 0 1 0 0 13zM83.5 45.5a4.5 6.5 0 1 1 0 13z" fill={skin} />
        <path d={HEAD} fill={skin} />
        {beard && <><path d={beard} fill={hair} stroke="none" opacity={shadow ? 0.5 : 1} /><path d={HEAD} /></>}
        {freckles && <path d="M46 58v0M49.5 60v0M71 60v0M74.5 58v0" stroke="#b3693f" strokeWidth="2" />}
        <g className="eyes" fill="#17161c" stroke="none"><ellipse cx="51" cy="50" rx="2.5" ry="3.2" /><ellipse cx="69" cy="50" rx="2.5" ry="3.2" /></g>
        <path className="brows" d="M46 43c2.5-2 6-2.2 8.5-1M65.5 42c2.5-1.2 6-1 8.5 1" />
        <path d="M60.5 51c-.8 4-2.8 6.5-2 8 .6 1 2.4 1.2 3.8.7" strokeWidth="2" />
        {moustache && <path d="M50 63c3-3 7-3 10-1 3-2 7-2 10 1-3 1-6 1-10 0-4 1-7 1-10 0z" fill={hair} stroke="none" />}
        <path className="smile" d="M53 68c4 4 10 4 14 0" />
        <path className="mouth" d="M53 67.5c4-1 10-1 14 0 0 6-3 8.5-7 8.5s-7-2.5-7-8.5z" fill="#5b1a2b" strokeWidth="2" />
        {glasses && <path d="M48 43.5h5a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5v-3a5 5 0 0 1 5-5zM67 43.5h5a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5v-3a5 5 0 0 1 5-5zM58 49c1.3-1 2.7-1 4 0" strokeWidth="2" />}
        <path d={front} fill={hair} />
        {rings && <path d="M35.5 61.5v0M84.5 61.5v0" stroke="#17161c" strokeWidth="6.6" />}
        {rings && <path d="M35.5 61.5v0M84.5 61.5v0" stroke="#ffd84d" strokeWidth="4" />}
      </g>
    </svg>
  )
}
