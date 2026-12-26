# Engineering Gym

Train for your next interview the way engineers work: solve what really goes wrong at work, learn what you miss, and defend your choice out loud. Free, and without an account.

![The start page, half by day and half at night](docs/board.jpg)

![A mock interview: Meera asks, draws in her own colour on the whiteboard, and the task stands on a sheet next to it](docs/call.jpg)

**What do you train for? Put it on the bar.** The plates decide which topics you see. Frontend is there: JavaScript, CSS, React and system design. TypeScript, Node.js, databases, testing, Playwright and Java are coming, and until then their pages lead to good ones elsewhere.

## What is inside

Practice comes first, in every topic.

- **Problems.** One file of JavaScript and a real situation. A shopper types one word, and the search service receives eleven requests. When your first version works, the requirements change.
- **Apps.** Small React apps with several files, as in a machine coding round. The app runs while you type.
- **Broken pages.** A footer in the middle of the screen, a menu behind a video. You repair the CSS and see the page at once, on every width, and the checks measure what the browser really draws.
- **Incidents.** Since eleven o'clock, every visitor asks the server forty times a second. You get the messages, the log and the code. Make it happen, say what it was, repair it, and write down how it never comes back.
- **Output-based magic.** What does this code print? Tap the lines in the right order, then it really runs, and each line lands next to your guess. For CSS, you choose the picture that the browser will draw.
- **A path through every topic.** For everybody who would rather learn first: stations with videos and lessons, and then a problem. It knows where you are, and you can skip what you know.
- **Chapters.** A React course, told as the story of one product. Every chapter explains the idea first, with examples that run. Then comes a problem, and then the interview questions.
- **One idea at a time.** Twelve things that every design needs: how a page gets its first picture, Web Vitals, caches, live news, storage, XSS, login, safe releases. Each has a small model. Turn its knobs until it breaks, and then until it holds.
- **Designs.** Ten big frontends, from a search box to a live match: learn the ideas, break a model of it, build the hard part, draw it, and defend it. Finished ones lie next to them, below a cover.
- **Interview questions.** Answer out loud, then turn the note over. **Rapid fire** is ten of them in five minutes.
- **Mock interviews** that feel like a video call. Somebody says hello, asks about you, and then "okay, let's build …". You talk, write and draw, they ask what your last answer left open, and halfway something changes. The report goes through the task line by line. New questions every time, and you can [watch one first](src/features/interview/example.ts).
- **A library.** Playlists as folders, the official docs, and your own links.
- **A map** of everything, with your own sticky notes.
- **Partners.** Invite a friend. You see each other's days and solved problems, send challenges, and compare your code after both of you have solved it.

It works without an account. Then your progress stays in your browser, and the profile has a button to export it. If you sign in, it is on all your devices. [What the site knows about you](src/features/account/Privacy.tsx) is a page of its own.

Every topic has the same tabs: Practice, Output-based magic, Advanced practice, Rapid fire, Path, Watch, Learn, Solved examples. A topic shows those that it has something for.

## Start

You need [pnpm](https://pnpm.io/installation). It gets the right version of Node by itself.

```sh
git clone https://github.com/ShivamPali-2020/frontend-interview-platform.git
cd frontend-interview-platform
pnpm install
pnpm dev
```

Then open http://localhost:5173 in Chrome. Other browsers should work too, but they are not tested, and not all of them can listen to you in an interview.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the app on port 5173 |
| `pnpm test` | Runs every solution, every starter, every example and the server. The exercises about CSS are measured in your Chrome |
| `pnpm build` | Checks the types and builds the site |
| `pnpm preview` | Builds the site and starts it as it will be online |

GitHub runs the same tests for every pull request. What gets merged into `main` [goes online](docs/deploy.md) by itself, for free.

## Connect an AI

Interviews, code reviews, feedback and the tutor need one. Everything else works without it. One of these is enough:

| Service | Cost |
| --- | --- |
| [OpenRouter](https://openrouter.ai/settings/keys) | Has free models, up to 50 requests a day. Recommended, because it needs a login and no key to copy |
| [Gemini](https://aistudio.google.com/apikey) | Free for some requests a day. Recommended, too, because it does not pick another model for each question |
| [Groq](https://console.groq.com/keys) | Free up to a limit. It cannot see drawings |
| [Claude](https://platform.claude.com/keys/api-keys), [OpenAI](https://platform.openai.com/api-keys), [Grok](https://console.x.ai) | Need credit |

**Your key stays in your browser.** You connect a service on the page of an interview or on the profile, without an account. The questions go from your browser straight to the service, and never through our server. You can connect more than one and switch at any time, even in the middle of an interview. "Disconnect" removes the key.

**On your own computer**, you can also put it into the file `.env.local`. The profile shows the right line for each service, such as `GEMINI_API_KEY=…`. Git ignores this file. For Claude, there is a way without a key: `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`

**On a website with a login**, there are also a few free answers a day for reviews, feedback and the tutor, and the first interview is free.

[How the AI works](docs/ai.md) says what is sent, and what an answer costs.

## Add something of your own

Every exercise is a folder. Put it in the right place and into the path of its topic, and the whole site shows it.

- [Writing exercises](docs/content.md): problems, apps, broken pages, incidents, questions, chapters, lessons about one idea, designs, and whole new topics
- [How it is built](docs/architecture.md): folders, saved data, and the locked frame that runs your code
- [The server](docs/backend.md): signing in, progress on every device, and partners
- [The design](DESIGN.md): colours, sticky notes and motion

With [Claude Code](https://claude.com/claude-code), the skills in `.claude/skills/` know these rules: ask for a new problem, chapter, design or topic.

## Good to know

- **Hidden checks are a courtesy, not a secret.** They are in this repository, and your browser downloads them to run them. If you want the surprise, don't look.
- **The code you write runs in a locked frame** that reaches neither your progress nor your keys. An endless loop stops after a few seconds.
- The videos belong to their authors and play from YouTube. The React docs come from react.dev.

Made with love by [Shivam Pali](https://www.linkedin.com/in/shivam-pali/) ❤️
