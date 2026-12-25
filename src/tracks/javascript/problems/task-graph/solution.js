async function runGraph(tasks, { settle = false } = {}) {
  const needsOf = (name) => tasks[name].needs ?? []
  validate(tasks, needsOf)

  const names = Object.keys(tasks)
  const outcomes = new Map() // name -> promise of its outcome, so each task runs once
  let halted = false

  return new Promise((resolve, reject) => {
    function start(name) {
      if (!outcomes.has(name)) outcomes.set(name, execute(name))
      return outcomes.get(name)
    }

    async function execute(name) {
      const needs = needsOf(name)
      const ready = await Promise.all(needs.map(start))
      if (halted || ready.some((outcome) => outcome.status !== 'fulfilled')) return { status: 'skipped' }

      const inputs = Object.fromEntries(needs.map((need, i) => [need, ready[i].value]))
      try {
        return { status: 'fulfilled', value: await tasks[name].run(inputs) }
      } catch (reason) {
        if (!settle) {
          halted = true
          reject(reason)
        }
        return { status: 'rejected', reason }
      }
    }

    Promise.all(names.map(start)).then((all) => {
      resolve(Object.fromEntries(names.map((name, i) => [name, settle ? all[i] : all[i].value])))
    })
  })
}

function validate(tasks, needsOf) {
  const checked = new Set()

  function visit(name, path) {
    if (!Object.hasOwn(tasks, name)) throw new Error(`Unknown task "${name}", needed by "${path.at(-1)}"`)
    if (path.includes(name)) throw new Error(`Circular needs: ${[...path.slice(path.indexOf(name)), name].join(' -> ')}`)
    if (checked.has(name)) return
    for (const need of needsOf(name)) visit(need, [...path, name])
    checked.add(name)
  }
  for (const name of Object.keys(tasks)) visit(name, [])
}
