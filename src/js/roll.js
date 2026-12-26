/* The "big difference" line (Johnny picked "The words roll", Dec 26).
   The sentence, at the size of every other section heading, is wrapped around a
   drum that turns with the scroll: the line in
   the middle is full size, the ones above and below lean away and fade. Each
   line slows a little as it reaches the middle, and the orange end of the
   sentence comes to rest before the page moves on. Only transform and opacity
   change, so the phone never has to draw the words again. No GSAP.
   No script or reduced motion: one still sentence (css). */
const sec = document.querySelector('[data-roll]');
if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const stage = sec.querySelector('.verdict__stage'), box = sec.querySelector('.verdict__line'), lines = [...box.children];
  const STEP = 14 * Math.PI / 180, RADIUS = 5; // the drum, in letter heights
  const COMING = -.5, FIRST = 0, LAST = lines.length - 2; // which line is in the middle: on the way in, as the stage locks, at rest
  const REST = .9; // after this share of the hold nothing turns
  const ease = (x) => x * x * (3 - 2 * x), clamp = (x) => Math.min(1, Math.max(0, x));
  let size = 0, vh = 1, lock = 0, hold = 1, on = false, going = false, cur = null, was = 0;

  function measure() { size = parseFloat(getComputedStyle(box).fontSize) || 64; vh = innerHeight; lock = parseFloat(getComputedStyle(stage).top) || 0; hold = Math.max(1, sec.offsetHeight - stage.offsetHeight); if (cur !== null) lay(cur); }

  // Which line belongs in the middle at this scroll position.
  function target() {
    const past = lock - sec.getBoundingClientRect().top;
    if (past < 0) return COMING + (FIRST - COMING) * clamp(1 + past / Math.max(1, vh - lock));
    const n = LAST - FIRST, x = clamp(past / hold / REST) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i;
    return FIRST + i + f * .55 + ease(f) * .45;
  }

  function lay(at) {
    lines.forEach((el, i) => {
      const a = (i - at) * STEP, c = Math.cos(a), seen = Math.abs(a) < 1.45;
      if (seen !== el.seen) { el.seen = seen; el.style.visibility = seen ? '' : 'hidden'; }
      if (!seen) return;
      el.style.transform = `translate3d(-50%, ${(Math.sin(a) * RADIUS * size).toFixed(2)}px, 0) scale(${(.86 + .14 * c).toFixed(4)}, ${c.toFixed(4)})`;
      el.style.opacity = Math.pow(c, 2.1).toFixed(3);
    });
  }

  function turn(now) {
    if (!on) { going = false; return; }
    requestAnimationFrame(turn);
    const to = target(), dt = Math.min(.05, was ? (now - was) / 1000 : .016); was = now;
    if (cur === to) return;
    cur += (to - cur) * (1 - Math.exp(-dt * 16));
    if (Math.abs(to - cur) < .0008) cur = to;
    lay(cur);
  }

  sec.classList.add('is-rolling');
  measure(); cur = target(); lay(cur);
  new ResizeObserver(measure).observe(sec); addEventListener('resize', measure, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  new IntersectionObserver((es) => {
    on = es[es.length - 1].isIntersecting;
    if (on && !going) { going = true; was = 0; cur = target(); lay(cur); requestAnimationFrame(turn); }
  }, { rootMargin: '25% 0px' }).observe(sec);
}
