/* The white panel at the foot of the page trails the scroll, as on Samsoe's:
   scroll down quickly and it drops a little behind, showing black under
   Johnny's feet, then eases back up to meet him. It never rises over him.
   GSAP on a plain element only; the built animations are not touched. */
(function () {
  var g = window.gsap, ST = window.ScrollTrigger;
  var card = document.querySelector('.close__card');
  var sec = document.querySelector('.close');
  if (!g || !ST || !card || !sec) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  g.registerPlugin(ST);
  var toY = g.quickTo(card, 'y', { duration: 0.6, ease: 'power3.out' });
  var lag = 0, max = 150;
  ST.create({
    trigger: sec, start: 'top bottom', end: 'bottom bottom',
    onUpdate: function (st) {
      var v = st.getVelocity();
      var want = Math.min(max, Math.max(0, v * 0.06));
      if (want > lag) { lag = want; toY(lag); }
    }
  });
  g.ticker.add(function () {
    if (lag > 0.5) { lag *= 0.9; toY(lag); }
    else if (lag) { lag = 0; toY(0); }
  });
})();
