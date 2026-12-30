// Runs before the page is drawn, so that it never flashes in the wrong colors.
(() => {
  let saved = null
  try { saved = JSON.parse(localStorage.getItem('chesslab.theme')) } catch { /* Storage is turned off. */ }
  document.documentElement.dataset.theme = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
})()
