/* Work with me: the logo that splits open.
   The Scale Autonomously mark is built as four glossy extruded petals. The
   stage pins while it turns into view; it opens and settles in the middle of
   four tiles, whose small pictures play with the scroll (Johnny, Dec 26:
   "Live tiles"), then it leaves with them and the community card comes in. No GSAP. No
   WebGL or reduced motion: the plain layout stays, every picture finished. */
import * as THREE from '../vendor/three/three.module.min.js?v=37ff684d1e';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js?v=37ff684d1e';

const clamp = (x) => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const small = () => innerWidth <= 900;
// The tiles scroll out and the community card, with the classroom on every device, comes in
// right behind them (Johnny, Dec 26: "Once you scroll out, it should go to the mock up section").
const OUT = [.795, .94];
const asset = (p) => new URL('../' + p, import.meta.url).href;

function stage({ length = 600, setup, resize, frame }) {
  const sec = document.querySelector('.c3'), st = sec.querySelector('.c3__stage'), canvas = sec.querySelector('.c3__gl');
  const lede = sec.querySelector('.c3__head .lede'), ways = sec.querySelector('.bk__ways');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 200);
  const ctx = { THREE, renderer, scene, camera, sec, st, w: 1, h: 1, p: 0 };
  setup(ctx);
  function size() {
    // The phone's address bar sliding away fires resize too; the stage keeps its size, so nothing to do.
    if (ctx.w === st.clientWidth && ctx.h === st.clientHeight) return;
    ctx.w = st.clientWidth; ctx.h = st.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 1.75));
    renderer.setSize(ctx.w, ctx.h, false);
    camera.aspect = ctx.w / ctx.h; camera.updateProjectionMatrix();
    if (resize) resize(ctx);
  }
  size(); addEventListener('resize', size);
  // No GSAP here (Johnny, Dec 23: GSAP never drives a built animation). The
  // section is tall and the stage is sticky, like the other scroll acts, and
  // progress is read straight from where the section sits.
  const span = () => (small() ? length * .85 : length) / 100;
  const fitHeight = () => { sec.style.height = `calc(100svh * ${1 + span()})`; };
  fitHeight(); addEventListener('resize', fitHeight);
  const read = () => { const r = sec.getBoundingClientRect(), run = r.height - innerHeight; return run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0; };
  const was = {};
  let target = 0, shown = 0, visible = false, warmFrames = 0;
  const t0 = performance.now();
  // The project matrix helper: world point -> px inside the stage.
  const v = new THREE.Vector3();
  ctx.toScreen = (p3) => { v.copy(p3).project(camera); return { x: (v.x + 1) / 2 * ctx.w, y: (1 - v.y) / 2 * ctx.h, z: v.z }; };
  function loop(now) {
    target = read();
    shown += (target - shown) * 0.2;
    if (Math.abs(target - shown) < .0003) shown = target; // arrive, so nothing is redrawn once the scroll has stopped
    const p = ctx.p = shown, time = (now - t0) / 1000;
    const gone = seg(p, .06, .146), wy = seg(p, OUT[0], OUT[1]);
    if (gone !== was.gone) {
      was.gone = gone; lede.style.opacity = 1 - gone; lede.style.transform = `translateY(${-12 * gone}px)`;
      // Hidden, not only see-through: Safari left a faint ghost of the words behind.
      lede.style.visibility = gone < 1 ? 'visible' : 'hidden';
    }
    if (wy !== was.wy) {
      const up = 1 - Math.pow(1 - wy, 1.6); // it comes up with the scroll, over the tiles, and slows as it arrives
      was.wy = wy; ways.style.opacity = wy > .001 ? 1 : 0; ways.style.visibility = wy > .001 ? 'visible' : 'hidden';
      ways.style.transform = `translate3d(-50%, ${((1 - up) * ctx.h * .82).toFixed(1)}px, 0)`;
      ways.style.setProperty('--wy', up.toFixed(3));
    }
    frame(p, time, ctx);
    renderer.render(scene, camera);
    if (visible && window.glassLive) window.glassLive(canvas); // the glass tiles bend it as it passes (js/glass.js)
    if (visible || warmFrames-- > 0) requestAnimationFrame(loop);
  }
  new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting; if (on && !visible) { visible = true; requestAnimationFrame(loop); } visible = on; }, { rootMargin: '15% 0px' }).observe(sec);
  // Build the shaders and draw one frame while the page is idle, long before
  // the section arrives, so scrolling into it never stalls on the first frame.
  const warm = () => { const go = () => { if (!visible) { warmFrames = 4; requestAnimationFrame(loop); } };
    renderer.compileAsync ? renderer.compileAsync(scene, camera).then(go, go) : go(); };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  if (document.readyState === 'complete') idle(warm); else addEventListener('load', () => idle(warm));
  return ctx;
}

