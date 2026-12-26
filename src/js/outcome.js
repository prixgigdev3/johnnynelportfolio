// The outcome cards, "See it working" (Johnny's pick, Dec 26): when half of a
// card's small screen is in view it plays the job once (the moves are css
// animations, so nothing runs per frame), and it's ready to play again after
// it has left the screen. No GSAP. No script or reduced motion: all finished.
(function () {
  var list = document.querySelector('[data-outcome]');
  if (!list || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-out');
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.intersectionRatio >= .5) e.target.parentNode.classList.add('is-on');
      else if (!e.isIntersecting) e.target.parentNode.classList.remove('is-on');
    });
  }, { threshold: [0, .5] });
  list.querySelectorAll('.see').forEach(function (s) { seen.observe(s); });
})();
