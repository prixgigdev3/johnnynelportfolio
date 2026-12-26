/* The hero: the glasses come down from the name onto the face as you scroll.
   Every part that moves is a layer of its own and this script only changes where
   a layer is and how strongly it shows. Only the orange name inside the lenses is
   drawn as it moves, in a box the size of the lenses, and it stops once they are
   past the name. (Until Dec 26 it was drawn at the size of the whole screen on
   every step, to the end, and Safari stuttered where the glasses move fastest.)
   The still state, glasses up on the name, is in site.css. No GSAP. */
(function () {
  var sec = document.querySelector('.cover');
  if (!sec || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var q = function (s) { return sec.querySelector(s); };
  var stage = q('[data-sc-stage]'), plate = q('.plate--front'), name = q('.cover__name');
  var bg = q('.cover__bg'), glow = q('.cover__glow'), body = q('.cover__body');
  var lens = q('.lens'), word = q('.lens .cover__name'), shadow = q('.cover__shadow'), glasses = q('.cover__glasses');

  var DOWN = .72;  // the share of the hold after which the glasses sit on the face
  var TILT = -6;   // degrees, up on the name
  var top = 0, travel = 1, S = 1, lift = 0, clear = 2;

  /* The hold is as long as the section minus the stage, not minus the window: the
     window grows when Safari folds its bar away, and the glasses would jump. */
  function measure() {
    var a = stage.getBoundingClientRect(), n = name.getBoundingClientRect(), nameTop = n.top - a.top;
    top = sec.getBoundingClientRect().top + scrollY;
    travel = Math.max(1, sec.offsetHeight - a.height);
    S = plate.offsetHeight;
    var foot = plate.getBoundingClientRect().bottom - a.top;
    lift = foot - .606 * S - (nameTop + .48 * n.height);              // --lift in site.css
    clear = (foot - .69 * S - (nameTop + 1.15 * n.height)) / lift;      // under this the lenses are below the name
  }

  var g = -1, to = 1, drawn = -1, was = 0, going = false;
  function draw() {
    if (g === drawn) return;
    drawn = g;
    var e = g * g * (3 - 2 * g), y = (e * lift).toFixed(2), r = (e * TILT).toFixed(3);
    var up = 'translate3d(0,-' + y + 'px,0) rotate(' + r + 'deg)';
    glasses.style.transform = shadow.style.transform = lens.style.transform = up;
    shadow.style.opacity = (e * .45).toFixed(3);
    // The name stays put while the lenses pass over it. 2D on purpose: a layer of its own inside the masked one is not safe in every engine.
    if (e >= clear) word.style.transform = 'rotate(' + (-r) + 'deg) translate(0,' + y + 'px)';
    lens.style.opacity = e < clear ? 0 : Math.min(1, g * 5).toFixed(3);
    body.style.transform = 'translate3d(0,' + (e * .016 * S).toFixed(2) + 'px,0)';
    glow.style.opacity = (1 - e * .65).toFixed(3);
    bg.style.transform = 'scale(' + (1.02 + e * .05).toFixed(4) + ')';
    window.heroGlasses = e; if (window.heroSun) window.heroSun(e);     // the sun behind the number cards rises with them (js/sunrise.js)
  }
  /* A phone reports the scroll in uneven steps; the glasses follow it with a
     touch of weight (about a twentieth of a second), which evens them out. */
  function frame(now) {
    var dt = Math.min(.05, Math.max(.004, (now - was) / 1000)); was = now;
    g += (to - g) * (1 - Math.exp(-dt * 18));
    if (Math.abs(to - g) < .0006) g = to;
    draw();
    if (g !== to) requestAnimationFrame(frame); else going = false;
  }
  function read() { to = 1 - Math.min(1, Math.max(0, (scrollY - top) / travel / DOWN)); }
  function ask() { read(); if (!going && to !== g) { going = true; was = performance.now() - 16; requestAnimationFrame(frame); } }
  function fit() { measure(); read(); if (g < 0) g = to; drawn = -1; draw(); ask(); }

  fit();
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', fit);
  addEventListener('load', fit);
  // Safari can run this before the styles are in; the sizes then arrive a moment later.
  if (window.ResizeObserver) { var eye = new ResizeObserver(fit); [stage, plate, name].forEach(function (el) { eye.observe(el); }); }
})();
