import type { SeriesBrief } from '@/kinds/videos'

/** The public playlist, read on 2026-12-25, in the original order. The titles are the original ones without what all of them repeat. */
const playlist = 'https://www.youtube.com/playlist?list=PL4CFloQ4GGWICE0Tz6iXKfN3XWkXRlboU'

export default {
  title: 'Chakde System Design',
  author: 'Chirag Goel',
  order: 2,
  roles: ['frontend'],
  setting: 'Speed, mock interviews and whole products: Netflix, WhatsApp, a whiteboard and BookMyShow.',
  seasons: [
    {
      title: 'All videos',
      playlist,
      videos: [
        { ep: 1, id: 'sV_4pOGosnU', title: 'Introduction To System Design', length: '9:41', language: 'English subtitles' },
        { ep: 2, id: 'QemIfzcEeMM', title: 'Cracking Frontend System Design Interview', length: '46:41', language: 'English subtitles' },
        { ep: 3, id: '44mOnnt5pic', title: 'Frontend System Design Components', length: '55:01', language: 'English subtitles' },
        { ep: 4, id: 'XSVkWiW-t4k', title: 'How to Optimize Network Performance for Web Apps?', length: '1:10:32' },
        { ep: 5, id: '9JDlZxR8gVw', title: 'How to Optimize Assets Performance for Web Apps', length: '1:04:34' },
        { ep: 6, id: '-Sn48geZruk', title: 'Netflix Frontend System Design', length: '1:03:18' },
        { ep: 7, id: 'IKRbWT6LqIY', title: 'Design Autocomplete or Typeahead Suggestions, mock interview', length: '1:07:25' },
        { ep: 8, id: 'jWGSVN_4atk', title: 'Client-Server Architecture', length: '9:59', language: 'English subtitles' },
        { ep: 9, id: '6z7ZXb4ntbE', title: 'Design Configurable / Dynamic UI, mock interview', length: '54:30' },
        { ep: 10, id: 'HnYduOVY470', title: 'CodeSandbox Frontend System Design, mock interview, part 1', length: '34:12' },
        { ep: 11, id: 'c_kVh_-gQtI', title: 'Popular Coding Interview Questions For Frontend', length: '14:38' },
        { ep: 12, id: '1lNJVDfsTSo', title: 'Design Whiteboard (Excalidraw, Figma, Draw.io), mock interview', length: '1:06:22' },
        { ep: 13, id: 'I1b2XF8UJBs', title: "You Don't Know Javascript Yet! Performance Optimization", length: '37:57' },
        { ep: 14, id: 'yun65Nk8_vQ', title: 'How to crack front-end coding interviews?', length: '27:34' },
        { ep: 15, id: 'VgtD8OF6Yuw', title: 'Design Snake & Ladder Game', length: '48:13' },
        { ep: 16, id: 'o5aoJlcS8Rc', title: 'CodeSandbox Frontend System Design, mock interview, part 2', length: '46:41' },
        { ep: 17, id: 'pBG3BAsWCug', title: 'BookMyShow LLD, mock machine coding round', length: '59:37' },
        { ep: 18, id: '3mi-Cah2PtM', title: 'WhatsApp Frontend System Design', length: '58:49' },
        { ep: 19, id: '1XCL81J9VwY', title: 'Netflix Frontend System Design with Gaurav Sen, part 1', length: '50:53' },
        { ep: 20, id: 'IWFEZswMwc4', title: 'Netflix Backend System Design with Gaurav Sen, part 2', length: '59:51' },
        { ep: 21, id: 'NVXM94zJ8Tk', title: 'Frontend System Design Roadmap for Early & Senior Engineers', length: '38:38' },
        { ep: 22, id: 'JwxzDXnDBhw', title: 'Frontend System Design of W3Schools', length: '59:48' },
      ],
    },
  ],
} satisfies SeriesBrief
