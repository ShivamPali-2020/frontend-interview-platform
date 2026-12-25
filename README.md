# Engineering Gym

Practise for frontend interviews the way engineers work: understand the idea, solve a real problem, run the checks, and defend your choice out loud.

![The start page, half by day and half at night](docs/board.jpg)

## What is inside

- **Problems.** One file of JavaScript and a real situation. A shopper types one word, and the search service receives eleven requests. When your first version works, the requirements change.
- **Apps.** Small React apps with several files, as in a machine coding round. The app runs while you type.
- **Chapters.** A React course, told as the story of one product. Every chapter explains the idea first, with examples that run. Then comes a problem, and then the interview questions.
- **Mock interviews.** An interviewer who talks with you, shares an editor and a whiteboard, asks what your last answer left open, and writes a report.
- **A map** of everything, with your own sticky notes, and two video series and the official React docs next to it.

It works without an account. Your progress stays in your browser, and the profile has a button to export it.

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
| `pnpm test` | Runs every solution, every starter and every example |
| `pnpm build` | Checks the types and builds the site into `dist/` |

## Connect an AI

Interviews, code reviews, feedback and the tutor need one. Everything else works without it. One of these is enough:

| Service | Cost | How |
| --- | --- | --- |
| Gemini | Free for some requests a day | [Create a key](https://aistudio.google.com/apikey), and put `GEMINI_API_KEY=…` into `.env.local` |
| Claude | Needs credit | `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart` |
| OpenAI | Needs credit | [Create a key](https://platform.openai.com/api-keys), and put `OPENAI_API_KEY=…` into `.env.local` |

Git ignores `.env.local`, and the browser never sees a key. [How the AI works](docs/ai.md) says what is sent, and what an answer costs.

## Add something of your own

Every exercise is a folder. Put it in the right place, and the menu, the start page, the map and the profile show it.

- [Writing exercises](docs/content.md): problems, apps, chapters, and whole new topics
- [How it is built](docs/architecture.md): folders, saved data, and the locked frame that runs your code
- [The design](DESIGN.md): colours, sticky notes and motion

With [Claude Code](https://claude.com/claude-code), the skills in `.claude/skills/` know these rules: ask for a new problem, a new chapter or a new topic.

## Good to know

- **Hidden checks are a courtesy, not a secret.** They are in this repository, and your browser downloads them to run them. If you want the surprise, don't look.
- **The code you write runs in a locked frame** that reaches neither your progress nor your keys. An endless loop stops after a few seconds.
- The videos belong to their authors and play from YouTube. The React docs come from react.dev.

Made with hard work & love by [Shivam Pali](https://www.linkedin.com/in/shivam-pali/) ❤️
