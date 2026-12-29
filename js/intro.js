/* GSAP on johnnynel.com, and only here.
   Rule (Johnny, Dec 23): GSAP drives the page scroll (js/smooth.js) and the
   plain elements. It never touches an element that has its own built
   animation: the hero (glasses, name, portrait, copy, stats), the photo
   stack, the turn, the agent board, the flywheel, the help section, the
   testimonial rows, the outcome rows, Work with me, the blog strip and the
   footer all animate on their own engines.
   1. On open: an ink curtain lifts off the page and the menu drops in.
   2. On scroll: the headings and ledes of the plain sections (no built
      animation of their own) rise in, scrubbed to the scroll. */
(function () {
  var root = document.documentElement;
  var done = function () { root.classList.remove('js-intro'); root.classList.add('intro-done'); };
  var g = window.gsap;
  if (!g || matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
  if (window.ScrollTrigger) g.registerPlugin(window.ScrollTrigger);
  if (window.SplitText) g.registerPlugin(window.SplitText);

  /* 1. Curtain and menu (home only). */
  if (document.querySelector('.home .cover')) {
    var nav = document.querySelectorAll('.nav > *');
    var curtain = document.createElement('div');
    curtain.className = 'intro-curtain'; curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = '<span class="intro-curtain__line"></span>';
    document.body.appendChild(curtain);
    g.set(nav, { y: -24, autoAlpha: 0 });
    done();
    g.timeline({ defaults: { ease: 'expo.out' }, onComplete: function () { curtain.remove(); g.set(nav, { clearProps: 'all' }); } })
      .fromTo('.intro-curtain__line', { scaleX: 0 }, { scaleX: 1, duration: .55, ease: 'power3.inOut' })
      .to(curtain, { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'expo.inOut' }, '+=.05')
      .to(nav, { y: 0, autoAlpha: 1, duration: .9, stagger: .08 }, '-=.6');
  } else { done(); }

  /* 2. Plain sections only: not a scroll act, not a built animation. */
  if (window.ScrollTrigger && window.SplitText) {
    ScrollTrigger.config({ ignoreMobileResize: true });
    var plain = function (el) { return !el.closest('[data-sc-act], .story, .bk, .close, .proof__row, .out__list, [data-outcome], [data-sc-in]'); };
    g.utils.toArray('.home main section h2').filter(plain).forEach(function (h) {
      SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', ignore: '.inpic', autoSplit: true, onSplit: function (self) {
        return g.from(self.lines, { yPercent: 115, rotation: 2.5, transformOrigin: '0% 100%', ease: 'none', stagger: .12,
          scrollTrigger: { trigger: h, start: 'top 96%', end: 'top 62%', scrub: .3 } });
      } });
    });
    g.utils.toArray('.home main .section .lede').filter(plain).forEach(function (el) {
      g.from(el, { y: 50, autoAlpha: 0, ease: 'none', force3D: true,
        scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 75%', scrub: .3 } });
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
})();
