/* How I got here: six slides that change as you scroll.
   The section is tall and its stage is sticky, and nothing on it follows the
   scroll: the scroll only decides which paragraph and which photo is next, and
   the change then plays as one short transition the phone runs on its own.
   data-at on a paragraph or photo is where it comes in, in screens of scroll.

   The magnet (Johnny, Dec 25). While the stage is on screen each photo holds.
   A small pull moves the pile a little and it springs back; past PULL it lets go
   and the next photo lands. One swipe, one flick of a trackpad, one notch of a
   wheel or one key press is one step, however hard it is, so nothing is skipped.
   How: at rest on the stage the phone's own scroll is switched off for up and
   down (touch-action in site.css), so script and scroll never pull at the same
   element. The page's place moves with each step, which can't be seen because the
   stage is stuck to the screen. At the first and last step the way out is the
   phone's normal scroll. CSS scroll snapping was not used: one snap point on a
   page makes an iPhone brake every swipe on that whole page (WebKit switches the
   page to its fast deceleration rate).
   Links, the scrollbar, screen readers and reduced motion are never held. */
(function () {
  // How hard a photo holds: the share of the screen a finger has to pull before
  // it lets go. .1 is light, .16 is what we have, .25 is strong, 0 is no hold.
  var PULL = .16;

  var sec = document.querySelector('[data-story]');
  if (!sec) return;
  var track = sec.querySelector('.story__track'), stage = sec.querySelector('.story__stage'), table = sec.querySelector('.story__table');
  var all = function (q, el) { return [].slice.call((el || sec).querySelectorAll(q)); };
  var at = function (el) { return parseFloat(el.getAttribute('data-at')); };
  var slides = all('.story__ch'), paras = all('.story__p'), prints = all('.print');
  var pAt = paras.map(at), cAt = prints.map(at);
  var slideOf = paras.map(function (p) { return slides.indexOf(p.closest('.story__ch')); });
  var fresh = prints.findIndex(function (p) { return p.classList.contains('print--now'); });
  var KEEP = 4; // how many photos stay on the pile
  document.documentElement.classList.add('js-story');

  var len = parseFloat(getComputedStyle(track).getPropertyValue('--len')) || 12, run = 1, end = 1;
  function measure() {
    run = Math.max(1, track.offsetHeight - stage.offsetHeight);
    // The last step rests where the next section is still just below the screen.
    end = run - Math.max(0, Math.min(run / 4, innerHeight - stage.offsetHeight));
  }

  /* ---------------------------------------------------------- what is shown */
  var para = -1, landed = -1;
  function last(list, t) { var n = -1; for (var i = 0; i < list.length; i++) if (list[i] <= t) n = i; return n; }
  function ready(i) {
    var img = prints[i] && prints[i].querySelector('img');
    if (!img || img.__ready) return;
    img.__ready = true; img.loading = 'eager';
    if (img.decode) img.decode().catch(function () { img.__ready = false; });
  }
  function show(t) {
    var k = Math.max(0, last(pAt, t)), c = last(cAt, t);
    if (k !== para) {
      para = k;
      var s = slideOf[k];
      slides.forEach(function (el, i) { el.classList.toggle('is-on', i === s); });
      paras.forEach(function (el, i) { el.classList.toggle('is-on', i === k); el.classList.toggle('is-past', i < k && slideOf[i] === s); });
      sec.classList.toggle('is-fresh', s === slides.length - 1);
    }
    var clear = sec.classList.contains('is-fresh');
    var state = c * 2 + (clear ? 1 : 0);
    if (state !== landed) {
      landed = state;
      prints.forEach(function (el, i) {
        var on = i <= c, gone = clear && i < fresh;
        // Only the pile and the next photo exist for the browser at any moment.
        el.classList.toggle('is-set', gone ? i >= fresh - KEEP : i >= c - KEEP && i <= c + 1);
        el.classList.toggle('is-in', on && !gone);
        el.classList.toggle('is-top', i === c && !gone);
        el.classList.toggle('is-old', on && !gone && i <= c - KEEP);
        el.classList.toggle('is-gone', gone);
        el.classList.toggle('is-next', i === c + 1);
      });
      ready(c); ready(c + 1); ready(c + 2);
    }
  }

  /* -------------------------------------------------------------- the steps */
  // A paragraph and the photo that names it arrive as one step. "from" is where
  // the step begins: at slide 6 the old pile clears first, then the photo lands.
  var steps = [];
  pAt.concat(cAt).map(function (t) { return Math.max(0, t); }).sort(function (a, b) { return a - b; }).forEach(function (t) {
    var s = steps[steps.length - 1];
    if (s && t - s.from <= .2) s.t = t; else steps.push({ from: t, t: t });
  });
  var END = steps.length - 1;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var holds = function () { return PULL > 0 && !reduce.matches; };
  var lenis = function () { return window.__lenis; };
  var into = function () { return -track.getBoundingClientRect().top; };          // px scrolled into the story
  var stop = function (k) { return k === 0 ? 0 : k === END ? end : Math.min(end, (steps[k].t + .02) / len * run); };
  var inside = function (o) { return o >= -1 && o <= end + 1; };

  var cur = 0, held = false, near = true, queued = false;
  var touching = false;   // a finger is on the screen
  var chain = false;      // the page is moving, or may be, from a swipe or a key
  var lifted = -1e4;      // when that swipe or key ended
  var jump = false;       // a link is taking the page somewhere
  var homing = 0, tries = 0, late = 0, idle = 0, stepped = 0;

  function mark() { stage.classList.toggle('is-held', held && cur > 0 && cur < END); document.documentElement.classList.toggle('story-holds', held); }
  function put(k, wait) {
    clearTimeout(late);
    cur = k;
    var s = steps[k];
    if (wait && s.t - s.from > .1) { show(s.from); late = setTimeout(function () { if (cur === k) show(s.t); }, 320); }
    else show(s.t);
  }
  function move(o, glide) {
    var y = scrollY + o - into(), l = lenis();
    if (l) l.scrollTo(y, { immediate: !glide, force: true });
    else scrollTo({ top: y, behavior: glide ? 'smooth' : 'instant' });
  }
  function step(dir) {
    var k = Math.max(0, Math.min(END, cur + dir));
    if (k === cur) { // a swipe that wobbled the wrong way at first, then out: let it out
      tug(0); move(dir > 0 ? end + innerHeight * .6 : -innerHeight * .6, true);
      return;
    }
    stepped = performance.now();
    put(k, dir > 0);
    mark(); tug(0);
    move(stop(k));
  }
  function hold(k) { held = true; put(k); mark(); }
  function release() { held = false; mark(); tug(0); clearTimeout(homing); homing = 0; tries = 0; window.__navQuiet = false; }

  // The pull itself: the pile gives a little, less the further you pull.
  var tugged = 0;
  function tug(r) {
    if (!r && !tugged) return;
    tugged = r;
    table.classList.toggle('is-pulled', !!r);
    table.style.transform = r ? 'translate3d(0,' + (-44 * r / (1 + Math.abs(r))).toFixed(1) + 'px,0)' : '';
  }

  // A swipe that began above or below the story arrives with speed left over.
  // The stage is already stuck, so the page is brought back to the step unseen.
  // A gliding move is what makes an iPhone drop that speed.
  var near0 = 0; // how close the page got on its way back
  function settle() {
    if (homing || touching || !held) return;
    var off = Math.abs(into() - stop(cur));
    if (off <= 2) { tries = 0; chain = false; window.__navQuiet = false; return; }
    lifted = performance.now(); // still the same swipe, or one right behind it
    window.__navQuiet = true; near0 = off; back = false; v0 = speed; homeAt = performance.now();
    move(stop(cur), !lenis() && ++tries < 4);
    homing = setTimeout(function () { homing = 0; settle(); }, tries < 4 ? 420 : 120);
  }
  // An iPhone tells the page nothing about a finger that lands while the page is
  // still gliding. If the way back turns round, faster than what could be left of
  // the first swipe, that is such a finger: one step. When in doubt, the photo holds.
  var blind = !!(window.CSS && CSS.supports && CSS.supports('-webkit-touch-callout', 'none'));
  var back = false, backAt = 0, homeAt = 0, v0 = 0, speed = 0, seenO = 0, seenAt = 0;
  function pace(o) {
    var now = performance.now();
    if (now - seenAt > 4) { speed = now - seenAt < 200 ? Math.abs(o - seenO) / (now - seenAt) : 0; seenO = o; seenAt = now; }
  }
  function unseen(o) {
    var d = o - stop(cur), off = Math.abs(d), now = performance.now();
    if (!blind) return;
    if (off < near0 - 4) { near0 = off; back = true; backAt = now; return; }
    if (!back || off < near0 + 24) return;
    if ((off - near0) / Math.max(16, now - backAt) < Math.max(.3, v0 * Math.pow(.998, now - homeAt) * 1.25)) return;
    clearTimeout(homing); homing = 0; back = false;
    var dir = d > 0 ? 1 : -1;
    if (cur + dir >= 0 && cur + dir <= END) step(dir);
    settle();
  }

  function update() {
    queued = false;
    if (!near) return;
    var o = into(); pace(o);
    if (!holds()) { show(Math.max(0, Math.min(1, o / run)) * len); return; }
    if (!inside(o)) {
      if (held) release();
      var side = o < 0 ? 0 : END;
      if (side !== cur || para < 0) put(side);
      return;
    }
    if (held && homing && !touching) {
      unseen(o);
      // Still running off after a moment: put it back at once, so it can't leave the story.
      if (homing && performance.now() - homeAt > 100 && Math.abs(into() - stop(cur)) > innerHeight * .5) move(stop(cur));
      return;
    }
    if (held && (touching || Math.abs(o - stop(cur)) <= 2)) return;
    if ((chain || performance.now() - lifted < 600) && !jump) { if (!held) hold(cur); settle(); return; }
    // A link, the scrollbar, a screen reader or find on page: go where it goes.
    if (held && lenis() && lenis().isScrolling === 'smooth' && !jump) return;
    var t = Math.max(0, Math.min(1, o / run)) * len, k = 0;
    clearTimeout(late); show(t);
    for (var i = 0; i <= END; i++) if (steps[i].from <= t) k = i;
    if (o >= end - 1) k = END;
    cur = k; held = !jump; mark();
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(update); } }

  // At rest: a stage left a little out of place is drawn in, the magnet's other half.
  function rest() {
    clearTimeout(idle);
    idle = setTimeout(function () {
      if (touching || !holds()) return;
      var o = into(), reach = innerHeight * .1, was = chain && !jump;
      jump = false;
      // A phone busy drawing can pause its scroll events, so a swipe counts a little longer.
      if (performance.now() - lifted > 2500) chain = false;
      if (was && o < -1 && o > -reach) move(0, true);
      else if (was && o > end + 1 && o < end + reach) move(end, true);
      else if (held) settle(); else ask();
    }, 180);
  }

  /* ----------------------------------------------------------------- touch */
  var g = null; // the swipe in hand, when it began on a held step
  function over() { return PULL * innerHeight; }
  addEventListener('touchstart', function (e) {
    touching = true; jump = false; g = null;
    clearTimeout(homing); homing = 0;
    if (!held || e.touches.length > 1 || !stage.contains(e.target) || (window.visualViewport && visualViewport.scale > 1.01)) { chain = true; return; }
    var p = e.touches[0];
    g = { x: p.clientX, y: p.clientY, lock: null, done: false, pts: [[e.timeStamp, p.clientY]] };
  }, { passive: true });
  stage.addEventListener('touchmove', function (e) {
    if (!g) return;
    if (e.touches.length > 1) { g = null; tug(0); return; }
    var p = e.touches[0], d = g.y - p.clientY;
    g.pts.push([e.timeStamp, p.clientY]); if (g.pts.length > 12) g.pts.shift();
    if (g.lock === null) {
      if (Math.abs(d) < 2) return;
      if (Math.abs(p.clientX - g.x) > Math.abs(d) * 1.5) { g = null; chain = true; return; }
      g.lock = !((d < 0 && cur === 0) || (d > 0 && cur === END)); // out at either end: the page scrolls as usual
    }
    if (!g.lock) { chain = true; return; }
    if (e.cancelable) e.preventDefault(); else chain = true;
    if (g.done) return;
    if (Math.abs(d) >= over()) { g.done = true; step(d > 0 ? 1 : -1); } else tug(d / over());
  }, { passive: false });
  function lift(e) {
    touching = e.touches.length > 0; lifted = performance.now();
    if (g && g.lock && !g.done && e.type === 'touchend') {
      var y = e.changedTouches[0].clientY, d = g.y - y, now = e.timeStamp, v = 0;
      for (var i = 0; i < g.pts.length; i++) if (now - g.pts[i][0] < 110) { v = (g.pts[i][1] - y) / Math.max(8, now - g.pts[i][0]); break; }
      // A quick flick counts for more than its length, as it does in any scroll.
      if (Math.abs(d) > 10 && d * v >= 0 && Math.abs(d + v * 140) >= over()) step(d > 0 ? 1 : -1);
    }
    if (!touching) { g = null; tug(0); ask(); rest(); }
  }
  addEventListener('touchend', lift, { passive: true });
  addEventListener('touchcancel', lift, { passive: true });

  /* ------------------------------------------------- wheel, trackpad, keys */
  var WAIT = 620; // ms a photo stays at least when a wheel keeps turning
  var w = { sum: 0, dir: 0, time: 0, spent: false, seen: [], off: 0 };
  // Is a new push coming in, or is this the glide of the last one running out?
  function pushing(now) {
    var s = w.seen, n = s.length, sum = function (a, b) { var x = 0; for (var i = a; i < b; i++) x += s[i]; return x; };
    if (n < 6 || now - stepped < 250) return false;
    var newer = sum(n - 3, n), older = sum(n - 6, n - 3);
    return (newer > older * 1.6 && newer > 60) || (now - stepped > WAIT && newer >= older * .97 && newer > 36);
  }
  // Returns true when the story used the turn of the wheel and the page should not.
  function wheel(dy) {
    if (!dy || !holds() || !near) return false;
    var now = performance.now(), dir = dy > 0 ? 1 : -1, o = into(), l = lenis();
    var gap = now - w.time, anew = gap > 180 || dir !== w.dir;
    w.time = now;
    if (anew) { w.seen = []; w.spent = false; if (gap > 1200 || dir !== w.dir) w.sum = 0; }
    w.dir = dir;
    w.seen.push(Math.abs(dy)); if (w.seen.length > 6) w.seen.shift();
    jump = false;
    if (!inside(o)) {
      if (!l) { chain = w.spent = true; lifted = stepped = now; return false; }
      // On the way in: glide exactly onto the first (or last) step and stop there.
      var to = l.targetScroll - scrollY + o + dy;
      if ((o < 0 && dir > 0 && to >= -1) || (o > end && dir < 0 && to <= end + 1)) {
        w.spent = true; stepped = now;
        l.scrollTo(scrollY - o + (dir > 0 ? 0 : end), { lerp: .12, force: true });
        return true;
      }
      return false;
    }
    if (!held) hold(cur);
    if (w.spent && pushing(now)) { w.spent = false; w.sum = 0; }
    if (w.spent) return true;
    if ((dir < 0 && cur === 0) || (dir > 0 && cur === END)) { tug(0); return false; }
    w.sum += dy;
    clearTimeout(w.off);
    if (Math.abs(w.sum) >= PULL * 400) { w.sum = 0; w.spent = true; step(dir); }
    else { tug(w.sum / (PULL * 400)); w.off = setTimeout(function () { tug(0); }, 160); }
    return true;
  }
  window.__storyWheel = wheel; // js/smooth.js asks before it moves the page
  sec.addEventListener('wheel', function (e) {
    if (!lenis() && !e.ctrlKey && wheel(e.deltaY * (e.deltaMode ? 30 : 1)) && e.cancelable) e.preventDefault();
  }, { passive: false });

  addEventListener('keydown', function (e) {
    var dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!dir || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !holds()) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]' + (e.key === ' ' ? ', a, button, summary' : ''))) return;
    if (!held || !inside(into())) { chain = true; lifted = performance.now(); rest(); return; }
    if ((dir < 0 && cur === 0) || (dir > 0 && cur === END)) return;
    e.preventDefault();
    if (performance.now() - stepped > (e.repeat ? WAIT : 120)) step(dir);
  });

  /* ------------------------------------------------------------------ start */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href^="#"]')) { jump = true; chain = false; rest(); }
  }, true);
  measure(); update();
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; ask(); }, { rootMargin: '100% 0px' }).observe(sec);
  addEventListener('scroll', function () { ask(); rest(); }, { passive: true });
  function again() { var was = run + end; measure(); if (held && was !== run + end && !touching) move(stop(cur)); ask(); }
  addEventListener('resize', again);
  addEventListener('load', again);
})();
