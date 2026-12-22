// The browser keeps a copy of the site for offline use. When a new version is published,
// this moves the learner to it, without a reload in the middle of a lesson or quiz.
const JUST_OPENED = 15_000

export function followUpdates() {
  const sw = navigator.serviceWorker
  if (!sw) return
  let known = !!sw.controller // false on the very first visit: nothing old to replace
  sw.addEventListener('controllerchange', () => {
    if (!known) { known = true; return }
    if (performance.now() < JUST_OPENED || document.querySelector('.signin')) location.reload()
  })
  // A page left open since the old version may ask for a file that no longer exists.
  window.addEventListener('vite:preloadError', () => {
    const last = Number(sessionStorage.getItem('reloaded-at') ?? 0)
    if (!navigator.onLine || Date.now() - last < 60_000) return
    sessionStorage.setItem('reloaded-at', String(Date.now()))
    location.reload()
  })
}
