/* johnnynel.com: the small amount of script the pages need.
   The scroll effects are the scrollcraft engine; this file mounts it and adds
   the click-to-load YouTube players and the PDF button. */
(function () {
  'use strict';

  // On phones the heading of a held section scrolls by first, like every other
  // section's, so what is held (the photos, the chat, the wheel) gets the whole
  // screen. On a computer the heading stays beside it.
  var phone = matchMedia('(max-width: 860px), (max-height: 500px)'); // upright, or on its side
  var heads = Array.prototype.map.call(document.querySelectorAll('[data-phone-head]'), function (h) {
    return { el: h, home: h.parentNode, next: h.nextElementSibling, hold: h.closest('[data-hold]') };
  });
  var place = function () {
    heads.forEach(function (h) {
      if (phone.matches) h.hold.parentNode.insertBefore(h.el, h.hold); else h.home.insertBefore(h.el, h.next);
    });
  };
  place();

  if (window.ScrollCraft) window.__sc = window.ScrollCraft.mount(document.body);
  if (heads.length) phone.addEventListener('change', function () { place(); if (window.__sc) window.__sc.layout(); });

  // The nav is glass over whatever scrolls under it. Over a light section its
  // white text would vanish, so it switches to dark text there. Pages with no
  // light section skip this.
  var nav = document.querySelector('.nav');
  var papers = document.querySelectorAll('.paper, .rd'), darks = document.querySelectorAll('.rd-band');
  // The brand kit is white from top to bottom.
  if (nav && document.querySelector('.kit-yt')) nav.querySelector('.glass').classList.add('on-light');
  else if (nav && papers.length) {
    var pills = nav.querySelectorAll('.glass');
    var ticking = false;
    var tone = function () {
      ticking = false;
      var box = function (p) { return p.getBoundingClientRect(); };
      var light = Array.prototype.map.call(papers, box), dark = Array.prototype.map.call(darks, box);
      var on = Array.prototype.map.call(pills, function (pill) {
        var r = pill.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        var under = function (l) { return x >= l.left && x < l.right && y >= l.top && y < l.bottom; };
        return light.some(under) && !dark.some(under);
      });
      Array.prototype.forEach.call(pills, function (pill, i) { pill.classList.toggle('on-light', on[i]); });
    };
    var ask = function () { if (!ticking) { ticking = true; requestAnimationFrame(tone); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    tone();
  }

  // A YouTube player loads only when someone presses it, so a page with
  // nineteen videos stays light.
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.yt button[data-id]');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    if (!/^[\w-]{11}$/.test(id)) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    f.title = btn.getAttribute('aria-label') || 'YouTube video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    btn.replaceWith(f);
    f.focus();
  });

  // The brand kit prints as a media kit. Every reveal is shown first, so the
  // PDF never has blank sections.
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-print]');
    if (!b) return;
    document.querySelectorAll('[data-sc-in], [data-sc-stagger] > *').forEach(function (el) { el.classList.add('sc-in'); });
    document.querySelectorAll('details').forEach(function (d) { d.open = true; });
    window.print();
  });
})();

/* Continuous ground: blend .atmos between each section's data-tone as the next
   section scrolls in, so the page never cuts from one colour to another.
   Two still layers fade over each other. Mixing the colours on every step made
   the phone redraw the whole screen for each one, which is what the scroll
   struggled with; a fade is only a change of opacity. */
(function () {
  var atmos = document.querySelector('.atmos');
  if (!atmos) return;
  var secs = [].slice.call(document.querySelectorAll('[data-tone]'));
  if (!secs.length) return;
  var tones = secs.map(function (s) { var p = s.getAttribute('data-tone').trim().split(/\s+/); return [p[0], p[1] || p[0]]; });
  var layer = [0, 1].map(function () { var d = document.createElement('i'); d.className = 'atmos__layer'; atmos.appendChild(d); return { el: d, tone: -1 }; });
  function wear(l, i) {
    if (l.tone === i) return;
    l.tone = i;
    l.el.style.setProperty('--atmos-a', tones[i][0]);
    l.el.style.setProperty('--atmos-b', tones[i][1]);
  }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  var tops = [], vh = innerHeight, queued = false, last = '';
  function measure() { vh = innerHeight; var y = scrollY; tops = secs.map(function (s) { return s.getBoundingClientRect().top + y; }); paint(); }
  function paint() {
    queued = false;
    var line = scrollY + vh * 0.6, cur = 0;
    for (var i = 0; i < tops.length; i++) { if (tops[i] <= line) cur = i; }
    var nxt = Math.min(cur + 1, tops.length - 1), t = nxt === cur ? 0 : smooth(1 - (tops[nxt] - line) / (vh * 0.55));
    // Even sections wear the lower layer, odd ones the upper, so a new colour is
    // only ever put on the layer that can't be seen at that moment.
    var odd = cur % 2;
    wear(layer[odd], cur);
    if (nxt !== cur) wear(layer[1 - odd], nxt);
    var o = (nxt === cur ? odd : odd ? 1 - t : t).toFixed(3);
    if (o !== last) { last = o; layer[1].el.style.opacity = o; }
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
  measure();
})();

/* Loops that run by themselves (the typing dots, the flywheel's comet, the
   testimonial rows, the brand logos) only run while their section is near the
   screen. Off screen they still cost work on every frame of the scroll. */
(function () {
  var els = document.querySelectorAll('.now, .fly, .proof, .brand-strip, .turn');
  if (!els.length || !window.IntersectionObserver) return;
  document.documentElement.classList.add('js-live');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('is-live', e.isIntersecting); });
  }, { rootMargin: '20% 0px' });
  Array.prototype.forEach.call(els, function (el) { io.observe(el); });
})();

