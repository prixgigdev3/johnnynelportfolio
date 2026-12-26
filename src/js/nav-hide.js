/* The menu tucks away while you scroll down and comes back as soon as you
   scroll up, on every page (Johnny, Dec 23). At the top of the page it always shows.
   The glide is CSS (.nav--ready); it is switched on before the first hide so the
   first hide glides too, and after the home intro has finished moving the pills. */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var last = window.scrollY, ticking = false;
  var ready = function () { nav.classList.add('nav--ready'); };
  setTimeout(ready, 2600);
  var update = function () {
    ticking = false;
    var y = window.scrollY, dy = y - last;
    if (window.__navQuiet) { last = y; return; } // the story is putting the page back in place unseen
    if (y < 80) { nav.classList.remove('nav--hidden'); }
    else if (dy > 6) {
      if (!nav.classList.contains('nav--ready')) { ready(); requestAnimationFrame(function () { requestAnimationFrame(function () { nav.classList.add('nav--hidden'); }); }); }
      else nav.classList.add('nav--hidden');
    }
    else if (dy < -6) { nav.classList.remove('nav--hidden'); }
    if (Math.abs(dy) > 6 || y < 80) last = y;
  };
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('nav--hidden'); });
})();
