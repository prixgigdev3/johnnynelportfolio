/* Scroll feel. On a mouse or trackpad the page glides: Lenis smooths the
   wheel and runs on GSAP's own ticker, and every ScrollTrigger updates from
   it, so the GSAP scroll animations, the pinned scenes and the page all move
   on one clock. Phones keep the phone's own scroll, which is already smooth
   and which people expect. Same-page links glide either way. */
(function () {
  var g = window.gsap, ST = window.ScrollTrigger;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lenis = null;
  if (g && ST && window.Lenis && fine && !reduce) {
    g.registerPlugin(ST);
    lenis = new window.Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: false,
      // The photos in How I got here hold the wheel while they are on screen (js/story.js).
      virtualScroll: function (e) {
        if (e.event.type !== 'wheel' || e.event.ctrlKey || !window.__storyWheel || !window.__storyWheel(e.deltaY)) return true;
        if (e.event.cancelable) e.event.preventDefault();
        return false;
      } });
    lenis.on('scroll', ST.update);
    g.ticker.add(function (t) { lenis.raf(t * 1000); });
    g.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, { offset: -(parseFloat(getComputedStyle(t).scrollMarginTop) || 0), duration: 1.2 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', a.getAttribute('href'));
  });
})();
