import type { SeriesBrief } from '@/kinds/videos'

/** The public playlist, read on 2026-12-25, in the original order. The titles are the original ones without what all of them repeat. Only the names of the sections are ours. */
const playlist = 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX'

export default {
  title: 'System Design Playlist',
  author: 'Gaurav Sen',
  order: 3,
  roles: ['backend'],
  setting: 'The parts behind every big system, from load balancing to consensus, in short videos.',
  seasons: [
    {
      title: 'The building blocks',
      playlist,
      videos: [
        { ep: 1, id: 'SqcXvc3ZmRU', title: 'System Design Primer: How to start with distributed systems?', length: '9:22' },
        { ep: 2, id: 'xpDnVSmNFX0', title: 'Horizontal vs. Vertical Scaling', length: '7:56' },
        { ep: 3, id: 'K0Ta65OqQkY', title: 'What is load balancing?', length: '13:50' },
        { ep: 4, id: 'zaRkONvyGr8', title: 'What is consistent hashing and where is it used?', length: '10:50' },
        { ep: 5, id: 'oUJbuFMyBDk', title: 'What is a message queue and where is it used?', length: '9:59' },
        { ep: 6, id: 'qYhRvH9tJKw', title: 'What is a microservice architecture and what are its advantages?', length: '8:19' },
        { ep: 7, id: '5faMjKuB9bc', title: 'What is database sharding?', length: '8:56' },
        { ep: 8, id: 'zw7VwIlkPPc', title: 'Caching in distributed systems: A friendly introduction', length: '11:25' },
        { ep: 9, id: '-BOysyYErLY', title: 'How to avoid a single point of failure in distributed systems', length: '6:34' },
        { ep: 10, id: 'b4_6thkYZXs', title: 'What is a CDN (Content Delivery Network)?', length: '5:43' },
        { ep: 11, id: 'FMhbR_kQeHw', title: 'What is the Publisher Subscriber Model?', length: '11:25' },
        { ep: 12, id: 'rJHTK2TfZ1I', title: "What's an Event Driven System?", length: '14:59' },
        { ep: 13, id: 'xQnIN9bW0og', title: 'Introduction to NoSQL databases', length: '26:18' },
        { ep: 14, id: '_YlYuNMTCc8', title: 'What is an API and how do you design it?', length: '15:26' },
      ],
    },
    {
      title: 'Real products',
      playlist,
      videos: [
        { ep: 15, id: 'tndzLznxq40', title: 'Tinder as a microservice architecture', length: '36:41' },
        { ep: 16, id: 'QmX2NPkJTKg', title: 'Designing Instagram: System Design of News Feed', length: '24:29' },
        { ep: 17, id: 'vvhC64hQZMk', title: 'WhatsApp System Design: Chat Messaging Systems for Interviews', length: '25:15' },
        { ep: 18, id: 'x9Hrn0oNmJM', title: 'How Netflix onboards new content: Video Processing at scale', length: '10:44' },
      ],
    },
    {
      title: 'Data at scale',
      playlist,
      videos: [
        { ep: 19, id: '0myM0k1mjZw', title: 'Capacity Planning and Estimation: How much data does YouTube store daily?', length: '13:12' },
        { ep: 20, id: '_5vrfuwhvlQ', title: 'How databases scale writes: The power of the log', length: '17:22' },
        { ep: 21, id: 'GeGxgmPTe4c', title: 'Distributed Consensus and Data Replication strategies on the server', length: '15:48' },
        { ep: 22, id: 'OcUKFIjhKu0', title: 'Designing a location database: QuadTrees and Hilbert Curves', length: '22:22' },
        { ep: 23, id: 'm4q7VkgDWrM', title: 'Data Consistency and Tradeoffs in Distributed Systems', length: '25:42' },
      ],
    },
    {
      title: 'For the interview',
      playlist,
      videos: [
        { ep: 24, id: '07BVxmVFDGY', title: 'System Design Interview: TikTok architecture with sudoCODE', length: '45:35' },
        { ep: 25, id: 'CtmBGH8MkX4', title: '5 Tips for System Design Interviews', length: '8:19' },
        { ep: 26, id: 'CC-AxHIgBSM', title: 'System Design Walkthrough at InterviewReady', length: '4:55' },
      ],
    },
  ],
} satisfies SeriesBrief
