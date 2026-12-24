function createBrowserRouter(window, render) {
  // TODO: draw the current address and listen for back and forward

  return {
    navigate(url, { replace = false } = {}) {
      // TODO: change the address and draw the page
    },
    handleClick(event) {
      // TODO: take over normal clicks on our own links
    },
    stop() {
      // TODO
    },
  }
}
