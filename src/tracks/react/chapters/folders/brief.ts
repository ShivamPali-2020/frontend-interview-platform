import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 5,
  order: 1,
  title: 'Twelve developers, one components folder',
  setting: 'A one-line change to the coupon. Six folders, four reviewers, and a bug in the kitchen screen.',
  minutes: 17,
  concepts: ['Folder structure', 'Features', 'Public APIs', 'Import rules'],
  story: [
    'Dabba has forty people now, twelve of them in frontend. The repository looks the way every tutorial starts: `components`, `hooks`, `utils`, `types`. There are 214 files in `components`.',
    'Marketing asks for something small: a coupon should never take off more than ₹100. You open `CartSummary`, then `useCart`, then `coupon.ts`, then `cartTypes.ts`. Everything about the cart is spread over the whole project.',
    'You change `coupon.ts` and ship it. The kitchen screen breaks. Somebody had imported a helper from that file, because it was there.',
  ],
  observe: [
    'Look at the file tabs in the lab. It is a small copy of the project.',
    'Your task: "a coupon takes off at most ₹100". Which files belong to the cart? How do you know?',
    'Open `components/DishList.tsx`. What does the menu know about coupons, and should it?',
  ],
  predict: {
    question: 'The project is sorted by type: components with components, hooks with hooks. What is the problem?',
    options: [
      'There are too many files. Some should be merged.',
      'Files that change together are far apart, and files that have nothing in common are neighbours.',
      'The folder names are not precise enough.',
    ],
    answer: 1,
    why: 'Nobody ever gets the task "change all hooks". Tasks are about the cart, the menu, the checkout. The structure should follow the reasons for change.',
  },
  discovery: [
    'Imagine a kitchen that is sorted by material: everything made of metal in one cupboard, everything made of wood in another. Perfectly tidy, and you walk ten kilometres to make tea. Real kitchens are sorted by activity.',
    'So sort by feature. A feature is something a product manager has a word for: cart, menu, checkout. Its components, hooks, requests, types and tests live together.',
    { code: `src/\n  app/            routes, providers, layout. Puts features together\n  features/\n    cart/\n      index.ts          the front door\n      CartSummary.tsx\n      useCart.ts\n      coupon.ts\n      coupon.test.ts\n    menu/\n    checkout/\n  shared/         no idea what a lunch is\n    ui/Button.tsx\n    price.ts` },
    'Two rules turn folders into architecture. First, each feature has a front door, its `index.ts`. Others may use only what it exports. Everything else is private and may change on any day.',
    'Second, imports go in one direction: `app` may use `features`, and `features` may use `shared`. Never the other way round, and features do not reach into each other. If two features must work together, `app` connects them.',
    'How do you know that it is right? Try the delete test. If the company drops coupons tomorrow, how many folders do you have to visit? The best answer is one.',
  ],
  visual: {
    kind: 'folders',
    task: 'a coupon takes off at most ₹100',
    changed: ['CartSummary.tsx', 'useCart.ts', 'coupon.ts', 'cartTypes.ts', 'coupon.test.ts'],
    layouts: [
      {
        label: 'By type',
        note: 'The cart is everywhere. And nothing stops the kitchen from importing `coupon.ts`.',
        paths: ['components/CartSummary.tsx', 'components/DishList.tsx', 'components/KitchenBoard.tsx', 'components/Button.tsx', 'hooks/useCart.ts', 'hooks/useMenu.ts', 'hooks/useOrders.ts', 'utils/coupon.ts', 'utils/price.ts', 'types/cartTypes.ts', 'types/menuTypes.ts', 'tests/coupon.test.ts'],
      },
      {
        label: 'By feature',
        note: 'One folder, one team, one review. The rest of the project does not notice.',
        paths: ['features/cart/CartSummary.tsx', 'features/cart/useCart.ts', 'features/cart/coupon.ts', 'features/cart/cartTypes.ts', 'features/cart/coupon.test.ts', 'features/menu/DishList.tsx', 'features/menu/useMenu.ts', 'features/menu/menuTypes.ts', 'features/kitchen/KitchenBoard.tsx', 'features/kitchen/useOrders.ts', 'shared/Button.tsx', 'shared/price.ts'],
      },
    ],
  },
  challenge: 'Move everything about the cart to `features/cart` and everything about the menu to `features/menu`. Give each an `index.ts`, and let `App.tsx` import only from there. Use "Rename" to move a file, and then correct the imports. The app must work as before.',
  fix: [
    'Read the first lines of `App.tsx` now. They tell you what the product consists of: a cart, a menu, a shared price format.',
    { code: `// features/cart/index.ts, the front door\nexport { CartSummary } from './CartSummary'\nexport { useCart } from './useCart'\n\n// coupon.ts is not mentioned. It is private.` },
    'The menu no longer knows about coupons. `App` calculates nothing either. It only connects the two features.',
  ],
  twist: {
    story: 'Two weeks later the checkout needs the total from the cart. A colleague imports `features/cart/coupon` directly, "only this once". How do you stop this without becoming the import police?',
    answer: [
      'Let the machine say no. The ESLint rule `no-restricted-imports`, or the plugin `eslint-plugin-boundaries`, can forbid deep imports and wrong directions. A rule that is not checked will be forgotten by the third new colleague.',
      'And ask why it was necessary. Maybe the cart should offer `useCartTotal()` at its front door. A deep import is often a missing feature in the public part.',
    ],
  },
  practices: {
    do: [
      'Start flat. Ten files need no structure. Create folders when you notice what changes together.',
      'Keep a component private until a second feature really needs it. Then move it to `shared`.',
      'Put tests, styles and types next to the code they belong to.',
    ],
    avoid: [
      'A `utils` folder in which everything ends up. A helper for the cart belongs to the cart.',
      'Files named `index.ts` that export a whole library of components. They slow down the build and create circular imports. One per feature is enough.',
      'Moving 200 files in one pull request. Move a feature when you are working on it.',
    ],
  },
  review: [
    'Structure is for people. The browser does not care. The question is how fast a new colleague finds the right file, and how many others they can break.',
    'Some duplication between features is the price of independence. Two similar cards in two features are cheaper than one shared card with fourteen options, as you will see in chapter [[composition]].',
    'Feature-Sliced Design adds more layers and strict rules. Useful with many teams, heavy with three people.',
    'If features grow into products with their own releases, the next steps are packages in a monorepo, and only much later micro frontends.',
  ],
  questions: [
    { level: 'Core', q: 'How do you structure a medium-sized React project?', a: 'By feature. `app` holds routes and providers, `features` holds one folder per business topic with its components, hooks, requests and tests, and `shared` holds code without business knowledge. Imports go only from app to features to shared.' },
    { level: 'Core', q: 'What is wrong with folders such as `components`, `hooks` and `utils`?', a: 'Nothing in a small project. In a large one, files that change together are far apart, ownership is unclear, and everything can import everything. One small change touches many folders.' },
    { level: 'Senior', q: 'Two features need the same component. Where do you put it?', a: 'First I check whether it is really the same idea, or only looks alike today. If it has no business knowledge, it goes to `shared`. If it belongs to one feature, that feature exports it, or `app` passes it in as a prop. If they may develop differently, I accept two copies.' },
    { level: 'Senior', q: 'How do you enforce architecture rules in a large team?', a: 'With lint rules for import direction and deep imports, checked in CI, code owners per feature folder, and a template for new features. I write down the reasons briefly. For an old code base I freeze existing violations and allow no new ones.' },
    { level: 'Senior', q: 'You join a project with 300 files in `components`. How do you improve it without stopping the work?', a: 'I look in the Git history for files that change together, because these are the real features. I agree on a target structure, begin with one feature that is being worked on, give it a front door, and add a lint rule. Others follow as we touch them. No big move in one step.' },
  ],
  practice: ['react-explorer', 'react-cart', 'react-form-builder'],
  docs: ['learn/thinking-in-react'],
} satisfies ChapterBrief
