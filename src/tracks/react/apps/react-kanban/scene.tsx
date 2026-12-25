import { delay, range } from '@/design/timing'

export default (
  <>
    {range(3).map((i) => <rect key={i} x={24 + i * 66} y="14" width="60" height="92" rx="8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".4" />)}
    {[[0, 0], [0, 1], [1, 0], [2, 0], [2, 1], [2, 2]].map(([column, row]) => <rect key={`${column}${row}`} x={32 + column! * 66} y={24 + row! * 26} width="44" height="19" rx="5" opacity=".18" />)}
    <rect x="32" y="76" width="44" height="19" rx="5" className="fly" style={delay(0, { '--x': '66px', '--y': '-26px' })} />
    <rect x="98" y="50" width="44" height="19" rx="5" className="fly" style={delay(1.5, { '--x': '-66px', '--y': '26px' })} />
  </>
)
