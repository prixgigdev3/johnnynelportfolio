/* The outcome cards, "See it working" (Johnny, Dec 26): "I want the animations to
   play on scroll, not just when it becomes visible". Each small screen plays its
   job as the card travels up the screen: it stops when the scrolling stops and
   rewinds on the way back. The page never holds. Only opacity and transform change.
   No GSAP. No script or reduced motion: every screen stands finished (html + css). */
const list = document.querySelector('[data-outcome]');
if (list && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  // Where the middle of a small screen is on the display as it starts and as it's finished.
  // The end sits where the next card's start is, so something moves all the way down.
  const START = .98, done = (c) => Math.min(.36, Math.max(.22, START - c.pitch / innerHeight));
  const FOLLOW = 18, FASTEST = 3; // stays right behind the finger; a quick flick still shows the job, in a third of a second
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const put = (el, o, t) => { el.style.opacity = o === 1 ? '' : o.toFixed(3); el.style.transform = t; };
  const n = (x) => x.toFixed(2);
  // u: how far this piece is, 0 to 1. e: the same, eased at both ends.
  const moves = {
    fade: (el, u) => put(el, u, ''),
    up: (el, u, e) => put(el, clamp(u * 1.6), `translate3d(0, ${n(24 * (1 - e))}px, 0)`),
    left: (el, u, e) => put(el, clamp(u * 1.6), `translate3d(${n(-44 * (1 - e))}px, 0, 0)`),
    right: (el, u, e) => put(el, clamp(u * 1.6), `translate3d(${n(56 * (1 - e))}px, 0, 0)`),
    pop: (el, u, e) => put(el, clamp(u * 2), `scale(${n(.3 + .7 * e + .16 * Math.sin(Math.PI * u))})`),
    chip: (el, u, e) => put(el, clamp(u * 2), `translate3d(${n(34 * (1 - e))}px, 0, 0) scale(${n(.6 + .4 * e + .08 * Math.sin(Math.PI * u))})`),
    drop: (el, u, e) => put(el, clamp(u * 2.2), `translate3d(0, ${n(-28 * (1 - e))}px, 0) scale(${n(.8 + .2 * e)})`),
    fill: (el, u, e) => put(el, 1, `translate3d(0, ${n(101 * (1 - e))}%, 0)`),
    wipe: (el, u, e) => { put(el, 1, `translate3d(${n(-101 * (1 - e))}%, 0, 0)`); put(el.firstElementChild, 1, `translate3d(${n(101 * (1 - e))}%, 0, 0)`); },
  };
  const cards = [...list.children].map((el) => ({ el, see: el.querySelector('.see'), mid: 0, pitch: 0, lag: 0, cur: 0,
    parts: [...el.querySelectorAll('[data-m]')].map((p) => { const [m, a, l] = p.dataset.m.split(' '); return { el: p, move: moves[m], a: +a, l: +l, was: -1 }; }) }));
  let on = false, going = false, was = 0;

  function lay(c) {
    c.parts.forEach((p) => {
      const u = clamp((c.cur - p.a) / p.l);
      if (u === p.was) return;
      p.was = u; p.move(p.el, u, u * u * (3 - 2 * u));
      if (u === 1) { p.el.style.transform = ''; if (p.move === moves.wipe) p.el.firstElementChild.style.transform = ''; }
    });
    c.el.classList.toggle('is-moving', c.cur > 0 && c.cur < 1);
  }
  function measure() {
    const l = list.getBoundingClientRect();
    cards.forEach((c) => { const r = c.see.getBoundingClientRect(); c.mid = r.top + r.height / 2 - l.top; c.pitch = c.el.offsetHeight + 18; c.lag = (r.left - l.left) / l.width * .2; }); // side by side: one after the other
  }
  function target(c, top) {
    const p = clamp((START - (top + c.mid) / innerHeight) / (START - done(c)));
    return clamp((p - c.lag) / (1 - c.lag));
  }
  function jump() { const top = list.getBoundingClientRect().top; cards.forEach((c) => { c.cur = target(c, top); lay(c); }); }
  function run(now) {
    if (!on) { going = false; return; }
    requestAnimationFrame(run);
    const top = list.getBoundingClientRect().top, dt = Math.min(.05, was ? (now - was) / 1000 : .016); was = now;
    cards.forEach((c) => {
      const to = target(c, top);
      if (c.cur === to) return;
      const step = (to - c.cur) * (1 - Math.exp(-dt * FOLLOW));
      c.cur += Math.sign(step) * Math.min(Math.abs(step), dt * FASTEST);
      if (Math.abs(to - c.cur) < .001) c.cur = to;
      lay(c);
    });
  }

  measure(); jump();
  new ResizeObserver(measure).observe(list);
  new IntersectionObserver((es) => {
    on = es[es.length - 1].isIntersecting;
    if (on && !going) { going = true; was = 0; requestAnimationFrame(run); }
    else if (!on) jump(); // out of sight: wait where the page is
  }).observe(list);
}
