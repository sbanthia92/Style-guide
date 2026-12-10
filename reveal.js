// reveal.js: fades .reveal elements up as they scroll into view. Optional.
(() => {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) return;
  els.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  els.forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
  document.documentElement.classList.add('reveal-ready');
})();
