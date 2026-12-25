import type { Track } from '@/lib/registry'

export default {
  title: 'Playwright',
  order: 9,
  roles: ['testing'],
  colour: 'green',
  promise: 'Tests that click through a real browser, and that people trust.',
  doodle: ['M34 14H166a6 6 0 0 1 6 6V94a6 6 0 0 1 -6 6H34a6 6 0 0 1 -6 -6V20a6 6 0 0 1 6 -6z', 'M28 34H172', 'M40 24h0.5', 'M50 24h0.5', 'M94 50L108 86L114 72L129 69z', 'M50 56l6 6l12 -14'],
  soon: [
    'Lessons with every example in TypeScript and in Java',
    'Bug hunts: you write tests for an app in which bugs are hidden',
    'API tests, and running all of it for every change',
  ],
  resources: [
    { tab: 'learn', title: 'Writing tests', about: 'The first test, and what Playwright waits for by itself.', to: 'https://playwright.dev/docs/writing-tests' },
    { tab: 'learn', title: 'Locators', about: 'How to find a button so that the test survives the next design.', to: 'https://playwright.dev/docs/locators' },
    { tab: 'learn', title: 'Best practices', about: 'What makes a test reliable, from the people who build the tool.', to: 'https://playwright.dev/docs/best-practices' },
    { tab: 'learn', title: 'API testing', about: 'Asking a server without opening a page.', to: 'https://playwright.dev/docs/api-testing' },
    { tab: 'learn', title: 'Playwright for Java', about: 'The same tool with JUnit or TestNG.', to: 'https://playwright.dev/java/docs/intro' },
  ],
} satisfies Track
