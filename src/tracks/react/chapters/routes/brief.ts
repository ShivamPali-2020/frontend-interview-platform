import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 7,
  order: 1,
  title: 'The dish without an address',
  setting: 'Meera sends 40,000 people a link to one dish. All of them arrive at the front door.',
  minutes: 16,
  concepts: ['React Router', 'Routes and parameters', 'Nested layouts', 'History'],
  story: [
    'Second year. Dabba cooks in Pune, Mumbai and Bengaluru, and the website has grown from one page to eleven. Nobody had planned that. Somebody had written `const [page, setPage] = useState(\'home\')`, and then it grew.',
    'For Diwali, Meera wants to send a message to all customers: "Our new idli sambar is here", with a link. Kabir copies the address of the dish from the browser. It says `dabba.in/`. The address of the menu says the same. So does the address of everything else.',
    'The message goes out anyway. 40,000 people arrive on the home page and look for idli. Those who find it, press Back to see the rest of the menu, and are on another website.',
  ],
  observe: [
    'The frame above the app plays the browser. Open "Menu", then "Idli sambar". Watch the address.',
    'Press "Reload" while you see the dish.',
    'Open the dish again, and press "← Back" to return to the menu.',
    'Type `/menu/3` into the address and press Enter.',
  ],
  predict: {
    question: 'You look at a dish and press Reload. What will you see?',
    options: [
      'The dish. The browser remembers where you were.',
      'The home page. The page is in `useState`, and a reload starts the app from the beginning.',
      'An error, because the dish is not loaded yet.',
    ],
    answer: 1,
    why: 'State lives in the memory of the page, and a reload throws this memory away. Only the address survives. So whatever should survive must be in the address.',
  },
  discovery: [
    'Ask what the browser knows. It knows one address, and it never changed. So for the browser you have never left the home page: Reload loads it, Back leaves it, and a link leads to it. The browser is right. You just did not tell it anything.',
    'So the question "which page is open?" must not be answered by `useState`, but by the address. There is one source of truth, and it already exists. This is chapter [[derived]] again: do not store what you can derive.',
    { code: `<Routes>\n  <Route element={<Layout />}>\n    <Route index element={<Home />} />\n    <Route path="menu" element={<Menu />} />\n    <Route path="menu/:dishId" element={<DishPage />} />\n    <Route path="*" element={<NotFound />} />\n  </Route>\n</Routes>` },
    'Read it like a table of contents. The outer route has no path. It only draws the header, and `<Outlet />` in it marks where the page goes.',
    'A link changes the address, and everything else follows. No function has to be passed down any more to open a page. `Menu` does not know who is above it. It only knows an address.',
    { code: `<Link to={\`/menu/\${dish.id}\`}>{dish.name}</Link>\n\nconst { dishId } = useParams()                              // '3', always text\nconst dish = dishes.find((d) => d.id === Number(dishId))    // may not exist` },
    'An address can be typed, shortened, shared and years old. Treat it like any other input from outside: check it, and have an answer if it leads nowhere.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Address bar', 'History', 'On the screen'],
    frames: [
      { note: 'You open Dabba. One address, one entry in the history, one page.', at: [['/'], ['1. home'], ['Welcome']] },
      { note: 'You click a `Link`. It stops the browser from loading a document, adds an entry and changes the address. The router renders the page that fits.', at: [['/menu'], ['1. home', '2. menu'], ['List of dishes']] },
      { note: 'Next link. The part after `/menu/` is a parameter, and the page reads it.', at: [['/menu/3'], ['1. home', '2. menu', '3. dish 3'], ['Idli sambar']] },
      { note: 'Reload. The memory of the page is gone, but the address is still there. The app starts and shows the same dish.', at: [['+/menu/3'], ['1. home', '2. menu', '3. dish 3'], ['+Idli sambar']] },
      { note: 'Back. The browser moves one entry up and tells the router. You are in the menu, not on another website.', at: [['/menu'], ['1. home', '2. menu', '3. dish 3 (Forward)'], ['+List of dishes']] },
    ],
  },
  challenge: 'Give each page an address: `/`, `/menu` and `/menu/2` for a dish. Use links instead of buttons, with the same names as now. Reload and Back must work. For a dish or a page that does not exist, show the heading "Nothing here". `Browser.tsx` already contains the router, so you only need `Routes`, `Route`, `Link` and `useParams`.',
  fix: [
    'Both `useState` calls are gone, and so is `onOpen`. The address answers both questions: which page, and which dish.',
    '`Layout` draws the header once, and `NavLink` marks the open page by itself, for the eyes and for screen readers.',
    'Look at `NotFound`. It is used twice: for an address that no route knows, and for a dish that nobody cooks. The second one is easy to forget, because the route does fit.',
    'In a real app, `<BrowserRouter>` or `createBrowserRouter` takes the place of `Browser.tsx`.',
  ],
  twist: {
    story: 'Each city has its own menu now: `/pune/menu`, `/mumbai/menu`. There are sixty links in the app. Kabir wants to put the city into a context and build it into every link by hand. Do you have a better idea?',
    answer: [
      'Make the city a route around the others. The layout reads the parameter once, and checks whether we cook there at all.',
      { code: `<Route path=":city" element={<CityLayout />}>\n  <Route index element={<Home />} />\n  <Route path="menu" element={<Menu />} />\n  <Route path="menu/:dishId" element={<DishPage />} />\n</Route>` },
      'And write the links **relative**, without a slash at the beginning. In `CityLayout`, `<Link to="menu">` leads to `/pune/menu` in Pune and to `/mumbai/menu` in Mumbai. The links follow the route in which they stand, like files in a folder.',
      'A context for the city would be a second truth. Sooner or later, the address says Pune and the context says Mumbai. If a component deep inside needs the city, `useParams()` gives it to all of them, because the parameters of outer routes are included.',
      'The old addresses are out in the world, in messages and bookmarks. Keep `/menu`, and let it lead to the menu of the last city.',
    ],
  },
  practices: {
    do: [
      'Put everything into the address that a person would expect after Reload, or in a link that they send.',
      'Use a link whenever something leads to a page.',
      'Show a helpful page for unknown addresses, with a way out.',
    ],
    avoid: [
      '`useNavigate` in a click handler where a `Link` would do.',
      'Copying a parameter into state. Read it when you need it.',
      'Changing addresses without a redirect. Other people have saved them.',
    ],
  },
  review: [
    'Addresses are a public interface. Design them like one: short, readable, stable. `/pune/menu/3` is better than `/page?id=3&c=7`.',
    'A router in the browser changes the page silently. Set a `<title>` for each page and move the focus to the new heading, or people with a screen reader do not notice that anything happened.',
    'Not every website needs this. For pages that are mostly read, normal documents work well, and a framework gives you addresses through files or a route list.',
    'React Router describes routes in code, and Next.js in folders. Folders are easy to find. A list shows everything at once, and is easier to change.',
  ],
  questions: [
    { level: 'Core', q: 'What does a client-side router do?', a: 'It makes the address the source of truth for the page. It changes the address without loading a document, listens to Back and Forward, finds the route that fits, and renders its components. Because of that, links, reload, history and new tabs work in a single-page app.' },
    { level: 'Core', q: 'What is the difference between `<Link>`, `<a>` and `useNavigate`?', a: '`<a>` loads a new document, and the state of the app is lost. `<Link>` renders an `<a>` but handles the simple click itself, so the app stays alive, and opening in a new tab still works. `useNavigate` is for code: after a form was saved or a session has ended. For something that a person clicks, I use a link.' },
    { level: 'Core', q: 'What are nested routes, and what does `<Outlet />` do?', a: 'A route can contain others. The outer one draws what they share, such as the header, and `<Outlet />` marks where the inner page appears. When I move between inner pages, the outer component stays mounted and keeps its state.' },
    { level: 'Senior', q: 'A page opens when you click a link, but shows a 404 after Reload in production. Why, and how do you fix it?', a: 'The click is handled in the browser, but a reload asks the server for that path, and there is no such file. The server or CDN must return `index.html` for all addresses of the app. Real files and the API must be excluded, and a missing script must still be a 404. Otherwise the browser gets HTML where it expects JavaScript.' },
    { level: 'Senior', q: 'When should a navigation replace the history entry instead of adding one?', a: 'When Back should not return to it: after signing in, after a form was sent, for redirects, and while somebody types in a search field that is mirrored in the address. For steps that a person would call a step, such as opening a dish or the next page of a list, I add an entry.' },
    { level: 'Senior', q: 'You go from `/menu/1` to `/menu/2`, and the amount from the first dish is still there. What is the reason, and which solutions do you see?', a: 'Both addresses match the same route, so the same component stays at the same place in the tree, and React keeps its state. Usually I give the page `key={dishId}`, so that each dish starts fresh. If only one part should reset, the key goes there. Resetting in an effect would first show the old value.' },
  ],
  practice: ['router', 'navigation'],
  docs: ['https://reactrouter.com/start/modes', 'https://reactrouter.com/start/declarative/routing', 'https://reactrouter.com/start/declarative/navigating', 'https://reactrouter.com/start/declarative/url-values', 'reference/react-dom/components/title'],
} satisfies ChapterBrief
