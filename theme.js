/*
  theme.js: dark / light toggle for the style guide. Optional.
  Load it in <head> WITHOUT defer so the saved theme applies before first paint:
    <script src="https://cdn.jsdelivr.net/gh/sbanthia92/Style-guide@main/theme.js"></script>
  Any element with [data-theme-toggle] switches the theme on click.
  Dark is the default. The choice is saved in localStorage ("theme").
*/
(function () {
  var root = document.documentElement;
  function set(t) {
    if (t === 'light') root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim() || meta.content);
  }
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved === 'light') set('light');

  function bind() {
    set(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        set(next);
        try { localStorage.setItem('theme', next); } catch (e) {}
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
