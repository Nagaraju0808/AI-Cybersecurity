// Runs before the page is drawn, so dark mode does not flash white.
try {
  var t = localStorage.getItem('course-theme') || 'system'
  var dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
} catch (e) {}
