import type { Plugin } from 'vite'

/**
 * Practice code gets the development version of React, also on the public site: with its warnings, its full error messages
 * and Strict Mode. The page itself has the small and fast version. So the locked frame is built on its own.
 */
export const practiceFrame = (): Plugin => ({
  name: 'practice-frame',
  config: (_, { command }) =>
    command === 'build'
      ? {
          environments: {
            frame: {
              consumer: 'client',
              define: { 'process.env.NODE_ENV': '"development"' },
              resolve: { conditions: ['module', 'browser', 'development'] },
              // It lands next to the files of the page.
              build: { outDir: '.cloudflare/output/v1/workers/default/assets', emptyOutDir: false, copyPublicDir: false, rolldownOptions: { input: 'frame.html' } },
            },
          },
        }
      : undefined,
  async buildApp(builder) {
    await builder.build(builder.environments.client!)
    await builder.build(builder.environments.frame!)
  },
})
