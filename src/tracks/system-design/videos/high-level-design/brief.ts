import type { SeriesBrief } from '@/kinds/videos'

/** The public playlist, read on 2026-12-25, in the original order. The titles are the original ones without what all of them repeat. Only the names of the sections are ours. */
const playlist = 'https://www.youtube.com/playlist?list=PL6W8uoQQ2c63W58rpNFDwdrBnq5G3EfT7'

export default {
  title: 'High Level Design',
  author: 'Shrayansh (Concept && Coding)',
  order: 4,
  roles: ['backend'],
  setting: 'From the first protocol to circuit breakers, with the designs that interviewers like to ask for.',
  seasons: [
    {
      title: 'The foundations',
      playlist,
      videos: [
        { ep: 1, id: 'rliSgjoOFTs', title: 'Ultimate LLD and HLD Roadmap', length: '11:04' },
        { ep: 2, id: 'JwTiZ9ENquI', title: 'Network Protocols: Client Server vs P2P, WebSocket vs WebRTC', length: '14:04', language: 'Hindi' },
        { ep: 3, id: 'S6KQkIxNm_k', title: 'Network Protocols', length: '14:04', language: 'English dubbed' },
        { ep: 4, id: '3qRBeZsUa18', title: 'CAP Theorem', length: '18:41', language: 'Hindi' },
        { ep: 5, id: 'l1OCmsBnQ3g', title: 'Microservices Design Patterns, part 1: Introduction and Decomposition Pattern', length: '29:19' },
        { ep: 6, id: 'qGlUKtjqaEQ', title: 'Microservices Design Patterns: SAGA, Strangler and CQRS', length: '30:55' },
        { ep: 7, id: 'rExh5cPMZcI', title: 'Scale from Zero to Million Users', length: '35:14', language: 'Hindi' },
        { ep: 8, id: 'jqUNbqfsnuw', title: 'Consistent Hashing with Example', length: '31:46', language: 'Hindi' },
        { ep: 9, id: 'C7_--hAhiaM', title: 'Design URL Shortening Service like TinyURL', length: '32:15' },
        { ep: 10, id: 'WZjSFNPS9Lo', title: 'Back-Of-The-Envelope Estimation for System Design Interview', length: '32:47' },
      ],
    },
    {
      title: 'Designs and decisions',
      playlist,
      videos: [
        { ep: 11, id: 'VKNIhztQnbY', title: 'Design a Key-Value Store', length: '59:44' },
        { ep: 12, id: 'fG8c-huFt70', title: 'SQL vs NoSQL', length: '36:00' },
        { ep: 13, id: 'a8KUKOh3YXk', title: 'WhatsApp System Design', length: '50:22' },
        { ep: 14, id: 'X5daFTDfy2g', title: 'Design Rate Limiter', length: '33:34' },
        { ep: 15, id: 'mI73eTlSqeU', title: 'Design Idempotent POST API', length: '36:39' },
        { ep: 16, id: 'iL7_8TmrePM', title: 'Design High Availability & Resilience System', length: '27:02' },
        { ep: 17, id: 'oVZtzZVe9Dg', title: 'Distributed Messaging Queue like Kafka, RabbitMQ', length: '45:13' },
      ],
    },
    {
      title: 'Traffic and data',
      playlist,
      videos: [
        { ep: 18, id: 'yeaPUFaXgdA', title: 'Proxy vs Reverse Proxy', length: '28:45' },
        { ep: 19, id: 'vJYycNWAYZU', title: 'Load Balancer & Different Algorithms', length: '23:21' },
        { ep: 20, id: 'RtOyBwBICRs', title: 'Distributed Cache and Caching Strategies', length: '37:41' },
        { ep: 21, id: 'ET_DnJgfplY', title: 'Handle Distributed Transactions: 2PC, 3PC and SAGA', length: '43:27' },
        { ep: 22, id: '6ZquiVH8AGU', title: 'Database Indexing', length: '1:23:52' },
        { ep: 23, id: 'D3XhDu--uoI', title: 'Concurrency Control in Distributed System', length: '1:04:45' },
        { ep: 24, id: 'lceenm34m-w', title: 'Two Phase Locking (2PL)', length: '41:25' },
      ],
    },
    {
      title: 'Security, and a sudden crowd',
      playlist,
      videos: [
        { ep: 25, id: '3Gx3e3eLKrg', title: 'OAuth 2.0: Explained with API Request and Response Sample', length: '35:24' },
        { ep: 26, id: 'GtSUeAkPEP0', title: 'Symmetric & Asymmetric Encryption', length: '51:03' },
        { ep: 27, id: 'gjVYRl167RQ', title: 'JWT Explained: JWT vs SessionID', length: '49:27' },
        { ep: 28, id: '1aamH7sA8FY', title: 'Thundering Herd Effect on Ticket Booking App', length: '11:42' },
      ],
    },
    {
      title: 'Microservices',
      playlist,
      videos: [
        { ep: 29, id: 'dkgxvnk8cWw', title: 'API Gateway and Microservices Architecture', length: '23:18' },
        { ep: 30, id: 'eIxdHepOeHw', title: 'Service Mesh and its Architecture', length: '23:54' },
        { ep: 31, id: 'QVdX34quUgU', title: 'How DNS works?', length: '33:01' },
        { ep: 32, id: 'NE_LPGHYrMc', title: 'In How many Microservices we should divide Monolithic System', length: '27:47' },
        { ep: 33, id: '3pYioNIPj84', title: 'Understand Attacks: CSRF, XSS, CORS, SQL Injection with Demo', length: '24:51' },
        { ep: 34, id: 'QaH7r4V4RmE', title: 'Dual Write Problem: Designing Event-Driven Microservices', length: '41:14' },
        { ep: 35, id: 'h1mrflwF6Lc', title: 'Service Discovery in Microservices', length: '41:06' },
        { ep: 36, id: 'o9uCQHdh4DU', title: 'Rate Limiter: Fault Tolerance in Distributed Microservices', length: '51:28' },
        { ep: 37, id: 'Ax0ycLJvvfc', title: 'Bulkhead Pattern: Fault Tolerance in Distributed Microservices', length: '39:19' },
        { ep: 38, id: 'oOFnyUpUDtg', title: 'Retry Pattern: Fault Tolerance in Distributed Microservices', length: '42:49' },
        { ep: 39, id: '_kCWAf8kEYI', title: 'Circuit Breaker: Fault Tolerance in Distributed Microservices', length: '31:14' },
      ],
    },
  ],
} satisfies SeriesBrief
