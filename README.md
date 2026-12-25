# Engineering Gym

Train for your next interview the way engineers work: understand the idea, solve what really goes wrong at work, and defend your choice out loud. Free, and without an account.

![The start page, half by day and half at night](docs/board.jpg)

**What do you train for? Put it on the bar.** The plates decide which topics you see. Frontend is there. Backend and testing are being built, and their plates say what is coming.

## What is inside

- **A path through every topic.** Stations in the order in which one learns it: first a video or a lesson, then a problem. It knows where you are, and you can skip what you know.

- **Problems.** One file of JavaScript and a real situation. A shopper types one word, and the search service receives eleven requests. When your first version works, the requirements change.
- **Apps.** Small React apps with several files, as in a machine coding round. The app runs while you type.
- **Chapters.** A React course, told as the story of one product. Every chapter explains the idea first, with examples that run. Then comes a problem, and then the interview questions.
- **Designs.** Ten big frontends, from a search box to a live match: learn the ideas, break a model of it, build the hard part, draw it, and defend it. Finished ones lie next to them, below a cover.
- **Questions.** Answer first, then turn the note over. The hardest ones come with code, and you can run it to see who was right. **Rapid fire** is ten of them in five minutes.
- **Mock interviews.** An interviewer who talks with you, shares an editor and a whiteboard, asks what your last answer left open, and writes a report.
- **A library.** Playlists as folders, the official docs, and your own links.
- **A map** of everything, with your own sticky notes.
- **Partners.** Invite a friend. You see each other's days and solved problems, send challenges, and compare your code after both of you have solved it.

It works without an account. Then your progress stays in your browser, and the profile has a button to export it. If you sign in, it is on all your devices. [What the site knows about you](src/features/account/Privacy.tsx) is a page of its own.

Every topic has the same tabs: Path, Watch, Learn, Solved examples, Practice, Advanced practice, Rapid fire. A topic shows those that it has something for. JavaScript, React and system design have exercises. TypeScript and CSS only have links to good pages so far.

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
| `pnpm test` | Runs every solution, every starter, every example and the server |
| `pnpm build` | Checks the types and builds the site |
| `pnpm preview` | Builds the site and starts it as it will be online |
| `pnpm ship` | Tests, builds and [puts it online](docs/deploy.md), for free |

## Connect an AI

Interviews, code reviews, feedback and the tutor need one. Everything else works without it. One of these is enough:

| Service | Cost |
| --- | --- |
| [Gemini](https://aistudio.google.com/apikey) | Free for some requests a day |
| [OpenRouter](https://openrouter.ai/settings/keys) | Has free models, up to 50 requests a day |
| [Groq](https://console.groq.com/keys) | Free up to a limit. It cannot see drawings |
| [Claude](https://platform.claude.com/keys/api-keys), [OpenAI](https://platform.openai.com/api-keys), [Grok](https://console.x.ai) | Need credit |

**On your own computer**, put the key into the file `.env.local`. The profile shows the right line for each service, such as `GEMINI_API_KEY=…`. Git ignores this file. For Claude, there is a way without a key: `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`

**On a website with a login**, everybody connects their own on the profile. Keys are encrypted, and no page ever shows one again. For reviews, feedback and the tutor there are also a few free answers a day.

[How the AI works](docs/ai.md) says what is sent, and what an answer costs.

## Add something of your own

Every exercise is a folder. Put it in the right place and into the path of its topic, and the whole site shows it.

- [Writing exercises](docs/content.md): problems, apps, chapters, designs, and whole new topics
- [How it is built](docs/architecture.md): folders, saved data, and the locked frame that runs your code
- [The server](docs/backend.md): signing in, progress on every device, and partners
- [The design](DESIGN.md): colours, sticky notes and motion

With [Claude Code](https://claude.com/claude-code), the skills in `.claude/skills/` know these rules: ask for a new problem, chapter, design or topic.

## Good to know

- **Hidden checks are a courtesy, not a secret.** They are in this repository, and your browser downloads them to run them. If you want the surprise, don't look.
- **The code you write runs in a locked frame** that reaches neither your progress nor your keys. An endless loop stops after a few seconds.
- The videos belong to their authors and play from YouTube. The React docs come from react.dev.

Made with hard work & love by [Shivam Pali](https://www.linkedin.com/in/shivam-pali/) ❤️
