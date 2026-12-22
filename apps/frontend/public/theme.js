// Runs before the page draws so a dark-mode visitor never sees a white flash.
try {
  var saved = localStorage.getItem('theme');
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
} catch (e) {
  // Storage can be blocked; the light theme is a fine fallback.
}
