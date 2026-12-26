/* The "big difference" line (Johnny picked "One becomes many", Dec 26).
   As the section scrolls up the screen, light runs from one AI tile down five
   lines, a spark on the tip of each, the five jobs switch on, and the second
   half of the sentence lights up. Scrolling back up undoes it. It scrolls with
   the page and never holds the screen, and a quick flick still plays it out
   rather than skipping it. Only transform and opacity change. No GSAP.
   No script or reduced motion: the finished picture (css). */
const sec = document.querySelector('[data-fan]');
if (sec && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const $ = (q) => sec.querySelector(q), all = (q) => [...sec.querySelectorAll(q)];
  const wipe = $('.fan__wipe'), inner = $('.fan__in'), sparkBox = $('.fan__sparks'), sparks = [...sparkBox.children];
  const lit = all('.fan__lit'), icons = all('.fan__job svg'), glow = $('.fan__glow'), end = $('.verdict__end');
  const START = .84, DONE = .48; // where the middle of the section is on the screen as it starts and as it's finished
  const FASTEST = 1.25; // the whole thing never plays in less than 0.8 s
  const X = [45, 123, 201, 279, 357];
  const clamp = (x) => Math.min(1, Math.max(0, x)), soft = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  let u = 1, on = false, going = false, cur = 0, was = 0;

  const measure = () => { u = wipe.offsetWidth / 402; lay(cur); };
  function target() {
    const r = sec.getBoundingClientRect();
    return clamp((START - (r.top + r.height / 2) / innerHeight) / (START - DONE));
  }

  function lay(p) {
    // One point along the curves (the same bezier as the lines in the html).
    const t = soft(.08, .64, p), s = 1 - t, y = 174 * s * s * t + 114 * s * t * t + 104 * t * t * t, h = y / 104;
    wipe.style.transform = `translate3d(0, ${((h - 1) * 100).toFixed(3)}%, 0)`;
    inner.style.transform = `translate3d(0, ${((1 - h) * 100).toFixed(3)}%, 0)`;
    sparkBox.style.opacity = (soft(0, .04, t) * (1 - soft(.93, 1, t))).toFixed(3);
    sparks.forEach((el, i) => { el.style.transform = `translate3d(${((201 * (s * s * s + 3 * s * s * t) + X[i] * (3 * s * t * t + t * t * t)) * u).toFixed(2)}px, ${(y * u).toFixed(2)}px, 0)`; });
    lit.forEach((el, i) => { const o = soft(.58 + Math.abs(i - 2) * .045, .7 + Math.abs(i - 2) * .045, p); el.style.opacity = o.toFixed(3); icons[i].style.opacity = (.5 + .5 * o).toFixed(3); });
    glow.style.opacity = soft(.5, .95, p).toFixed(3);
    end.style.opacity = (.3 + .7 * soft(.66, .95, p)).toFixed(3);
  }

  function run(now) {
    if (!on) { going = false; return; }
    requestAnimationFrame(run);
    const to = target(), dt = Math.min(.05, was ? (now - was) / 1000 : .016); was = now;
    if (cur === to) return;
    const step = (to - cur) * (1 - Math.exp(-dt * 14));
    cur += Math.sign(step) * Math.min(Math.abs(step), dt * FASTEST);
    if (Math.abs(to - cur) < .0008) cur = to;
    lay(cur);
  }

  sec.classList.add('is-live');
  measure();
  new ResizeObserver(measure).observe(wipe);
  new IntersectionObserver((es) => {
    on = es[es.length - 1].isIntersecting;
    if (on && !going) { going = true; was = 0; requestAnimationFrame(run); }
    else if (!on) { cur = target(); lay(cur); } // out of sight: wait where the page is
  }).observe(sec);
}
