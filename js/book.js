/* Work with me as a book (GSAP + ScrollTrigger). The stage pins for a few
   screens and one scrubbed timeline plays as you scroll:
   01 the Scale Autonomously book turns into view, 02 its cover opens,
   03 the classroom modules lift out into a grid, 04 the book drops away and
   the two ways to work with Johnny settle in. Reduced motion or no GSAP
   leaves the plain layout (modules grid and the two cards). */
(function () {
  var sec = document.querySelector('#work-with-me.bk');
  if (!sec || !window.gsap || !window.ScrollTrigger) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var g = window.gsap; g.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('js-book');

  var stage = sec.querySelector('.bk__stage'), book = sec.querySelector('.bk__book'),
      cover = sec.querySelector('.bk__cover'), mods = g.utils.toArray(sec.querySelectorAll('.bk__mod')),
      caps = g.utils.toArray(sec.querySelectorAll('.bk__cap')), ways = sec.querySelector('.bk__ways'),
      head = sec.querySelector('.bk__head'), rail = g.utils.toArray(sec.querySelectorAll('.bk__rail li'));
  var small = function () { return innerWidth <= 900; };

  /* Where each module sits in the grid (step 3) and in the strip (step 4),
     measured from the centre the modules start at (left 50%, top 54%). */
  function grid(i, axis) {
    var w = mods[0].offsetWidth, h = mods[0].offsetHeight, gap = small() ? 10 : 18;
    var cols = small() ? 2 : 3, c = i % cols, r = Math.floor(i / cols), rows = Math.ceil(mods.length / cols);
    if (axis === 'x') return (c - (cols - 1) / 2) * (w + gap);
    var y = (r - (rows - 1) / 2) * (h + gap);
    return y - stage.clientHeight * (small() ? .04 : .035);
  }
  function strip(i, axis) {
    var w = mods[0].offsetWidth * .5, gap = 10;
    if (axis === 'x') return (i - (mods.length - 1) / 2) * (w + gap);
    var H = stage.clientHeight, hb = head.offsetTop + head.offsetHeight,
        wt = H * .6 - ways.offsetHeight / 2;
    return (hb + wt) / 2 - H * .54;
  }

  g.set(caps, { autoAlpha: 0, y: 24 });
  g.set(caps[0], { autoAlpha: 1, y: 0 });
  g.set(ways, { autoAlpha: 0, y: 70 });
  g.set(mods, { autoAlpha: 0, x: 0, y: 0, scale: .3, rotation: function (i) { return (i - 2.5) * 6; } });
  g.set(book, { rotationX: 64, rotationZ: -40, scale: .82, y: 40 });

  var tl = g.timeline({ defaults: { ease: 'none' },
    scrollTrigger: { trigger: stage, start: 'top top', end: '+=360%', pin: true, scrub: .8, anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: function (st) {
        var p = st.progress, n = p < .2 ? 0 : p < .43 ? 1 : p < .7 ? 2 : 3;
        rail.forEach(function (li, i) { li.classList.toggle('is-on', i === n); });
      } } });

  tl.to(book, { rotationX: 56, rotationZ: -32, scale: 1, y: 0, duration: 2, ease: 'power2.out' }, 0)
    /* 02 Opened */
    .to(cover, { rotationY: -128, duration: 2.4, ease: 'power2.inOut' }, 2)
    .to(caps[0], { autoAlpha: 0, y: -24, duration: .5 }, 2.1)
    .to(caps[1], { autoAlpha: 1, y: 0, duration: .5 }, 2.5)
    /* 03 What's inside: the book lies back and the modules lift out */
    .to(book, { rotationX: 34, rotationZ: -14, scale: small() ? .7 : .78, y: function () { return small() ? 30 : 60; }, autoAlpha: .3, duration: 2.4, ease: 'power2.inOut' }, 4.5)
    .to(mods, { autoAlpha: 1, scale: 1, rotation: 0, duration: 2.2, ease: 'power3.out', stagger: .12,
      x: function (i) { return grid(i, 'x'); }, y: function (i) { return grid(i, 'y'); } }, 4.7)
    .to(caps[1], { autoAlpha: 0, y: -24, duration: .5 }, 4.6)
    .to(caps[2], { autoAlpha: 1, y: 0, duration: .5 }, 5)
    /* 04 Work with me */
    .to(book, { autoAlpha: 0, y: 160, scale: .6, duration: 1.6, ease: 'power2.in' }, 7.2)
    .to(caps[2], { autoAlpha: 0, y: -24, duration: .5 }, 7.2)
    .to(mods, { duration: 1.8, ease: 'power2.inOut', stagger: .05,
      autoAlpha: function () { return small() ? 0 : .9; }, scale: function () { return small() ? .6 : .5; },
      x: function (i) { return small() ? grid(i, 'x') * .6 : strip(i, 'x'); },
      y: function (i) { return small() ? grid(i, 'y') - 80 : strip(i, 'y'); } }, 7.3)
    .to(head.querySelector('.lede'), { autoAlpha: function () { return small() ? 0 : 1; }, duration: .8 }, 7.4)
    .to(ways, { autoAlpha: 1, y: 0, duration: 1.6, ease: 'power3.out' }, 8.1)
    .to({}, { duration: .9 });

  ScrollTrigger.sort(); ScrollTrigger.refresh();
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
