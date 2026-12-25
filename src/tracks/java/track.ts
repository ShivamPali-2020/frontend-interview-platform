import type { Track } from '@/lib/registry'

export default {
  title: 'Java',
  order: 10,
  roles: ['testing'],
  colour: 'orange',
  promise: 'As much Java as somebody needs who tests, and as an interviewer asks for.',
  doodle: ['M62 42H122V72a20 20 0 0 1 -20 20H82a20 20 0 0 1 -20 -20z', 'M122 48h7a12 12 0 0 1 0 24h-8', 'M50 102H136', 'M82 32c-7 -8 7 -11 0 -20', 'M100 32c-7 -8 7 -11 0 -20'],
  soon: [
    'Lessons: the language, its collections and streams, for people who test',
    'Coding questions that run in your browser',
    'Selenium and TestNG',
  ],
  resources: [
    { tab: 'learn', title: 'Getting started with Java', about: 'The official way in, from the first class on.', to: 'https://dev.java/learn/first-steps/first-java-code/getting-started/' },
    { tab: 'learn', title: 'The collections', about: 'Lists, sets and maps, and which one an interviewer wants to hear.', to: 'https://dev.java/learn/api/collections-and-streams/collections-framework/' },
    { tab: 'learn', title: 'Streams', about: 'Filter, map and collect, without a loop.', to: 'https://dev.java/learn/api/collections-and-streams/streams/' },
    { tab: 'learn', title: 'Selenium WebDriver', about: 'The official guide, with examples in Java.', to: 'https://www.selenium.dev/documentation/webdriver/' },
    { tab: 'learn', title: 'TestNG', about: 'Groups, data providers and tests that run side by side.', to: 'https://testng.org/' },
  ],
} satisfies Track
