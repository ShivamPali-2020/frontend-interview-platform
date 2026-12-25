import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 10,
  title: 'The button that lost its name',
  setting: 'The Save button works in the test. On the page it says "Cannot read properties of undefined", and the code is identical.',
  difficulty: 'Intermediate',
  minutes: 40,
  concepts: ['build your own bind and new', 'this', 'prototypes'],
  exports: ['call', 'bind', 'construct', 'instanceOf'],
  story: [
    'Your company ships a widget that runs inside other websites. One old customer site replaces parts of `Function.prototype`, so `bind` there does something else entirely.',
    'Your widget passes `editor.save` as a click handler. The method arrives without its owner, and `this` is gone. The usual fix is `bind`, and you cannot trust it.',
  ],
  problem: 'A method does not remember which object it came from. The widget needs its own reliable way to say who `this` is.',
  api: `call(fn, context, ...args)    // runs fn with this set to context
bind(fn, context, ...preset)  // returns a function that always uses context`,
  example: `const editor = { name: 'Draft', save(how) { return \`\${this.name} saved \${how}\` } }
call(editor.save, { name: 'Copy' }, 'now')  // 'Copy saved now'

const save = bind(editor.save, editor)
save('quietly')  // 'Draft saved quietly'`,
  requirements: [
    '`call` runs `fn` with `this` set to `context`, passes the arguments and returns the result.',
    'If `context` is `null` or `undefined`, run `fn` as a plain function.',
    '`context` looks exactly the same afterwards, even if `fn` throws. No existing property is ever overwritten.',
    '`bind` returns a function that passes the preset arguments first, then its own.',
    'A bound function keeps its context, even when called as a method of another object.',
  ],
  constraints: ['Do not use the built-in `call`, `apply`, `bind` or `Reflect`.', 'Contexts are ordinary objects that accept new properties, or `null` or `undefined`.'],
  edgeCases: ['What decides the value of `this` when a function is called?', 'Which kind of key can never collide with an existing one?'],
  twist: {
    story: 'The widget also creates models with old-style constructor functions, and that site has replaced those tools too. Worse, someone calls `new` on a bound constructor and gets an object with no methods at all.',
    requirements: [
      'Add `construct(Constructor, ...args)`, which does what `new` does for constructor functions. The new object inherits from `Constructor.prototype`, or from `Object.prototype` if that is not an object.',
      'If the constructor returns an object or a function, that is the result. Any other returned value is ignored.',
      'Add `instanceOf(value, Constructor)`, which checks the prototype chain. Primitives are never instances.',
      'Calling a bound function with `new` ignores the bound context, keeps the preset arguments and creates an instance of the original constructor.',
    ],
  },
  discovery: [
    '`this` is decided by the call, not by where a function was written. `object.method()` supplies the object; a bare `method()` supplies nothing.',
    'You used that rule to build `call`: attach the function for a moment, call it as a method, and remove it. A symbol guarantees that nothing is overwritten.',
    '`new` is four ordinary steps: create an object, link its prototype, run the constructor with it as `this`, and choose what to return.',
  ],
  tradeoffs: [
    'Arrow functions take `this` from their surroundings and cannot be rebound. That makes them good handlers and poor methods.',
    'Binding in a constructor costs one function per instance. A method on the prototype is shared by all.',
    'Attaching a property briefly changes the shape of the object. The built-in version does not, which is one reason it is faster.',
  ],
  production: [
    'In normal code, use the built-in versions. Scripts on foreign pages often save them at startup, before anything can replace them.',
    'Class bodies run in strict mode, so a lost `this` is `undefined` and fails loudly. In sloppy mode it silently becomes `window`.',
    'React function components avoid the whole topic, but SDKs, Web Components and older code do not.',
  ],
  interview: [
    'Name the ways `this` can be set, in order of priority.',
    'What does `new` do, step by step?',
    'What is the difference between `__proto__` and `prototype`?',
    'Why can an arrow function not be used with `new`?',
  ],
} satisfies ProblemBrief
