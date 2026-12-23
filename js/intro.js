/* Intro (GSAP): plays as soon as the home page opens, before any scroll.
   An ink curtain lifts, the blue portrait settles in from a soft zoom, the
   name rises letter by letter, the headline comes up line by line, and the
   channel numbers count up. After that, section headings rise in as each
   section scrolls into view (ScrollTrigger). The hero's own scroll act
   (glasses lifting) is still ScrollCraft's: GSAP only touches elements
   ScrollCraft doesn't move. */
(function () {
  var root = document.documentElement;
  var done = function () { root.classList.remove('js-intro'); root.classList.add('intro-done'); };
  var cover = document.querySelector('.home .cover');
  if (!window.gsap || !cover) { done(); return; }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { done(); return; }

  var g = window.gsap;
  if (window.ScrollTrigger) g.registerPlugin(window.ScrollTrigger);
  if (window.SplitText) g.registerPlugin(window.SplitText);

  var q = function (s) { return cover.querySelector(s); };
  var art = q('.cover__art'), names = cover.querySelectorAll('.cover__name'),
      kicker = q('.cover__kicker'), h1 = q('h1'), sub = q('.cover__sub'),
      stats = cover.querySelectorAll('.stat'), nav = document.querySelectorAll('.nav > *');

  /* Curtain */
  var curtain = document.createElement('div');
  curtain.className = 'intro-curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<span class="intro-curtain__line"></span>';
  document.body.appendChild(curtain);

  var nameChars = [], lines = [], splits = [];
  if (window.SplitText) {
    names.forEach(function (n) { var sp = new SplitText(n, { type: 'chars', mask: 'chars' }); splits.push(sp); nameChars.push(sp.chars); });
    var hs = new SplitText(h1, { type: 'lines', mask: 'lines', linesClass: 'intro-line' }); splits.push(hs); lines = hs.lines;
  }

  /* Numbers count up from 0 to what the tile says (29, 25B+, 185+). */
  var counters = [];
  stats.forEach(function (s) {
    var b = s.querySelector('b'); if (!b) return;
    var m = b.textContent.trim().match(/^([\d.,]+)(\D*)$/); if (!m) return;
    var target = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length;
    counters.push({ el: b, target: target, dec: dec, suf: m[2], text: b.textContent, v: 0 });
  });

  g.set(art, { scale: 1.16, filter: 'blur(14px) brightness(.6)', transformOrigin: '50% 42%' });
  nameChars.forEach(function (c) { g.set(c, { yPercent: 110 }); });
  if (lines.length) g.set(lines, { yPercent: 105 }); else g.set(h1, { y: 30, autoAlpha: 0 });
  g.set([kicker, sub].filter(Boolean), { y: 18, autoAlpha: 0 });
  g.set(stats, { y: 26, autoAlpha: 0 });
  g.set(nav, { y: -24, autoAlpha: 0 });
  counters.forEach(function (c) { c.el.textContent = (0).toFixed(c.dec) + c.suf; });
  root.classList.remove('js-intro');

  var tl = g.timeline({ defaults: { ease: 'expo.out' }, onComplete: function () {
    curtain.remove(); g.set([art, kicker, sub, stats, nav].filter(function (x) { return x && (!x.length || x.length > 0); }), { clearProps: 'all' });
    counters.forEach(function (c) { c.el.textContent = c.text; });
    splits.forEach(function (sp) { sp.revert(); });
    done();
  } });
  tl.fromTo('.intro-curtain__line', { scaleX: 0 }, { scaleX: 1, duration: .55, ease: 'power3.inOut' })
    .to(curtain, { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'expo.inOut' }, '+=.05')
    .to(art, { scale: 1, filter: 'blur(0px) brightness(1)', duration: 2.1 }, '<.15');
  nameChars.forEach(function (c, i) {
    tl.to(c, { yPercent: 0, duration: 1.3, stagger: .045 }, i ? '<' : '-=1.55');
  });
  tl.to(nav, { y: 0, autoAlpha: 1, duration: .9, stagger: .08 }, '-=1.1')
    .to(kicker, { y: 0, autoAlpha: 1, duration: .9 }, '-=.85');
  if (lines.length) tl.to(lines, { yPercent: 0, duration: 1.1, stagger: .09 }, '-=.75');
  else tl.to(h1, { y: 0, autoAlpha: 1, duration: 1 }, '-=.75');
  if (sub) tl.to(sub, { y: 0, autoAlpha: 1, duration: .9 }, '-=.8');
  tl.to(stats, { y: 0, autoAlpha: 1, duration: .9, stagger: .1 }, '-=.75')
    .to(counters, { v: 1, duration: 1.4, ease: 'power3.out', stagger: .1,
      onUpdate: function () { counters.forEach(function (c) { c.el.textContent = (c.target * c.v).toFixed(c.dec) + c.suf; }); } }, '<');

  /* Scroll (GSAP ScrollTrigger, scrubbed so it moves with your thumb or
     wheel and runs on phone and desktop alike): every section heading rises
     line by line out of a mask as it comes up the screen, and the main
     blocks of the plain sections (ledes, cards, rows) lift and sharpen in. */
  if (window.ScrollTrigger && window.SplitText) {
    ScrollTrigger.config({ ignoreMobileResize: true });
    document.querySelectorAll('.home main section:not(.cover):not(.bk) h2').forEach(function (h) {
      SplitText.create(h, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function (self) {
        return g.from(self.lines, { yPercent: 115, rotation: 2.5, transformOrigin: '0% 100%', ease: 'none', stagger: .12,
          scrollTrigger: { trigger: h, start: 'top 96%', end: 'top 62%', scrub: .3 } });
      } });
    });
    var blocks = '.home main .section .lede, .proof__row, .out__row, .post-row, .blog-strip .lede, .vids .lede';
    g.utils.toArray(blocks).forEach(function (el) {
      g.from(el, { y: 70, autoAlpha: 0, scale: .96, ease: 'none', force3D: true,
        scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 72%', scrub: .3 } });
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
})();
