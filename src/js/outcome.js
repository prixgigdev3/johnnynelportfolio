// Outcome rows: once a row's middle passes 62% down the screen, the old way
// is struck through and the outcome lights up. Scrolling back up undoes it.
(function () {
  var list = document.querySelector('[data-outcome]');
  if (!list || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var rows = [].slice.call(list.querySelectorAll('.out__row'));
  document.documentElement.classList.add('js-out');
  var ticking = false, near = true;
  function update() {
    ticking = false;
    if (!near) return;
    var line = (window.innerHeight || document.documentElement.clientHeight) * 0.62;
    var done = rows.map(function (r) { var b = r.getBoundingClientRect(); return b.top + b.height * 0.45 < line; });
    rows.forEach(function (r, i) { r.classList.toggle('is-done', done[i]); });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; onScroll(); }, { rootMargin: '100% 0px' }).observe(list);
  update();
})();
