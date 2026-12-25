import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const FONTS = 'node_modules/@excalidraw/excalidraw/dist/prod/fonts'

/** The whiteboard asks for its fonts by address, so the build does not see them. Without this, it would get them from another website. */
export const whiteboardFonts = (): Plugin => ({
  name: 'whiteboard-fonts',
  apply: 'build',
  applyToEnvironment: ({ name }) => name === 'client',
  generateBundle() {
    for (const file of globSync('*/*.woff2', { cwd: FONTS })) this.emitFile({ type: 'asset', fileName: `excalidraw/fonts/${file}`, source: readFileSync(join(FONTS, file)) })
  },
})
