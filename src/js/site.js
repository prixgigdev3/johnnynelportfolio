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
