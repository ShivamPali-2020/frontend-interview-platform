// The email with a code is a day pass for the gym. To look at it after a change:
// pnpm exec node -e "import('./server/pass.ts').then((m) => console.log(m.passFor('482913', 10).html))" > /tmp/pass.html

const [INK, PAPER, PEN] = ['#17161c', '#ffe27a', '#4a2bd6']
const TEXT = `color:${INK};font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`
/** Every system has a handwriting of its own. */
const HAND = `color:${PEN};font-family:Caveat,'Bradley Hand','Segoe Print',cursive;font-weight:bold`
/** A cell without words, or it would be as high as a line. */
const BARE = 'font-size:0;line-height:0'

/** Which of the five bars (or gaps) of a digit are wide, in the barcode "Interleaved 2 of 5". */
const WIDE = ['00110', '10001', '01001', '11000', '00101', '10100', '01100', '00011', '10010', '01010']

/** A real barcode, as the widths of a bar, a gap, a bar and so on. Two digits share a group: the bars are the first one, and the gaps between them the second one. */
export function barcode(digits: string) {
  const pairs = digits.match(/../g)!.flatMap(([bars, gaps]) => [...WIDE[Number(bars)]!].flatMap((bar, i) => [bar, WIDE[Number(gaps)]![i]!]))
  return [...'0000', ...pairs, ...'100'].map((wide) => (wide === '1' ? 8 : 3))
}

const table = (style: string, rows: string) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="${style}">${rows}</table>`
const block = (width: number, height: number, colour = INK) => `<td width="${width}" height="${height}" bgcolor="${colour}" style="${BARE}"></td>`
const field = (name: string, value: string) => `<td width="33%" valign="top" style="padding-right:4px;${TEXT};font-size:14px;line-height:20px;font-weight:bold"><span style="font-size:11px;font-weight:normal">${name}</span><br>${value}</td>`
/** Half a circle, cut out of the edge. A program that cannot draw it leaves the place empty, and that looks torn, too. */
const notch = (side: 'left' | 'right') => `<td width="11" height="22" style="${BARE};background:radial-gradient(circle at ${side} center,transparent 10px,${PAPER} 11px)"></td>`

/** Programs for email know no style sheets of a site, so everything stands in the tags. There are no pictures, because many programs ask before they load one. */
export function passFor(code: string, minutes: number) {
  const newest = 'If you asked for several, only the newest one works.'
  const ignore = 'You did not ask for it? Then somebody mistyped their address, and you can ignore this. Nobody reads answers to this email.'
  const barbell = [[3, 4], [3, 12], [4, 20], [13, 4], [4, 20], [3, 12], [3, 4]].map(([width, height]) => `<td valign="middle" style="${BARE}">${table('', `<tr>${block(width!, height!)}</tr>`)}</td>`).join('')
  const bars = barcode(code).map((width, i) => block(width, 52, i % 2 ? PAPER : INK)).join('')
  return {
    text: `Your code for Engineering Gym: ${code}\n\nIt works for ${minutes} minutes. ${newest}\n\n${ignore}\n`,
    // "light only", because the Gmail apps would change the colours at night.
    html: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light only"><title>Day pass</title></head>
<body bgcolor="#ffffff" style="margin:0;padding:0">
<div style="display:none;max-height:0;overflow:hidden">Your day pass. Enter the code within ${minutes} minutes.</div>
${table('width:100%;background:radial-gradient(#d5d5de 1.3px,#ffffff 1.6px);background-size:26px 26px', `<tr><td align="center" style="padding:32px 8px">
${table('width:100%;max-width:372px;border-radius:18px;box-shadow:0 14px 18px -14px rgba(0,0,0,.5)', `
<tr><td colspan="3" bgcolor="${PAPER}" style="padding:20px 20px 16px;border-radius:18px 18px 0 0">
${table('width:100%', `<tr><td width="43">${table('', `<tr>${barbell}</tr>`)}</td><td style="${TEXT};font-size:15px;font-weight:bold">Engineering Gym</td><td align="right" style="${HAND};font-size:22px;line-height:26px">Day pass</td></tr>`)}
<p style="margin:28px 0 0;${TEXT};font-size:14px">Your code</p>
<p style="margin:4px 0 24px;color:${INK};font-family:ui-monospace,Menlo,Consolas,'Courier New',monospace;font-size:54px;line-height:60px;font-weight:bold;letter-spacing:6px">${code}</p>
${table('width:100%', `<tr>${field('Enter within', `${minutes} minutes`)}${field('Lets in', '1 engineer')}${field('Good for', 'all machines')}</tr>`)}
</td></tr>
<tr>${notch('left')}<td bgcolor="${PAPER}" style="${BARE}"><div style="border-top:2px dashed ${INK}"></div></td>${notch('right')}</tr>
<tr><td colspan="3" bgcolor="${PAPER}" align="center" style="padding:16px 20px 20px;border-radius:0 0 18px 18px">
${table('', `<tr>${bars}</tr>`)}
<p style="margin:14px 0 0;${HAND};font-size:22px;line-height:26px">Have a good workout!</p>
</td></tr>`)}
${table('width:100%;max-width:372px', `<tr><td style="padding:22px 6px 0;${TEXT};font-size:13px;line-height:20px"><p style="margin:0 0 10px">${newest}</p><p style="margin:0">${ignore}</p></td></tr>`)}
</td></tr>`)}
</body></html>`,
  }
}
