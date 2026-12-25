import type { SeriesBrief } from '@/kinds/videos'

/** The public playlist, read on 2026-12-25. The videos are in the original order. Only the names of the sections are ours. */
const playlist = 'https://www.youtube.com/playlist?list=PL_KW_uw2ITn-7oV3nfL36VI77nsxJ1Ke5'

export default {
  title: 'Frontend System Design',
  author: 'Learnersbucket',
  order: 1,
  roles: ['frontend'],
  setting: 'From how a page renders to how BookMyShow sells tickets to 15 lakh people at once.',
  seasons: [
    {
      title: 'How pages load and render',
      playlist,
      videos: [
        { ep: 1, id: 'MsKyeVbHRZs', title: '55 Frontend system design concepts explained that every Frontend Engineer should know.', length: '41:02' },
        { ep: 2, id: 'A1uJ0bIoyoQ', title: 'Announcing frontend interview preparation series round-wise', length: '2:23' },
        { ep: 3, id: 'CXqBvLOEWR4', title: 'How a webpage is rendered in the browser?', length: '9:09' },
        { ep: 4, id: 'vUYlooUMPj8', title: 'Every frontend rendering technique you need to know', length: '34:15' },
        { ep: 5, id: 'LccUsco04Ec', title: 'Why do we need React and How it works?', length: '18:44' },
        { ep: 6, id: '755UyQX1N6E', title: 'How is a webpage performance is measured?', length: '16:31' },
        { ep: 7, id: 'Dz0Hj8k5qyU', title: 'What is a webpage made of? And how to improve its performance?', length: '27:50' },
        { ep: 8, id: 'FdT8eVI-u90', title: 'Performance optimization case studies of Ebay, Instagram, Airbnb, and Slack web apps.', length: '22:47' },
        { ep: 9, id: 'J3mC3tCsKkA', title: 'Every frontend architecture explained', length: '30:10' },
        { ep: 10, id: 'c5TWBATfNgc', title: 'Every web optimization technique you need to know', length: '16:55' },
      ],
    },
    {
      title: 'Data, storage and the network',
      playlist,
      videos: [
        { ep: 11, id: '4_fvcf1sR_g', title: 'Different ways to host your frontend application and ship changes safely', length: '24:17' },
        { ep: 12, id: 'zlzQkSRtXic', title: 'Web Workers and Service Workers explained!', length: '25:54' },
        { ep: 13, id: 'FcnJ3h0bezk', title: 'What is a PWA? (Explained for Beginners → Senior engineers)', length: '19:03' },
        { ep: 14, id: 'MEimgScBTGw', title: 'All the browser-side storage explained in 15 minutes', length: '18:19' },
        { ep: 15, id: '7JdggRsOui8', title: "CDN explained in 20 minutes with Netflix's case study", length: '18:12' },
        { ep: 16, id: '9EHTOPvmC0Y', title: 'How does your website actually get its data? (All methods explained in 20 minutes)', length: '23:06' },
        { ep: 17, id: 'pOqO51M5FTU', title: 'How does Real-time data communication happens on the web? (Explained in 15 minutes)', length: '14:19' },
        { ep: 18, id: 'U-sppvP1Vks', title: "Pagination vs Virtualization explained with Apple's full-stack interview question", length: '17:33' },
      ],
    },
    {
      title: 'State',
      playlist,
      videos: [
        { ep: 19, id: 'HlPLAjjyMj4', title: 'Frontend State Architecture: Local, Server, URL, Global, and Workflow State', length: '21:13' },
        { ep: 20, id: 'Xk0hiub_5cg', title: 'Flux architecture explained in 10 minutes', length: '13:27' },
        { ep: 21, id: '3bv3GXScukg', title: 'MobX state management explained in 15 minutes', length: '17:03' },
        { ep: 22, id: 'j5i2Be_STvg', title: 'Atomic state management in React with Jotai addressing Context + Hooks bottlenecks', length: '13:15' },
      ],
    },
    {
      title: 'Security, code and users',
      playlist,
      videos: [
        { ep: 23, id: 'kWyO6-OzaHg', title: 'Web Security 101 - Injection-style attacks explained in 15 minutes', length: '15:44' },
        { ep: 24, id: 'JfZ0pUgK-sQ', title: 'Web security 101 - Trust exploitation attacks explained in 15 minutes', length: '13:44' },
        { ep: 25, id: 'CH8D6f9_u6I', title: 'Web security 101 - Availability & Defense explained in 15 minutes', length: '15:28' },
        { ep: 26, id: 'bom-VlyWMmg', title: 'Data normalization in Frontend', length: '16:33' },
        { ep: 27, id: 'nt6ObcFuObE', title: 'Style management in Frontend', length: '15:19' },
        { ep: 28, id: '03jG0jahRaI', title: 'Code management in Frontend', length: '16:30' },
        { ep: 29, id: 'VjWl1GqaXTw', title: 'Authentication & Authorization in Frontend explained!', length: '24:34' },
        { ep: 30, id: 'VX4MY3t7z9M', title: 'Internationalization and Accessibility in Frontend', length: '23:15' },
      ],
    },
    {
      title: 'Real products, explained',
      playlist,
      videos: [
        { ep: 31, id: 'HlonaoKQrJ4', title: 'Use this pattern to ace any frontend system design interview', length: '21:39' },
        { ep: 32, id: '1m5C_7J87Vo', title: 'How does login work for different domains that are part of the same company?', length: '7:37' },
        { ep: 33, id: 'BFtynL_k6s4', title: 'CAPRD Flow - The lifecycle of the food delivery apps explained', length: '16:12' },
        { ep: 34, id: 'zZsxBNJt1Os', title: 'How Netflix, YouTube & Spotify fight piracy in your browser?', length: '21:31' },
        { ep: 35, id: 'aQaKL5bOHyc', title: 'This is how ads follow you on different websites', length: '21:04' },
        { ep: 36, id: 'prV9eDJ1k1M', title: 'How BookMyShow handles 15 lakh users concurrently during concert ticket sales', length: '19:37' },
        { ep: 37, id: 'X0OZ1WtFCuY', title: 'Explained - How a UPI payment works behind the scenes', length: '30:23' },
        { ep: 38, id: 'XnSVnylp2W4', title: 'How do ad blockers stop ads before they load?', length: '17:04' },
        { ep: 39, id: '99vbs7RZZTo', title: 'Explained how live streaming works on the Web', length: '15:33' },
        { ep: 40, id: 'Fu7KvAhO0Ms', title: "How CAPTCHAs Decide You're Human?", length: '24:52' },
        { ep: 41, id: 'MvKYv-yVUdI', title: 'HLD of Select dropdown with search along with handling large list options in React', length: '29:51' },
        { ep: 42, id: 'E9hgm2UKhqE', title: 'HLD of Queued Chat UI Like Claude And ChatGPT | EmergentLabs SDE3 frontend interview question', length: '46:47' },
        { ep: 43, id: 'kVo4mJMsPs0', title: "HLD of nested checkbox component in React | Apple's frontend interview question", length: '20:45' },
        { ep: 44, id: 'PT27VZzY7lo', title: 'What is Forward Deployed Engineer and how to shift from Frontend to FDE?', length: '21:48' },
      ],
    },
  ],
} satisfies SeriesBrief
