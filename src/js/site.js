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

  if (window.ScrollCraft) window.ScrollCraft.mount(document.body);

  // The nav is glass over whatever scrolls under it. Over a light section its
  // white text would vanish, so it switches to dark text there.
  var nav = document.querySelector('.nav');
  if (nav && document.elementsFromPoint) {
    var pills = nav.querySelectorAll('.glass');
    var ticking = false;
    var tone = function () {
      ticking = false;
      Array.prototype.forEach.call(pills, function (pill) {
        var r = pill.getBoundingClientRect();
        var light = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).some(function (el) {
          return !nav.contains(el) && el.closest && el.closest('.paper');
        });
        pill.classList.toggle('on-light', light);
      });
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
   section scrolls in, so the page never cuts from one colour to another. */
(function () {
  var atmos = document.querySelector('.atmos');
  if (!atmos) return;
  var secs = [].slice.call(document.querySelectorAll('[data-tone]'));
  if (!secs.length) return;
  function hex(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  var tones = secs.map(function (s) { var p = s.getAttribute('data-tone').trim().split(/\s+/); return [hex(p[0]), hex(p[1] || p[0])]; });
  function mix(a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(' ') + ')'; }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  var queued = false;
  function paint() {
    queued = false;
    var vh = innerHeight, probe = vh * 0.6, blend = vh * 0.55, cur = 0;
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= probe) cur = i; }
    var nxt = Math.min(cur + 1, secs.length - 1), t = 0;
    if (nxt !== cur) { var d = secs[nxt].getBoundingClientRect().top - probe; t = smooth(1 - d / blend); }
    atmos.style.setProperty('--atmos-a', mix(tones[cur][0], tones[nxt][0], t));
    atmos.style.setProperty('--atmos-b', mix(tones[cur][1], tones[nxt][1], t));
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  paint();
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
  var fly = document.querySelector('.fly');
  if (!fly) return;
  var last = -1, queued = false;
  function check() {
    queued = false;
    var p = parseFloat(getComputedStyle(fly).getPropertyValue('--sc-p')) || 0;
    var i = p < .28 ? 0 : p < .72 ? 1 : 2;
    if (i !== last) { last = i; fly.dataset.active = i; }
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(check); } }, { passive: true });
  check();
})();
