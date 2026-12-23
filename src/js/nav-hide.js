/* The menu tucks away while you scroll down and comes back as soon as you
   scroll up, on every page (Johnny, Dec 23). At the top of the page it always shows. */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var last = window.scrollY, ticking = false;
  var update = function () {
    ticking = false;
    var y = window.scrollY, dy = y - last;
    if (y < 80) { nav.classList.remove('nav--hidden'); }
    else if (dy > 6) { nav.classList.add('nav--ready', 'nav--hidden'); }
    else if (dy < -6) { nav.classList.remove('nav--hidden'); }
    if (Math.abs(dy) > 6 || y < 80) last = y;
  };
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('nav--hidden'); });
})();
