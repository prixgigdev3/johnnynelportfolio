// Work with me path: as the section scrolls through the screen, the rail
// fills from the top, a spark rides its tip, and each step lights up once
// the fill reaches its node. Sets --p (0 to 1) on .path.
(function () {
  var path = document.querySelector('[data-path]');
  if (!path || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var steps = [].slice.call(path.querySelectorAll('.path__step'));
  var rail = path.querySelector('.path__rail');
  document.documentElement.classList.add('js-path');
  var ticking = false;
  function update() {
    ticking = false;
    var r = rail.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    // The tip sits 60% down the screen, so the line fills as you read.
    var p = (vh * 0.6 - r.top) / Math.max(r.height, 1);
    p = Math.max(0, Math.min(1, p));
    path.style.setProperty('--p', p.toFixed(4));
    var tip = r.top + p * r.height;
    steps.forEach(function (s) {
      var n = s.querySelector('.path__node').getBoundingClientRect();
      s.classList.toggle('is-lit', tip >= n.top + n.height / 2 - 2);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
