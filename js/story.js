/* How I got here: six slides that change as you scroll.
   The section is tall and its stage is sticky, so the phone does the scrolling
   and nothing here follows the finger. The scroll only decides which paragraph
   and which photo is next; the photo then drops, and the words change, as short
   transitions the phone runs on its own. (Before Dec 25 every photo and line was
   moved a little on every step of the scroll, which is heavy work in Safari.)
   data-at on a paragraph or photo is where it comes in, in screens of scroll. */
(function () {
  var sec = document.querySelector('[data-story]');
  if (!sec) return;
  var track = sec.querySelector('.story__track'), stage = sec.querySelector('.story__stage');
  var all = function (q, el) { return [].slice.call((el || sec).querySelectorAll(q)); };
  var at = function (el) { return parseFloat(el.getAttribute('data-at')); };
  var slides = all('.story__ch'), paras = all('.story__p'), prints = all('.print');
  var pAt = paras.map(at), cAt = prints.map(at);
  var slideOf = paras.map(function (p) { return slides.indexOf(p.closest('.story__ch')); });
  var fresh = prints.findIndex(function (p) { return p.classList.contains('print--now'); });
  var KEEP = 4; // how many photos stay on the pile
  document.documentElement.classList.add('js-story');

  var len = parseFloat(getComputedStyle(track).getPropertyValue('--len')) || 12, run = 1;
  function measure() { run = Math.max(1, track.offsetHeight - stage.offsetHeight); }

  var para = -1, landed = -1, queued = false, near = true;
  function last(list, t) { var n = -1; for (var i = 0; i < list.length; i++) if (list[i] <= t) n = i; return n; }
  function ready(i) {
    var img = prints[i] && prints[i].querySelector('img');
    if (!img || img.__ready) return;
    img.__ready = true; img.loading = 'eager';
    if (img.decode) img.decode().catch(function () { img.__ready = false; });
  }
  function update() {
    queued = false;
    if (!near) return;
    var t = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / run)) * len;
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
  function ask() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  measure(); update();
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; ask(); }, { rootMargin: '100% 0px' }).observe(sec);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', function () { measure(); ask(); });
  addEventListener('load', function () { measure(); ask(); });
})();
