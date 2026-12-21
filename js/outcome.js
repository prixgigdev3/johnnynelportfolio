// Outcome rows: once a row's middle passes 62% down the screen, the old way
// is struck through and the outcome lights up. Scrolling back up undoes it.
(function () {
  var list = document.querySelector('[data-outcome]');
  if (!list || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var rows = [].slice.call(list.querySelectorAll('.out__row'));
  document.documentElement.classList.add('js-out');
  var ticking = false;
  function update() {
    ticking = false;
    var line = (window.innerHeight || document.documentElement.clientHeight) * 0.62;
    rows.forEach(function (r) {
      var b = r.getBoundingClientRect();
      r.classList.toggle('is-done', b.top + b.height * 0.45 < line);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
