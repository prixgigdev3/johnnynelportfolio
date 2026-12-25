/* Blog page, "The Rundown". Every post's cover circles the headline; as you scroll,
   the covers in the first screens drop into their own place in the grid and the rest
   fall away. The moving covers are copies (aria-hidden); the real links stay in the
   grid. Runs on GSAP's ticker and a ScrollTrigger, so it moves in step with the page
   scroll (Lenis on desktop) and stops working once every cover has landed.
   Also: topic links filter in place and the search box narrows the grid. */
(function () {
  var view = document.querySelector('[data-rundown]');
  if (!view) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function start() {
    var g = window.gsap, ST = window.ScrollTrigger;
    if (g && ST) g.registerPlugin(ST);
    var S = null, ticking = false;

    function build() {
      if (S) { S.tiles.forEach(function (t) { t.slot.style.visibility = ''; }); S.layer.remove(); }
      S = null;
      if (calm) return;
      var layer = document.createElement('div');
      layer.className = 'rd-sky'; layer.setAttribute('aria-hidden', 'true');
      var tiles = $$('.rd-grid > li:not([hidden]) [data-fly]', view).map(function (slot, i) {
        var el = document.createElement('div'); el.className = 'rd-tile';
        var c = slot.cloneNode(true); c.removeAttribute('data-fly');
        $$('img', c).forEach(function (m) { m.loading = 'eager'; m.decoding = 'async'; });
        el.appendChild(c); layer.appendChild(el);
        return { el: el, slot: slot, i: i };
      });
      document.body.appendChild(layer);
      S = { layer: layer, tiles: tiles, born: performance.now() };
      measure();
      run();
    }

    function measure() {
      if (!S) return;
      var v = view.getBoundingClientRect(), h = view.querySelector('.rd-hero').getBoundingClientRect();
      var W = v.width, small = W <= 760, s = view.querySelector('.rd-say').getBoundingClientRect();
      S.top = v.top + scrollY; S.H = h.height; S.cx = W / 2; S.cy = h.top - v.top + h.height / 2 - (small ? 27 : 32);
      S.vh = document.documentElement.clientHeight; // not innerHeight: on iPhone that changes as the address bar slides away
      var n = S.tiles.length, ins = Math.min(small ? 9 : 8, Math.ceil(n / 2)), a = 0, b = 0;
      S.tiles.forEach(function (t) {
        var r = t.slot.getBoundingClientRect();
        t.w = r.width || 200; t.h = r.height || 125;
        t.x = r.left - v.left + t.w / 2; t.y = r.top - v.top + t.h / 2;
        var inner = t.i % 2 === 0 && a < ins, k = inner ? a++ : b++, c = inner ? ins : Math.max(1, n - ins);
        t.a = (k + (inner ? 0 : .5)) / c * Math.PI * 2;
        var size = small ? (inner ? 84 : 104) : (inner ? Math.min(140, W * .09) : Math.min(200, W * .128));
        t.s = size / t.w;
        t.rx = small ? W * (inner ? .63 : .9) : W * (inner ? .35 : .525);
        t.ry = inner ? Math.max(s.height / 2 + (small ? 52 : 56), S.H * .36) : Math.max(s.height / 2 + (small ? 120 : 165), S.H * .52);
        t.fly = r.width > 0 && t.y < S.H + S.vh * 1.25;
        t.end = Math.max(S.vh * .42, t.y - S.vh * .6);
        t.el.style.width = t.w + 'px'; t.el.style.height = t.h + 'px';
      });
      S.last = Math.max.apply(null, [S.H].concat(S.tiles.filter(function (t) { return t.fly; }).map(function (t) { return t.end; }))) + 80;
      S.rest = false;
      S.tiles.forEach(function (t) { t.tf = t.o = t.sh = null; });
    }

    // The covers sit in a layer fixed to the screen, so only this code moves them.
    // (When they sat in the page and this code held them up against the scroll,
    // iPhone's own scroll moved the page a moment before the code could catch up,
    // and the covers shook.) Each cover writes to the page only when a value changes.
    function put(t, tf, o, slotHidden) {
      if (t.tf !== tf) { t.el.style.transform = tf; t.tf = tf; }
      if (t.o !== o) { t.el.style.opacity = o; t.el.style.visibility = o === '0.000' ? 'hidden' : ''; t.o = o; }
      if (t.sh !== slotHidden) { t.slot.style.visibility = slotHidden ? 'hidden' : ''; t.sh = slotHidden; }
    }
    function draw() {
      if (!S) return;
      var sy = scrollY, y = Math.max(0, sy - S.top), age = (performance.now() - S.born) / 1000;
      var open = 1 - Math.pow(1 - Math.min(1, age / 1.5), 4);
      if (y >= S.last && S.rest) return;
      var off = sy - S.top; // page position to screen position
      S.tiles.forEach(function (t) {
        var a = t.a + age * .055;
        var ox = S.cx + Math.cos(a) * t.rx * (.55 + .45 * open), oy = S.cy + Math.sin(a) * t.ry * (.55 + .45 * open);
        var tilt = Math.sin(2 * a) * 20, x, yy, sc, r, o = open, p, e, hide = false;
        if (t.fly) {
          p = Math.min(1, y / t.end); e = p * p * (3 - 2 * p);
          x = ox + (t.x - ox) * e; yy = (oy + y) + (t.y - (oy + y)) * e; sc = t.s + (1 - t.s) * e; r = tilt * (1 - e);
          // Hand over to the real card in the grid with a short cross-fade, not a swap.
          hide = p < .9;
          if (p >= .9) o *= Math.max(0, (1 - p) / .1);
        } else {
          p = Math.min(1, y / (S.vh * .4));
          x = ox; yy = oy + y * (1 + p * .35); sc = t.s; r = tilt + p * 14; o *= 1 - p;
        }
        put(t, 'translate3d(' + (x - t.w / 2).toFixed(1) + 'px,' + (yy - off - t.h / 2).toFixed(1) + 'px,0) rotate(' + r.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')', o.toFixed(3), hide);
      });
      S.rest = y >= S.last;
      S.layer.style.visibility = S.rest ? 'hidden' : '';
      if (S.rest) stop();
    }

    // The ticker only runs while the covers can still move: from the top of the page
    // until the last one has landed. Scrolling back up starts it again.
    function run() { if (ticking || !S) return; ticking = true; if (g) g.ticker.add(draw); else loop(); }
    function stop() { if (!ticking) return; ticking = false; if (g) g.ticker.remove(draw); }
    function loop() { if (!ticking) return; draw(); requestAnimationFrame(loop); }
    if (ST) ST.create({ trigger: view, start: 'top top', end: function () { return '+=' + ((S && S.last) || innerHeight); }, onEnterBack: function () { if (S) S.rest = false; run(); }, onLeaveBack: run, onUpdate: function () { if (S && !ticking && scrollY - S.top < S.last) { S.rest = false; run(); } } });
    else addEventListener('scroll', function () { if (S && scrollY - S.top < S.last) { S.rest = false; run(); } }, { passive: true });

    var mw = innerWidth;
    var again = function () { measure(); run(); };
    addEventListener('resize', function () { if (innerWidth !== mw) { mw = innerWidth; again(); } });
    addEventListener('load', again);
    if (document.fonts) document.fonts.ready.then(again);

    // Topic links and search filter the grid in place on this page.
    var tools = view.querySelector('.rd-tools'), input = tools && tools.querySelector('input');
    var count = view.querySelector('.rd-count'), none = view.querySelector('.rd-none');
    if (tools) tools.hidden = false;
    var topic = '';
    function filter() {
      var q = input ? input.value.trim().toLowerCase() : '', n = 0;
      $$('.rd-grid > li', view).forEach(function (li) {
        var ok = (!topic || li.dataset.t === topic) && (!q || li.dataset.q.indexOf(q) > -1);
        li.hidden = !ok; if (ok) n++;
      });
      if (count) count.textContent = n + (n === 1 ? ' post' : ' posts');
      if (none) none.hidden = n > 0;
      build();
      if (ST) ST.refresh();
    }
    $$('.rd-pills a', view).forEach(function (a) {
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
        ev.preventDefault();
        topic = a.dataset.t || '';
        $$('.rd-pills a', view).forEach(function (x) { if (x === a) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
        filter();
      });
    });
    if (input) input.addEventListener('input', filter);

    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