/* Agent chat list: how far the rows scroll inside the panel, so the last
   agent's message is in view by the end of the pinned section. */
(function () {
  var lists = [].slice.call(document.querySelectorAll('.agents__list'));
  if (!lists.length) return;
  function measure() {
    lists.forEach(function (box) {
      var rows = box.querySelector('.agents__rows');
      if (!rows) return;
      var shift = Math.max(0, rows.scrollHeight - box.clientHeight + 12);
      rows.style.setProperty('--shift', shift + 'px');
    });
  }
  addEventListener('resize', measure);
  addEventListener('load', measure);
  measure();
})();

/* Flywheel: which step is at the front, so only its links take clicks. */
(function () {
  var fly = document.querySelector('.fly__track');
  if (!fly) return;
  var last = -1, queued = false;
  function check() {
    queued = false;
    var p = parseFloat(fly.style.getPropertyValue('--sc-p')) || 0;
    var i = p < .3 ? 0 : p < .7 ? 1 : 2;
    if (i !== last) { last = i; fly.dataset.active = i; }
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(check); } }, { passive: true });
  check();
})();

/* Both ways: light the words in the paragraph as the lens on the laptop reaches
   the same row (js/ways-scene.js reads at the same places). The scroll engine
   writes the progress on the section. */
(function () {
  var turn = document.getElementById('the-turn');
  if (!turn || !window.MutationObserver) return;
  var AT = { q: [.4, .475, .55, .625], a: [.71, .775, .835, .895] }, marks = [];
  Object.keys(AT).forEach(function (k) {
    AT[k].forEach(function (at, i) {
      [].forEach.call(turn.querySelectorAll('[data-' + k + '="' + i + '"]'), function (el) { marks.push({ el: el, at: at, on: false }); });
    });
  });
  function check() {
    var p = parseFloat(turn.style.getPropertyValue('--sc-p')) || 0;
    marks.forEach(function (m) { var on = p >= m.at; if (on !== m.on) { m.on = on; m.el.classList.toggle('is-on', on); } });
  }
  new MutationObserver(check).observe(turn, { attributes: true, attributeFilter: ['style'] });
  check();
})();

/* The pictures in the headings (build.mjs, PICS). CSS moves them. Here they rest while
   their heading is off the screen, and a tap lifts and spreads them like a mouse does. */
(function () {
  var heads = [].filter.call(document.querySelectorAll('h1, h2'), function (h) { return h.querySelector('.inpic'); });
  if (!heads.length) return;
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('pics-rest', !e.isIntersecting); }); });
    heads.forEach(function (h) { io.observe(h); });
  }
  document.addEventListener('pointerup', function (e) {
    var p = e.pointerType !== 'mouse' && e.target.closest && e.target.closest('.inpic');
    if (!p) return;
    p.classList.add('is-on');
    clearTimeout(p._off); p._off = setTimeout(function () { p.classList.remove('is-on'); }, 1400);
  });
})();

/* Articles on a computer: what stands beside the text (the contents list, the invite, the way to the
   guide) always fits the height of the screen. On a lower screen the guide's description goes
   first, then the guide's card moves to the end of the page, then the invite keeps only its title
   and button. If that's still too much, the list scrolls inside its box. */
(function () {
  var side = document.querySelector('.post__side');
  if (!side) return;
  var post = side.closest('.post'), list = side.querySelector('.toc');
  function full() { return side.scrollHeight > side.clientHeight + 1 || (list && list.scrollHeight > list.clientHeight + 1); }
  function fit() {
    post.classList.remove('side-1', 'side-2', 'side-3');
    for (var i = 1; i < 4 && full(); i++) post.classList.add('side-' + i);
  }
  addEventListener('resize', fit);
  addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
})();

/* Articles and topic guides: the contents list beside the text marks the part being read. */
(function () {
  var list = document.querySelector('.hub__grid .toc');
  if (!list) return;
  var links = [].slice.call(list.querySelectorAll('a[href^="#"]'));
  var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var on = -1, queued = false;
  function mark() {
    queued = false;
    var line = innerHeight * .3, cur = -1;
    heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top <= line) cur = i; });
    if (cur === on) return;
    if (links[on]) links[on].removeAttribute('aria-current');
    on = cur;
    var a = links[on];
    if (!a) return;
    a.setAttribute('aria-current', 'true');
    // A list longer than the screen keeps the marked line in view.
    if (list.scrollHeight > list.clientHeight + 4) list.scrollTop = a.offsetTop - list.clientHeight / 2;
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark);
  mark();
})();