// A soft round sprite for glowing points.
function glowTex(THREE_, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(.25, inner.replace(/[\d.]+\)$/, '.6)')); gr.addColorStop(1, outer);
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE_.CanvasTexture(c); t.colorSpace = THREE_.SRGBColorSpace; return t;
}

function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

const ok = document.querySelector('#work-with-me.c3')
  && !matchMedia('(prefers-reduced-motion: reduce)').matches
  && (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
if (ok) { document.documentElement.classList.add('js-c3'); run(); }

function run() {
function petalShape() {
  // Rounded triangle: wide end out, rounded point toward the centre.
  const P = [[-0.52, 0.95], [0.52, 0.95], [0, 0]], R = [0.4, 0.4, 0.22];
  const s = new THREE.Shape();
  const corner = (i) => {
    const p = P[i], a = P[(i + 2) % 3], b = P[(i + 1) % 3], r = R[i];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    return { p, s0: [p[0] + (a[0] - p[0]) / da * r, p[1] + (a[1] - p[1]) / da * r], s1: [p[0] + (b[0] - p[0]) / db * r, p[1] + (b[1] - p[1]) / db * r] };
  };
  const cs = [0, 1, 2].map(corner);
  s.moveTo(...cs[0].s1);
  for (let k = 1; k <= 3; k++) { const c = cs[k % 3]; s.lineTo(...c.s0); s.quadraticCurveTo(c.p[0], c.p[1], ...c.s1); }
  return s;
}

stage({ length: 525, setup(ctx) {
  const { scene } = ctx;
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xfff1e0, 1.6); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x3a9cf0, 3.2); rim.position.set(-6, 2, -5); scene.add(rim);
  const fill = new THREE.PointLight(0xff8a1f, 6, 20, 1.5); fill.position.set(0, -2, 4); scene.add(fill);
  const geo = new THREE.ExtrudeGeometry(petalShape(), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 8, curveSegments: 24 });
  geo.translate(0, 0.23, -0.17);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xff3a00, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.05,
    sheen: 0.15, sheenColor: new THREE.Color(0xff8a1f), transmission: small() ? 0 : 0.08, /* phones skip the extra see-through pass: it draws the scene twice for a sheen too faint to see */ thickness: 0.8, attenuationColor: new THREE.Color(0xff5a00), attenuationDistance: 0.6, iridescence: 0.15 });
  const logo = new THREE.Group(); scene.add(logo);
  const petals = [0, 1, 2, 3].map((i) => {
    const hold = new THREE.Group(); hold.rotation.z = -i * Math.PI / 2;
    const m = new THREE.Mesh(geo, mat); hold.add(m); logo.add(hold);
    return { hold, m };
  });
  // A dark glass disc behind, so the mark has something to sit on.
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.1, 96), new THREE.MeshPhysicalMaterial({ color: 0x0a1a3a, roughness: 0.25, metalness: 0.3, transparent: true, opacity: 0.55 }));
  disc.position.z = -0.6; logo.add(disc);
  // The words under the heading are long (Johnny's invitation, Dec 26), so the mark
  // waits in the room below them and rises to its place as they fade.
  const words = ctx.sec.querySelector('.c3__head .lede'), head = ctx.sec.querySelector('.c3__head');
  const k = ctx.k = { logo, petals, disc, tiles: tiles(ctx.sec.querySelector('.c3__over')), foot: 0 };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (ctx.fit) ctx.fit(); }); // the site's own letters are a little wider
  const foot = () => { k.foot = head.offsetTop + words.offsetTop + words.offsetHeight; };
  foot(); if (window.ResizeObserver) new ResizeObserver(foot).observe(words);
}, resize(ctx) {
  const k = ctx.k, h2 = ctx.sec.querySelector('.c3__head .h2'); if (!k) return;
  (ctx.fit = () => k.tiles.fit(h2.offsetTop + h2.offsetHeight + h2.offsetParent.offsetTop))();
}, frame(p, time, ctx) {
  const { logo, petals, disc, tiles: T } = ctx.k, cam = ctx.camera, sm = small();
  // 0-.24 turn in, .21-.35 open between the tiles, .3-.775 the pictures play, then OUT: the tiles go and the card comes.
  const into = ease(seg(p, 0, .24)), open = ease(seg(p, .207, .354)), away = seg(p, OUT[0], lerp(...OUT, .6));
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const fit = Math.max(9, 3.6 / (2 * t * cam.aspect));
  const pulled = ease(seg(p, .207, .354)); // the camera pulls back as it opens
  const camZ = fit + pulled * (sm ? 3 : 2.6);
  cam.position.set(0, 0, camZ); cam.lookAt(0, 0, 0);
  // It leaves with the tiles and doesn't come back: the community card is next (Johnny, Dec 26).
  const visH = 2 * camZ * t, unit = ctx.h / visH;
  // Open, it fills the round place where the four tiles meet.
  const midY = (.5 - T.y / ctx.h) * visH, openS = Math.max(.02, T.r * .58 / unit);
  const baseY = midY * pulled - (1 - into) * .6 - .15 * (1 - pulled);
  const wait = 1 - ease(seg(p, .098, .232)), pad = 22, half = .74 * ctx.h / visH; // half: the mark's own half height at its first size, in px
  const free = Math.max(0, ctx.h - pad - ctx.k.foot - pad), fits = Math.max(.3, Math.min(1, free / (2 * half)));
  const below = (.5 - (ctx.k.foot + pad + Math.max(free, 0) / 2) / ctx.h) * visH, own = baseY + away * T.lift / unit;
  logo.position.y = lerp(own, Math.min(own, below), wait * (1 - open));
  logo.scale.setScalar(lerp(1, fits, wait * (1 - open)) * lerp(.55, 1, into) * lerp(1, openS, open));
  logo.rotation.set(lerp(.9, 0, into) + Math.sin(time * .5) * .05, lerp(-2.2, 0, into) + open * Math.sin(time * .4) * .16, lerp(.6, 0, into));
  petals.forEach(({ m }, i) => {
    m.position.y = open * .17;
    // A small sway only: tilted further, a flat face mirrors the lamp and goes white.
    m.rotation.x = open * .1 * Math.sin(time * .7 + i * 1.6);
    m.rotation.y = open * .1 * Math.cos(time * .7 + i * 1.6);
  });
  disc.material.opacity = .55 * (1 - open);
  ctx.renderer.domElement.style.opacity = (1 - away) * (T.bare ? 1 - open : 1);
  T.set(p);
} });
}

