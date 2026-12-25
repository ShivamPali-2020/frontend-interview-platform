import type { AppBrief } from '@/kinds/apps'

export default {
  order: 6,
  title: 'The cart that could not count',
  setting: 'The badge says 3, the cart shows 2, and the total is €59.97000000000001.',
  difficulty: 'Advanced',
  minutes: 75,
  concepts: ['context', 'reducers', 'optimistic updates'],
  locked: ['data.ts', 'api.ts'],
  story: [
    'It is two weeks before the holidays, and people abandon your cart at the last step. They do not trust the numbers.',
    'The product list, the badge and the cart each keep their own count. Somewhere between them, a mug goes missing.',
  ],
  problem: 'Three distant parts of the page need one truth, and it involves money.',
  screen: [
    'For each product, a button `Add {name}`.',
    'The number of pieces as the text `Cart (3)` in the page header.',
    'A `region` named `Cart`. Each product in it has buttons `Increase {name}`, `Decrease {name}` and `Remove {name}`, and its quantity in an element with `aria-label="Quantity of {name}"`.',
    'Amounts such as `€12.50` in elements with `data-testid` set to `subtotal`, `discount` and `total`. `discount` only exists with a coupon.',
    'A field `Coupon` and a button `Apply`. An unknown code shows `Unknown coupon` with `role="alert"`.',
    'The text `Your cart is empty`.',
  ],
  requirements: [
    'Adding a product puts it into the cart, or raises its quantity by one.',
    'Nobody can have more than `stock` of a product. At that point, `Add` and `Increase` are disabled.',
    '`Decrease` is disabled at one. `Remove` takes the product out.',
    'Prices in `data.ts` are whole cents. All amounts are exact and always show two decimals.',
    'The coupon `SAVE10` takes 10 percent off the subtotal, rounded to the nearest cent. Upper and lower case and spaces around it do not matter.',
    'The discount follows later changes to the cart.',
    'With no products, show the empty text instead of the amounts.',
  ],
  constraints: ['Only React. Share the state with context.', 'Leave `api.ts` alone for now. The twist needs it.'],
  edgeCases: ['Which of these numbers belong in the state?', 'What is 0.1 + 0.2, and why does your cart care?'],
  twist: {
    story: 'The cart must now be saved on the server, so that it follows people from phone to laptop. The server takes a moment and sometimes refuses. Waiting for it on every tap would undo everything you gained.',
    requirements: [
      'Every change calls `updateQuantity(id, quantity)` from `api.ts` with the new quantity. Removing sends `0`.',
      'The screen changes immediately, without waiting.',
      'If the latest change to a product fails, that product returns to the last quantity the server accepted, and the alert appears.',
      'If an older change fails after a newer one was made, nothing happens. The newer one decides.',
      'Other products are never affected. The alert disappears with the next change.',
      'The checks look for `Could not update {name}` with `role="alert"`.',
    ],
  },
  discovery: [
    'The state is small: a quantity for each product and the coupon. Counts, amounts and disabled buttons are calculated, so they cannot disagree.',
    'A reducer describes what happened, and knows nothing about servers. It stays pure, which makes it easy to test and safe in Strict Mode.',
    'The latest wish and the last accepted value are different facts. You need both to return to the truth.',
  ],
  tradeoffs: [
    'Every component that reads a context renders again when it changes. That is fine here. Larger apps split contexts or use a store with selectors.',
    'Two contexts, one for the state and one for the actions, spare components that only send actions.',
    'Sending the final quantity can be repeated safely. Sending "plus one" cannot.',
  ],
  production: [
    'The server calculates the price that is charged. The number in the browser is only a preview.',
    'Stock can run out while the cart is open. Show what changed instead of failing at the checkout.',
    'Use `Intl.NumberFormat` for currencies. Not all of them have two decimals.',
  ],
  interview: [
    'Context, Zustand or Redux: what would make you switch?',
    'How do you keep a context from rendering half the page?',
    'What happens with two open tabs?',
    'Where would you put the cart of someone who has not logged in?',
  ],
} satisfies AppBrief
