/** Akshay Saini's official Namaste JavaScript playlists on YouTube. Checked 2026-12-24. */
export type Video = { id: string; title: string; length: string; ep?: number }
export type Season = { title: string; playlist: string; videos: Video[] }

export const seasons: Season[] = [
  {
    title: 'Season 1',
    playlist: 'https://www.youtube.com/playlist?list=PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP',
    videos: [
      { ep: 1, id: 'ZvbzSrg0afE', title: 'How JavaScript works & execution context', length: '4:54' },
      { ep: 2, id: 'iLWTnMzWtj4', title: 'How JavaScript code is executed & call stack', length: '23:42' },
      { ep: 3, id: 'Fnlnw8uY6jo', title: 'Hoisting in JavaScript', length: '19:11' },
      { ep: 4, id: 'gSDncyuGw0s', title: 'How functions work & variable environment', length: '21:45' },
      { ep: 5, id: 'QCRpVw2KXf8', title: 'Shortest JS program, window & this', length: '8:33' },
      { ep: 6, id: 'B7iF6G3EyIk', title: 'undefined vs not defined', length: '11:01' },
      { ep: 7, id: 'uH-tVP8MUs8', title: 'The scope chain, scope & lexical environment', length: '19:48' },
      { ep: 8, id: 'BNC6slYCj50', title: 'let & const, temporal dead zone', length: '21:41' },
      { ep: 9, id: 'lW_erSjyMeM', title: 'Block scope & shadowing', length: '19:57' },
      { ep: 10, id: 'qikxEIxsXco', title: 'Closures', length: '22:44' },
      { ep: 11, id: 'eBTBG4nda2A', title: 'setTimeout + closures interview question', length: '17:43' },
      { ep: 12, id: 't1nFAMws5FI', title: 'Crazy JS interview ft. closures', length: '32:45' },
      { ep: 13, id: 'SHINoHxvTso', title: 'First class & anonymous functions', length: '22:30' },
      { ep: 14, id: 'btj35dh3_U8', title: 'Callback functions ft. event listeners', length: '23:26' },
      { ep: 15, id: '8zKuNo4ay8E', title: 'Asynchronous JavaScript & event loop from scratch', length: '41:45' },
      { ep: 16, id: '2WJL19wDH68', title: "JS engine exposed, Google's V8 architecture", length: '28:30' },
      { ep: 17, id: 'nqsPmuicJJc', title: 'Trust issues with setTimeout()', length: '26:11' },
      { ep: 18, id: 'HkWxvB1RJq0', title: 'Higher-order functions ft. functional programming', length: '24:03' },
      { ep: 19, id: 'zdp0zrpKzIE', title: 'map, filter & reduce', length: '37:42' },
    ],
  },
  {
    title: 'Season 2',
    playlist: 'https://www.youtube.com/playlist?list=PLlasXeu85E9eWOpw9jxHOQyGMRiBZ60aX',
    videos: [
      { ep: 1, id: 'yEKtJGha3yM', title: 'Callback hell', length: '15:28' },
      { ep: 2, id: 'ap-6PPAuK1Y', title: 'Promises', length: '39:06' },
      { ep: 3, id: 'U74BJcr8NeQ', title: 'Creating a promise, chaining & error handling', length: '39:01' },
      { ep: 4, id: '6nv3qy3oNkc', title: 'async await', length: '1:09:21' },
      { ep: 5, id: 'DlTVt1rZjIo', title: 'Promise APIs + interview questions', length: '59:58' },
      { ep: 6, id: '9T4z98JcHR0', title: 'this keyword in JavaScript', length: '53:29' },
    ],
  },
  {
    title: 'Extras',
    playlist: 'https://www.youtube.com/@akshaymarch7/playlists',
    videos: [
      { id: 'pN6jk0uUrD8', title: 'Course introduction', length: '2:13' },
      { id: 'VIJxU2NYG-Y', title: 'QnA, Diwali special', length: '14:22' },
      { id: 'OJfz6ZHxqZ8', title: '50,000 subscribers party', length: '0:54' },
      { id: 'scnY0YKVs9I', title: 'Life update, silver play button', length: '9:03' },
      { id: '78Homn79Qsk', title: 'Season 2 trailer', length: '2:20' },
      { id: '--VcGI9iPvw', title: 'Top 9 JavaScript topics before learning React', length: '10:26' },
    ],
  },
]

export const episodes = seasons.flatMap((s) => s.videos.filter((v) => v.ep).map((v) => ({ ...v, season: s.title })))
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`
export const thumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
