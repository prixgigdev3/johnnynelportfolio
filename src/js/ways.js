/* Both ways: runs the live 3D typewriter and laptop (js/ways-scene.js).
   Nothing here loads until the section is about three screens away and the page
   is resting, and it only draws while the section is on screen and something on
   it is moving. The still pictures underneath are the same scene, so they stand
   in while it loads, and they stay if the device has no WebGL, is too slow or
   asks for less motion. No GSAP: the scroll engine's own progress drives it. */
(function () {
  const turn = document.getElementById('the-turn'), way = turn && turn.querySelector('.way'), canvas = way && way.querySelector('.way__gl');
  if (!canvas || !window.IntersectionObserver || !window.ResizeObserver || !window.DecompressionStream) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  const V = new URL(import.meta.url).search, at = (p) => new URL(p, import.meta.url).href + V;
  const small = () => innerWidth <= 860;

  // Heavy steps wait until the page has stood still for a moment, so no swipe is held up.
  let last = 0; addEventListener('scroll', () => { last = performance.now(); }, { passive: true });
  const calm = (ms = 350) => new Promise((go) => { const look = () => { const left = last + ms - performance.now(); if (left <= 0) requestAnimationFrame(() => go()); else setTimeout(look, left + 10); }; look(); });

  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    near.disconnect(); start().catch((e) => { quit(); console.warn('3D left out:', e && e.message); });
  }, { rootMargin: '300% 0px' });
  if (document.readyState === 'complete') near.observe(turn); else addEventListener('load', () => near.observe(turn));

  let dead = false, renderer = null;
  function quit() { dead = true; turn.classList.remove('is-3d'); if (renderer) { renderer.dispose(); renderer = null; } }

  const unpack = async (file) => { const r = await fetch(at('../assets/3d/' + file)); if (!r.ok) throw new Error(file + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
  const picture = async (file) => { const r = await fetch(at('../assets/3d/' + file)); if (!r.ok) throw new Error(file + ' ' + r.status); return createImageBitmap(await r.blob()); };

  async function start() {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return;
    const names = ['keys', 'kb', 'screen', 'page', 'floor'];
    const [THREE, { GLTFLoader }, { MeshoptDecoder }, { makeWays }, tw, lap, ...maps] = await Promise.all([
      import('../vendor/three/three.module.min.js'), import('../vendor/three/GLTFLoader.js'), import('../vendor/three/meshopt_decoder.js'), import('./ways-scene.js' + V),
      unpack('typewriter.bin'), unpack('laptop.bin'), ...names.map((n) => picture('ways-' + n + '.webp'))]);
    const read = (b) => new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(b, '', ok, no));
    await calm(); const twm = await read(tw); await calm(); const lapm = await read(lap); await calm();

    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
    const most = Math.min(8, renderer.capabilities.getMaxAnisotropy()), tex = {};
    names.forEach((n, i) => { const t = tex[n] = new THREE.Texture(maps[i]); t.flipY = false; t.anisotropy = most; if (i < 3) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; });
    for (const n of names) { await calm(120); renderer.initTexture(tex[n]); }
    await calm(); const ways = makeWays({ THREE, renderer, tw: twm, lap: lapm, tex, shadows: small() ? 1024 : 2048 });
    renderer.shadowMap.autoUpdate = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); quit(); });

    /* Size. The box is a fixed share of .way (css), so the stills and the live
       picture always line up. Sharpness steps down if a device can't keep up. */
    const steps = [2, 1.6, 1.25, 1]; let step = 0, w = 0, h = 0, redraw = true;
    function size(force) {
      const nw = canvas.clientWidth, nh = canvas.clientHeight; if (!nw || !nh || (!force && nw === w && nh === h)) return;
      w = nw; h = nh; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, steps[step])); renderer.setSize(w, h, false); ways.fit(w, h); redraw = true;
    }
    size(); new ResizeObserver(() => size()).observe(canvas);

    const target = () => {
      const r = turn.getBoundingClientRect(), vh = innerHeight;
      if (r.top > 0) return -.35 * Math.min(1, r.top / vh);
      return parseFloat(turn.style.getPropertyValue('--sc-p')) || 0;
    };
    let on = false, going = false, p = target(), was = 0, blink = -1, shade = -1, slow = 0, count = 0, born = 0, before = 0, held = 0, capped = false;
    function draw(now) {
      if (dead) return; if (!on) { going = false; return; }
      requestAnimationFrame(draw);
      const gap = was ? now - was : 16; was = now; const dt = Math.min(.05, gap / 1000), time = now / 1000, to = target();
      p += (to - p) * (1 - Math.exp(-dt * 13)); if (Math.abs(to - p) < .00008) p = to;
      const typing = p < .2 && ways.typing(dt), moving = ways.frame(p, dt, time) || p !== to || typing;
      const bl = p > .27 ? Math.floor((time % 1.1) / .6) : 0, turned = Math.min(p, .36);
      if (!moving && !redraw && bl === blink) return;
      if (typing || turned !== shade || redraw) renderer.shadowMap.needsUpdate = true;
      blink = bl; shade = turned; redraw = false; ways.render();
      // Too slow over half a second or so: less sharp, and in the end the stills.
      if (moving && gap < 250 && now - born > 1200) { slow += gap; if (++count >= 24) { judge(slow / count); slow = count = 0; } }
    }
    function judge(avg) {
      if (before) {
        // One step less sharp: if that gained nothing, the device sets its own pace (Low Power Mode does), so go back to sharp.
        if (avg > before * .88) { if (avg > 60) return quit(); step = held; capped = true; size(true); }
        before = 0;
      } else if (avg > 27 && !capped && step < steps.length - 1) {
        before = avg; held = step; do step++; while (step < steps.length - 1 && steps[step] >= (devicePixelRatio || 1)); size(true);
      } else if (avg > 60) quit();
    }
    const go = () => { if (on && !going && !dead) { going = true; was = 0; slow = count = 0; born = performance.now(); redraw = true; requestAnimationFrame(draw); } };

    // Build the shaders and draw once behind the still, then swap.
    ways.frame(p, .016, 0); await ways.ready(); await calm(); if (dead) return;
    renderer.shadowMap.needsUpdate = true; ways.frame(p = target(), .016, 0); ways.render();
    turn.classList.add('is-3d');
    new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '10% 0px' }).observe(turn);
  }
})();