// The four tiles and their pictures. fit() measures them, set(p) draws them for
// how far the section is (0 to 1): nothing moves unless the page does. Only
// opacity and transform change, plus one small clip and one short path.
export function tiles(over) {
  const el = [...over.querySelectorAll('.c3__tile')], hub = over.querySelector('.c3__hub');
  const pic = el.map((e) => e.querySelector('.c3__pic')), txt = el.map((e) => e.querySelector('.c3__txt'));
  // Each word on its own, so it can light up as the scroll reaches it.
  const words = el.map((e) => { const say = e.querySelector('.c3__say'), out = [];
    [...say.childNodes].forEach((n) => { if (n.nodeType !== 3) { if (n.matches('.c3__by')) out.push(n); return; }
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) { f.append(w); return; } const s = document.createElement('span'); s.textContent = w; f.append(s); out.push(s); });
      n.replaceWith(f); });
    return out; });
  const covers = [...pic[0].querySelectorAll('img')], beat = pic[1].querySelector('.c3__beat'), head = pic[1].querySelector('i'), curve = beat.lastElementChild;
  const lit = pic[2].querySelector('.c3__lit'), dots = lit.getAttribute('d').match(/M[^M]+/g), num = el[2].querySelector('.c3__num [aria-hidden]'), full = num.textContent;
  const rings = [...pic[3].querySelectorAll('.c3__wave circle')], face = pic[3].querySelector('img');
  // How high the line is at each step across, read once from its own path.
  const N = 160, len = curve.getTotalLength(), up = new Float32Array(N + 1).fill(34);
  for (let i = 0; i <= 600; i++) { const q = curve.getPointAtLength(len * i / 600); up[Math.round((q.x - 2) / 116 * N)] = q.y; }
  const T = { y: 0, r: 0, lift: 0, bare: false, fit, set }, was = { tile: [], play: [] };
  let dx = 0, dy = 0, line = [0, 0];

  function fit(under) {
    over.style.setProperty('--top', under + (small() ? 18 : 28) + 'px');
    el.forEach((e) => e.classList.remove('no-pic')); over.classList.remove('is-bare');
    over.style.removeProperty('--foot'); pic[0].style.removeProperty('--cw');
    over.style.setProperty('--foot', Math.max(txt[2].offsetHeight, txt[3].offsetHeight) + 'px'); // both names on one line
    const c = getComputedStyle(pic[0]); dx = parseFloat(c.getPropertyValue('--dx')); dy = parseFloat(c.getPropertyValue('--dy'));
    // The covers keep clear of the words above them.
    const room = pic[0].offsetHeight - (small() ? 15 : 20) - 10 + 2 * dy, wide = covers[0].offsetWidth;
    if (room < wide * .513) pic[0].style.setProperty('--cw', Math.max(0, room / .513) + 'px');
    [room, pic[1].offsetHeight - 26, pic[2].offsetHeight - 17, pic[3].offsetHeight - 24].forEach((r, i) => el[i].classList.toggle('no-pic', r < 34));
    line = [beat.parentElement.offsetWidth, beat.parentElement.offsetHeight];
    T.y = over.offsetTop + over.offsetHeight / 2; T.r = hub.offsetWidth / 2; T.lift = over.offsetHeight * .03;
    // Too little room (a phone on its side, a very short screen): words only, and the mark steps back.
    T.bare = !T.r || txt[1].offsetTop + txt[1].offsetHeight > el[1].offsetHeight - T.r * .8;
    over.classList.toggle('is-bare', T.bare);
    was.tile = []; was.play = []; was.hub = -1;
  }

  const play = [(v) => { // six covers, one after the other; the one that's done goes to the back
    const u = v * 5, j = Math.floor(u), at = j + ease(seg(u - j, .3, 1));
    covers.forEach((c, k) => {
      let d = (k - at + 12) % 6, o = d < 2 ? 1 - .2 * d : Math.max(0, .6 * (3 - d)), x = d * dx, y = d * dy, s = 1 - .085 * d, z = 6 - Math.ceil(d);
      if (d > 5) { const e = 6 - d; o = 1 - seg(e, .35, .85); x = 0; y = -22 * e; s = 1; z = 9; }
      c.style.opacity = o.toFixed(3); c.style.zIndex = z; c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    });
  }, (v) => { // a flat line that comes back to life
    beat.style.clipPath = v < 1 ? `inset(-12px ${((1 - v * .98) * 100).toFixed(2)}% -12px -12px)` : '';
    const x = 2 + v * 116; head.style.opacity = seg(v, 0, .04);
    head.style.transform = `translate3d(${(x / 120 * line[0]).toFixed(1)}px, ${(up[Math.round(v * N)] / 56 * line[1]).toFixed(1)}px, 0)`;
  }, (v) => { // one dot for each founder
    const n = Math.round(dots.length * (1 - Math.pow(1 - v, 2)));
    if (n === was.n) return; was.n = n;
    lit.setAttribute('d', dots.slice(0, n).join('') || 'M0 0'); num.textContent = n < dots.length ? n : full;
  }, (v) => { // rings that travel out from him
    face.style.transform = `translate(-50%, -50%) scale(${(.86 + .14 * ease(seg(v, 0, .3))).toFixed(3)})`;
    rings.forEach((r, i) => { const u = seg(v, .12 + i * .24, .4 + i * .24); r.style.opacity = (u * (1 - i * .28)).toFixed(3); r.style.transform = `scale(${(.86 + .14 * u).toFixed(3)})`; });
  }];

  function set(p) {
    el.forEach((e, i) => {
      const a = ease(seg(p, .207 + i * .027, .305 + i * .027)), l = seg(p, OUT[0], lerp(...OUT, .6)), o = a * (1 - l), key = a - l;
      if (was.tile[i] !== key) {
        was.tile[i] = key;
        e.style.opacity = o.toFixed(3); e.style.visibility = o > .01 ? 'visible' : 'hidden';
        e.style.transform = `translate3d(${((1 - a) * (i % 2 ? 48 : -48)).toFixed(1)}px, ${((1 - a) * (i < 2 ? -16 : 56) - l * T.lift).toFixed(1)}px, 0) scale(${(.95 + .05 * a).toFixed(3)})`;
      }
      const v = seg(p, .305 + i * .0915, .5 + i * .0915);
      if (was.play[i] !== v) {
        was.play[i] = v; play[i](v);
        const reach = v * 1.08 * words[i].length;
        words[i].forEach((w, n) => { const g = .36 + .64 * clamp(reach - n); w.style.opacity = g === 1 ? '' : g.toFixed(2); });
      }
    });
    const h = ease(seg(p, .232, .342)), g = seg(p, OUT[0], lerp(...OUT, .6));
    if (was.hub !== h - g) { was.hub = h - g; hub.style.opacity = (h * (1 - g)).toFixed(3); hub.style.transform = `translate3d(0, ${(-g * T.lift).toFixed(1)}px, 0) scale(${(.7 + .3 * h).toFixed(3)})`; }
  }
  return T;
}
