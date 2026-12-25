import type { Track } from '@/lib/registry'

export default {
  title: 'Databases',
  order: 6,
  roles: ['backend'],
  colour: 'teal',
  promise: 'Questions that are answered in milliseconds, and money that is never counted twice.',
  doodle: ['M58 25c0 -9 19 -15 42 -15s42 6 42 15s-19 15 -42 15s-42 -6 -42 -15z', 'M58 25V85c0 9 19 15 42 15s42 -6 42 -15V25', 'M58 45c0 9 19 15 42 15s42 -6 42 -15', 'M58 65c0 9 19 15 42 15s42 -6 42 -15'],
  soon: [
    'Lessons: SQL and joins, indexes, transactions, modelling, and Redis',
    'Problems with real SQL, such as a report that takes 40 seconds',
    'A mock interview about SQL and data',
  ],
  resources: [
    { tab: 'learn', title: 'The PostgreSQL tutorial', about: 'Tables, joins, transactions and windows, in the official words.', to: 'https://www.postgresql.org/docs/current/tutorial.html' },
    { tab: 'learn', title: 'Use the index, Luke', about: 'A free book about the one thing that makes most queries fast.', to: 'https://use-the-index-luke.com/' },
    { tab: 'learn', title: 'Reading EXPLAIN', about: 'What the database plans to do, and where it loses its time.', to: 'https://www.postgresql.org/docs/current/using-explain.html' },
    { tab: 'learn', title: 'Transaction isolation', about: 'What two people see who change the same row.', to: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
    { tab: 'learn', title: 'The data types of Redis', about: 'Lists, sets, streams, and what each of them is good for.', to: 'https://redis.io/docs/latest/develop/data-types/' },
  ],
} satisfies Track
