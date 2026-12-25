/* QC only: ?debug3d shows what the 3D scenes did. Remove before launch. */
(function () {
  if (location.search.indexOf('debug3d') < 0) return;
  var b = document.createElement('pre');
  b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;max-width:90vw;white-space:pre-wrap;font:12px/1.4 monospace;background:#000c;color:#7fff9f;padding:8px;border-radius:6px;pointer-events:none';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(b); });
  window.__dbg = function (m) { b.textContent += m + '\n'; };
  addEventListener('error', function (e) { window.__dbg('ERR ' + (e.message || (e.target && (e.target.src || e.target.href)) || e)); }, true);
  addEventListener('unhandledrejection', function (e) { window.__dbg('REJ ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)); });
})();
/* johnnynel.com: the small amount of script the pages need.
   The scroll effects are the scrollcraft engine; this file mounts it and adds
   the click-to-load YouTube players and the PDF button. */
(function () {
  'use strict';

  // Chromium is the one engine that renders an SVG filter inside
  // backdrop-filter, so only it gets the bending glass edge.
  if (navigator.userAgentData && navigator.userAgentData.brands &&
      navigator.userAgentData.brands.some(function (b) { return /Chromium/.test(b.brand); })) {
    document.documentElement.classList.add('bend');
  }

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
  if (nav && papers.length) {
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

/* Both ways: light each row on the laptop, and the same words in the paragraph,
   as the lens reaches them. The scroll engine writes the progress on the section. */
(function () {
  var turn = document.getElementById('the-turn');
  if (!turn || !window.MutationObserver) return;
  var way = turn && turn.querySelector('.way'), row = 0;
  var AT = { q: [.4, .475, .55, .625], a: [.71, .775, .835, .895] }, marks = [];
  Object.keys(AT).forEach(function (k) {
    AT[k].forEach(function (at, i) {
      [].forEach.call(turn.querySelectorAll('[data-' + k + '="' + i + '"]'), function (el) { marks.push({ el: el, at: at, on: false }); });
    });
  });
  function check() {
    var p = parseFloat(turn.style.getPropertyValue('--sc-p')) || 0;
    marks.forEach(function (m) { var on = p >= m.at; if (on !== m.on) { m.on = on; m.el.classList.toggle('is-on', on); } });
    turn.classList.toggle('is-new', p >= .3);
    turn.classList.toggle('is-share', p >= .69);
    var at = p >= .69 ? AT.a : AT.q, r = p >= at[3] ? 3 : p >= at[2] ? 2 : p >= at[1] ? 1 : 0;
    if (r !== row) { row = r; way.style.setProperty('--row', r); }
  }
  new MutationObserver(check).observe(turn, { attributes: true, attributeFilter: ['style'] });
  check();
  // Unpack the pictures before the section arrives, so the laptop is ready when the light uncovers it.
  if (window.IntersectionObserver) {
    var near = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect();
      [].forEach.call(turn.querySelectorAll('img'), function (im) { im.loading = 'eager'; if (im.decode) im.decode().catch(function () {}); });
    }, { rootMargin: '150% 0px' });
    near.observe(turn);
  }
})();
