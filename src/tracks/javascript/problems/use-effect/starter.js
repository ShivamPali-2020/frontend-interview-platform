function createReact() {
  function useEffect(effect, dependencies) {
    // TODO: decide whether the effect should run after this render
  }

  function render(Component, props) {
    // TODO: call the component, run its effects and return { output, update, unmount }
  }

  return { useEffect, render }
}
