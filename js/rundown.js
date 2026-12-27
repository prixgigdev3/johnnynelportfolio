/* Blog page, "The Rundown". Every post's cover circles the headline; as you scroll,
   the covers for the first screen of the grid drop into their places and the rest
   fall away.

   How it stays smooth on a phone: the opening is a stage held still on screen
   (CSS position: sticky) while the covers land. The real cards they land on sit
   inside that held stage, so while anything moves, nothing on screen moves with
   the phone's own scroll: the covers and their cards share one set of positions,
   and a cover swaps for its card on the same pixels. Only once every cover has
   landed does the stage let go and scroll on with the rest of the grid.

   The moving covers are copies (aria-hidden); the real links stay in the grid.
   Motion runs on GSAP's ticker with a ScrollTrigger, so it moves in step with
   Lenis on desktop, eases out uneven touch steps on phones, and stops when idle.
   Topic links filter in place and the search box narrows the grid.
   No script or reduced motion: no held stage, just the hero and the grid. */
(function () {
  var view = document.querySelector('[data-rundown]');
  if (!view) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var smooth = function (x) { x = clamp(x); return x * x * (3 - 2 * x); };

  function start() {
    var g = window.gsap, ST = window.ScrollTrigger;
    if (g && ST) g.registerPlugin(ST);
    var pin = view.querySelector('.rd-pin'), stage = view.querySelector('.rd-stage'), first = view.querySelector('.rd-first');
    var say = view.querySelector('.rd-say'), top = view.querySelector('.rd-grid--top'), rest = view.querySelector('.rd-body .rd-grid');
    var items = $$('.rd-body .rd-grid > li', view);
    var held = !calm && !!(pin && top && rest);
    if (held) view.classList.add('rd--pin');

    // One screen height that doesn't change while iPhone's address bar slides away.
    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:100svh;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    var svh = function () { return probe.offsetHeight || document.documentElement.clientHeight; };

    // The cards that fit on the first screen go into the held stage, the rest below it.
    function share() {
      var shown = items.filter(function (li) { return !li.hidden; });
      shown.forEach(function (li) { top.appendChild(li); });
      var limit = svh() - 12, rows = {}, keep = 0;
      shown.forEach(function (li) { var k = li.offsetTop; rows[k] = Math.max(rows[k] || 0, li.offsetTop + li.offsetHeight); });
      var tops = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; });
      var fit = tops.filter(function (k, i) { return i === 0 || rows[k] <= limit; }); // positions are within the stage
      shown.forEach(function (li) { if (fit.indexOf(li.offsetTop) > -1) keep++; });
      items.forEach(function (li) { if (li.hidden || shown.indexOf(li) >= keep) rest.appendChild(li); });
      stage.style.setProperty('--rd-stage-h', first.offsetHeight + 'px');
    }

    var S = null, ticking = false, q = 0, full = 0, busy = function () { return items.some(function (li) { return li.hidden; }); };
    function build() {
      var born = S ? S.born : performance.now();
      if (S) { S.tiles.forEach(function (t) { t.slot.style.visibility = ''; }); S.layer.remove(); }
      S = null;
      if (!held) return;
      share();
      var layer = document.createElement('div');
      layer.className = 'rd-sky'; layer.setAttribute('aria-hidden', 'true');
      var small = view.offsetWidth <= 760;
      var landing = $$('[data-fly]', top), others = $$('.rd-grid > li:not([hidden]) [data-fly]', rest).slice(0, Math.max(0, (small ? 12 : 18) - landing.length));
      var tiles = landing.map(function (s) { return { slot: s, fly: true }; }).concat(others.map(function (s) { return { slot: s, fly: false }; }));
      tiles.forEach(function (t, i) {
        var el = document.createElement('div'); el.className = 'rd-tile';
        var c = t.slot.cloneNode(true); c.removeAttribute('data-fly');
        $$('img', c).forEach(function (m) { m.loading = 'eager'; m.decoding = 'async'; });
        el.appendChild(c); layer.appendChild(el);
        t.el = el; t.i = i;
      });
      stage.appendChild(layer);
      S = { layer: layer, tiles: tiles, born: born };
      measure();
      q = progress();
      run();
    }

    function measure() {
      if (!S) return;
      var st = stage.getBoundingClientRect(), h = view.querySelector('.rd-hero').getBoundingClientRect(), s = say.getBoundingClientRect();
      var W = st.width, small = W <= 760, n = S.tiles.length;
      S.cx = W / 2; S.cy = h.top - st.top + h.height / 2 - (small ? 27 : 32);
      S.H = first.offsetHeight; S.vh = svh();
      S.pinTop = pin.getBoundingClientRect().top + scrollY;
      // Few posts make the stage short and the hold longer. The hold stays as long as it is with every post, or the pills and the search box would fade while in use.
      var run = Math.max(1, pin.offsetHeight - S.H); if (!busy()) full = run; S.run = Math.min(run, full || run);
      var ins = Math.min(small ? 9 : 8, Math.ceil(n / 2)), a = 0, b = 0;
      S.tiles.forEach(function (t) {
        var r = t.slot.getBoundingClientRect();
        t.w = r.width || 200; t.h = r.height || 125;
        t.x = r.left - st.left + t.w / 2; t.y = r.top - st.top + t.h / 2;
        var inner = t.i % 2 === 0 && a < ins, k = inner ? a++ : b++, c = inner ? ins : Math.max(1, n - ins);
        t.a = (k + (inner ? 0 : .5)) / c * Math.PI * 2;
        var size = small ? (inner ? 84 : 104) : (inner ? Math.min(140, W * .09) : Math.min(200, W * .128));
        t.s = size / t.w;
        t.rx = small ? W * (inner ? .63 : .9) : W * (inner ? .35 : .525);
        t.ry = inner ? Math.max(s.height / 2 + (small ? 52 : 56), h.height * .36) : Math.max(s.height / 2 + (small ? 120 : 165), h.height * .52);
        t.end = .55 + .3 * clamp((t.y - t.h / 2) / S.H); // every cover has landed by 85% of the hold
        t.el.style.width = t.w + 'px'; t.el.style.height = t.h + 'px';
        t.tf = t.o = t.sh = null;
      });
      sayO = inO = null;
    }

    function progress() { return S ? clamp((scrollY - S.pinTop) / S.run) : 0; }

    function put(t, tf, o, slotHidden) {
      if (t.tf !== tf) { t.el.style.transform = tf; t.tf = tf; }
      if (t.o !== o) { t.el.style.opacity = o; t.el.style.visibility = o === '0.000' ? 'hidden' : ''; t.o = o; }
      if (t.sh !== slotHidden) { t.slot.style.visibility = slotHidden ? 'hidden' : ''; t.slot.closest('li').classList.toggle('rd-landed', !slotHidden); t.sh = slotHidden; }
    }

    var lastT = performance.now(), sayO = null, inO = null;
    function draw() {
      if (!S) return;
      var now = performance.now(), dt = Math.min(64, now - lastT); lastT = now;
      var p = progress();
      // Ease toward the scroll position, so uneven touch steps don't show as jumps.
      q += (p - q) * (1 - Math.exp(-dt / 70));
      if (Math.abs(p - q) < .0004) q = p;
      var age = (now - S.born) / 1000, open = 1 - Math.pow(1 - Math.min(1, age / 1.5), 4);
      S.tiles.forEach(function (t) {
        var a = t.a + age * .055;
        var ox = S.cx + Math.cos(a) * t.rx * (.55 + .45 * open), oy = S.cy + Math.sin(a) * t.ry * (.55 + .45 * open);
        var tilt = Math.sin(2 * a) * 20, x, y, sc, r, o = open, hide = false;
        if (t.fly) {
          var lp = clamp(q / t.end), e = smooth(lp);
          x = ox + (t.x - ox) * e; y = oy + (t.y - oy) * e; sc = t.s + (1 - t.s) * e; r = tilt * (1 - e);
          // On the same pixels as its card by now, so the swap can't be seen.
          if (lp >= 1) o = 0; else hide = true;
        } else {
          var f = clamp(q / .45);
          x = ox; y = oy + f * S.vh * .6; sc = t.s; r = tilt + f * 14; o *= 1 - f;
        }
        put(t, 'translate3d(' + (x - t.w / 2).toFixed(1) + 'px,' + (y - t.h / 2).toFixed(1) + 'px,0) rotate(' + r.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')', o.toFixed(3), hide);
      });
      // The words fade and lift away; the topic links, search and card titles come in.
      var so = (1 - clamp(q / .35)).toFixed(3), io = clamp((q - .45) / .35).toFixed(3);
      if (so !== sayO) { say.style.opacity = so; say.style.transform = 'translate3d(0,' + (-q * 60).toFixed(1) + 'px,0)'; say.style.visibility = so === '0.000' ? 'hidden' : ''; sayO = so; }
      if (io !== inO) { stage.style.setProperty('--rd-in', io); first.classList.toggle('rd-first--on', io > .5); inO = io; }
      if (q === p && q >= 1) stop(); // idle once everything has landed and the scroll has settled
    }

    function run() { if (ticking || !S) return; ticking = true; lastT = performance.now(); if (g) g.ticker.add(draw); else loop(); }
    function stop() { if (!ticking) return; ticking = false; if (g) g.ticker.remove(draw); }
    function loop() { if (!ticking) return; draw(); requestAnimationFrame(loop); }
    if (ST) ST.create({ trigger: view, start: 'top top', end: function () { return '+=' + ((S && S.run) || innerHeight); }, onUpdate: run, onEnterBack: run, onLeaveBack: run, onLeave: run });
    addEventListener('scroll', run, { passive: true });

    var mw = innerWidth;
    var again = function () { if (!held) return; build(); if (ST) ST.refresh(); };
    addEventListener('resize', function () { if (innerWidth !== mw) { mw = innerWidth; again(); } });
    addEventListener('load', again);
    if (document.fonts) document.fonts.ready.then(again);

    // "Pick a guide" goes to where the covers have landed.
    $$('a[href="#guides"]', view).forEach(function (a) {
      a.addEventListener('click', function (ev) {
        if (!S) return;
        ev.preventDefault(); ev.stopPropagation();
        var y = S.pinTop + S.run;
        if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: 'smooth' });
        history.replaceState(null, '', '#guides');
      });
    });

    // Topic links and search filter the grid in place on this page.
    var tools = view.querySelector('.rd-tools'), input = tools && tools.querySelector('input');
    var count = view.querySelector('.rd-count'), none = view.querySelector('.rd-none');
    if (tools) tools.hidden = false;
    var topic = '';
    function filter() {
      var qx = input ? input.value.trim().toLowerCase() : '', n = 0;
      items.forEach(function (li) {
        var ok = (!topic || li.dataset.t === topic) && (!qx || li.dataset.q.indexOf(qx) > -1);
        li.hidden = !ok; if (ok) n++;
      });
      if (count) count.textContent = n + (n === 1 ? ' post' : ' posts');
      if (none) none.hidden = n > 0;
      if (held) again(); else if (ST) ST.refresh();
    }
    $$('.rd-pills a', view).forEach(function (a) {
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
        ev.preventDefault();
        topic = a.dataset.t || '';
        $$('.rd-pills a', view).forEach(function (x) { x.classList.toggle('on-light', x !== a); if (x === a) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
        filter();
      });
    });
    if (input) input.addEventListener('input', filter);

    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
