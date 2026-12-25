import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { runnerImport, type Plugin } from 'vite'
import type * as Heads from '../src/lib/heads'
import { SITE } from '../src/lib/address.ts'
import { cards } from './cards.ts'

const text = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const meta = (key: 'name' | 'property', name: string, content = '') => (content ? [`<meta ${key}="${name}" content="${text(content)}" />`] : [])

/** What one page says about itself. The program behind a search or a chat reads this, and most of them never run our scripts. */
export const tagsOf = ({ title, short, about, address, hidden }: Heads.Head) =>
  [
    `<title>${text(title)}</title>`,
    ...meta('name', 'description', about),
    ...(hidden ? meta('name', 'robots', 'noindex') : []),
    ...(address ? [`<link rel="canonical" href="${address}" />`] : []),
    ...meta('property', 'og:site_name', 'Engineering Gym'),
    ...meta('property', 'og:type', 'website'),
    ...meta('property', 'og:title', short),
    ...meta('property', 'og:description', about),
    ...meta('property', 'og:url', address),
    ...meta('property', 'og:image', `${SITE}/preview.png`),
    ...meta('property', 'og:image:width', '1200'),
    ...meta('property', 'og:image:height', '630'),
    ...meta('name', 'twitter:card', 'summary_large_image'),
  ].join('\n    ')

/**
 * The site is one page that draws all others. But whoever asks for an address gets a file of its own, with the right title,
 * description and picture, a list of all pages for search engines, and an honest 404 for an address that does not exist.
 */
export const heads = (): Plugin => ({
  name: 'heads',
  apply: 'build',
  applyToEnvironment: ({ name }) => name === 'client',
  async writeBundle({ dir }) {
    const { module } = await runnerImport<typeof Heads>('/src/lib/heads.ts', { configFile: false, logLevel: 'error', plugins: [cards()], resolve: { tsconfigPaths: true } })
    const html = readFileSync(join(dir!, 'index.html'), 'utf8')
    const write = (file: string, content: string) => {
      mkdirSync(dirname(join(dir!, file)), { recursive: true })
      writeFileSync(join(dir!, file), content)
    }
    for (const head of module.heads) write(head.file, html.replace(/<title>.*<\/title>/, () => tagsOf(head)))
    const listed = module.heads.filter((head) => head.listed)
    write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map(({ address }) => `  <url><loc>${address}</loc></url>`).join('\n')}\n</urlset>\n`)
    // A page that no search engine may show says so itself. If it was forbidden here, nobody would read that.
    write('robots.txt', `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`)
  },
})
