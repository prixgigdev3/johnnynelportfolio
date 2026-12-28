/* Both ways: runs the live 3D typewriter and laptop (js/ways-scene.js).
   The files load from about six screens away, the heavy steps wait for the page
   to rest, and nobody who gets here first waits for that: close by, they go
   ahead. It only draws while the section is on screen and something on it is
   moving. The still pictures underneath are the same scene, so they stand in
   while it loads, and they stay if the device has no WebGL or asks for less
   motion. An iPhone can take the graphics away at any time (another app, short
   of memory); then the stills step in and the scene is built again on a new
   canvas. No GSAP: the scroll engine's own progress drives it. */
(function () {
  const turn = document.getElementById('the-turn'), way = turn && turn.querySelector('.way');
  let canvas = way && way.querySelector('.way__gl');
  if (!canvas || !window.IntersectionObserver || !window.ResizeObserver || !window.DecompressionStream) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  const V = new URL(import.meta.url).search, at = (p) => new URL(p, import.meta.url).href + V;
  const small = () => innerWidth <= 860;

  // Heavy steps wait until the page has stood still for a moment, so no swipe is held up. Within a screen or so of the section there is no time for that.
  let last = 0, close = false; addEventListener('scroll', () => { last = performance.now(); }, { passive: true });
  const calm = (ms = 350) => new Promise((go) => { const look = () => { const left = close ? 0 : last + ms - performance.now(); if (left <= 0) requestAnimationFrame(() => go()); else setTimeout(look, Math.min(left + 10, 120)); }; look(); });

  // One live scene at a time. tries: how often it was built on this visit; a scene that ran well for a while clears it.
  let live = null, busy = false, around = false, off = false, tries = 0;
  const wake = () => { if (around && !busy && !live && !off && tries < 5 && !document.hidden) { busy = true; tries++; start().catch((e) => { stop(); console.warn('3D left out:', e && e.message); }).finally(() => { busy = false; if (!live) setTimeout(wake, 600 * tries); }); } };
  const seen = (margin, then) => new IntersectionObserver((es) => then(es[es.length - 1].isIntersecting), { rootMargin: margin }).observe(turn);
  const watch = () => { seen('120% 0px', (is) => { close = is; }); seen('600% 0px', (is) => { around = is; wake(); }); };
  if (document.readyState === 'complete') watch(); else addEventListener('load', watch);
  const back = () => { if (live && live.gone()) stop(); tries = Math.min(tries, 2); wake(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(back, 250); }); addEventListener('pageshow', back);

  // Back to the stills. The canvas is swapped for a new one, since one that lost its graphics may never get them back.
  function stop(forGood) {
    turn.classList.remove('is-3d'); const was = live; live = null; if (forGood) off = true; if (was) was.end();
    const fresh = canvas.cloneNode(false); canvas.replaceWith(fresh); canvas = fresh;
  }

  const file = async (name) => { const r = await fetch(at('../assets/3d/' + name), window.AbortSignal && AbortSignal.timeout ? { signal: AbortSignal.timeout(25000) } : {}); if (!r.ok) throw new Error(name + ' ' + r.status); return r; };
  const unpack = async (name) => new Response((await file(name)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const picture = async (name) => createImageBitmap(await (await file(name)).blob());

  async function start() {
    const names = ['keys', 'kb', 'wall', 'type', 'page', 'floor'];
    const [THREE, { GLTFLoader }, { MeshoptDecoder }, { makeWays }, tw, lap, ...maps] = await Promise.all([
      import('../vendor/three/three.module.min.js?v=3d4d43da41'), import('../vendor/three/GLTFLoader.js?v=3d4d43da41'), import('../vendor/three/meshopt_decoder.js?v=3d4d43da41'), import('./ways-scene.js' + V),
      unpack('typewriter.bin'), unpack('laptop.bin'), ...names.map((n) => picture('ways-' + n + '.webp'))]);
    const read = (b) => new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(b, '', ok, no));
    await calm(); const twm = await read(tw); await calm(); const lapm = await read(lap); await calm();

    const cv = canvas, gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) { if (tries > 1) off = true; throw new Error('no WebGL 2'); }
    const renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, antialias: true, alpha: true }), eyes = [];
    let dead = false;
    const me = live = { gone: () => gl.isContextLost(), end() { dead = true; eyes.forEach((o) => o.disconnect()); renderer.dispose(); const x = !gl.isContextLost() && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (live === me) { stop(); setTimeout(wake, 500); } });
    const most = Math.min(8, renderer.capabilities.getMaxAnisotropy()), tex = {};
    names.forEach((n, i) => { const t = tex[n] = new THREE.Texture(maps[i]); t.flipY = false; t.anisotropy = most; if (i < 2) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; });
    for (const n of names) { await calm(120); renderer.initTexture(tex[n]); }
    await calm(); const ways = makeWays({ THREE, renderer, tw: twm, lap: lapm, tex, shadows: small() ? 1024 : 2048 });
    renderer.shadowMap.autoUpdate = false;

    /* Size. The box is a fixed share of .way (css), so the stills and the live
       picture always line up. Sharpness steps down if a device can't keep up. */
    const steps = [3, 2.4, 2, 1.6, 1.25, 1]; let step = 0, w = 0, h = 0, redraw = true;
    function size(force) {
      const nw = cv.clientWidth, nh = cv.clientHeight; if (!nw || !nh || (!force && nw === w && nh === h)) return;
      w = nw; h = nh; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, steps[step])); renderer.setSize(w, h, false); ways.fit(w, h); redraw = true;
    }
    size(); eyes.push(new ResizeObserver(() => size())); eyes[0].observe(cv);

    const target = () => {
      const r = turn.getBoundingClientRect(), vh = innerHeight;
      if (r.top > 0) return -.35 * Math.min(1, r.top / vh);
      return parseFloat(turn.style.getPropertyValue('--sc-p')) || 0;
    };
    let now0 = 0, on = false, going = false, p = target(), was = 0, shade = -1, slow = 0, count = 0, born = 0, before = 0, held = 0, capped = false, bad = 0;
    function draw(now) {
      if (dead) return; if (!on) { going = false; return; }
      requestAnimationFrame(draw);
      const gap = was ? now - was : 16; was = now; const dt = Math.min(.05, gap / 1000), to = target();
      p += (to - p) * (1 - Math.exp(-dt * 13)); if (Math.abs(to - p) < .00008) p = to;
      const typing = p < .2 && ways.typing(dt), moving = ways.frame(p, dt) || p !== to || typing;
      const turned = Math.min(p, .36);
      if (!moving && !redraw) return;
      if (typing || turned !== shade || redraw) renderer.shadowMap.needsUpdate = true;
      shade = turned; redraw = false; ways.render();
      // Too slow over half a second or so: less sharp, and in the end the stills.
      if (moving && gap < 250 && now - born > 1200) { slow += gap; if (++count >= 24) { judge(slow / count); slow = count = 0; } }
    }
    function judge(avg) {
      if (avg < 60 && now0 && performance.now() - now0 > 20000) tries = 0;
      if (before) {
        // One step less sharp: if that gained nothing, the device sets its own pace (Low Power Mode does), so go back to sharp.
        if (avg > before * .88 && avg < 45) { step = held; capped = true; size(true); }
        before = 0;
      } else if (avg > 27 && !capped && step < steps.length - 1) {
        before = avg; held = step; do step++; while (step < steps.length - 1 && steps[step] >= (devicePixelRatio || 1)); size(true);
      } else if (avg > 160) { if (++bad > 2) stop(true); } else bad = 0;
    }
    const go = () => { if (on && !going && !dead) { going = true; was = 0; slow = count = 0; born = performance.now(); redraw = true; requestAnimationFrame(draw); } };

    // Build the shaders and draw once behind the still, then swap.
    ways.frame(p, .016); await Promise.race([ways.ready(), new Promise((go) => setTimeout(go, 8000))]); await calm(); if (dead) throw new Error('graphics lost while building');
    renderer.shadowMap.needsUpdate = true; ways.frame(p = target(), .016); ways.render();
    if (gl.isContextLost()) throw new Error('graphics lost while building');
    now0 = performance.now(); turn.classList.add('is-3d');
    const eye = new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '10% 0px' }); eyes.push(eye); eye.observe(turn);
  }
})();
