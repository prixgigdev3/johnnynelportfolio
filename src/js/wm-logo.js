/* Work with me: the logo that splits open.
   The Scale Autonomously mark is built as four glossy extruded petals. The
   stage pins while it turns into view; the petals pull apart and the four
   community cards appear around them, then they close back up and the two
   ways in (join, paid call) rise. No GSAP, no WebGL or reduced motion: the
   plain layout stays (heading, the four cards in a grid, the two ways in). */
import * as THREE from '../vendor/three/three.module.min.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

const clamp = (x) => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const small = () => innerWidth <= 900;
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
    const p = ctx.p = shown, time = (now - t0) / 1000;
    const gone = seg(p, .05, .12), wy = ease(seg(p, .78, .88));
    if (gone !== was.gone) {
      was.gone = gone; lede.style.opacity = 1 - gone; lede.style.transform = `translateY(${-12 * gone}px)`;
      // Hidden, not only see-through: Safari left a faint ghost of the words behind.
      lede.style.visibility = gone < 1 ? 'visible' : 'hidden';
    }
    if (wy !== was.wy) {
      was.wy = wy; ways.style.opacity = wy; ways.style.visibility = wy > .01 ? 'visible' : 'hidden';
      ways.style.transform = `translate(-50%, ${(1 - wy) * 70}px)`;
      ways.style.setProperty('--wy', wy.toFixed(3));
    }
    frame(p, time, ctx);
    renderer.render(scene, camera);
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

stage({ length: 640, setup(ctx) {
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
  const cards = Array.from(ctx.sec.querySelectorAll('.c3__card'));
  // The words under the heading are long (Johnny's invitation, Dec 26), so the mark
  // waits in the room below them and rises to its place as they fade.
  const words = ctx.sec.querySelector('.c3__head .lede'), head = ctx.sec.querySelector('.c3__head');
  const k = ctx.k = { logo, petals, disc, cards, row: [], last: [], foot: 0 };
  const foot = () => { k.foot = head.offsetTop + words.offsetTop + words.offsetHeight; };
  foot(); if (window.ResizeObserver) new ResizeObserver(foot).observe(words);
}, resize(ctx) {
  // Phones: the cards sit at the foot of the screen, clear of the menu, and the
  // mark opens in the space between the heading and the cards, at a size that fits.
  const k = ctx.k, h2 = ctx.sec.querySelector('.c3__head .h2'); if (!k || !small()) return;
  const tall = k.cards.map((c) => c.offsetHeight), a = Math.max(tall[0], tall[1]), b = Math.max(tall[2], tall[3]), gap = 8;
  const top = Math.min(ctx.h * .56, ctx.h - 84 - a - gap - b);
  k.row = [top, top + a + gap];
  k.head = h2.offsetTop + h2.offsetHeight + h2.offsetParent.offsetTop;
  k.last = [];
}, frame(p, time, ctx) {
  const { logo, petals, disc, cards, row, last } = ctx.k, cam = ctx.camera, sm = small();
  // 0-.22 turn in, .26-.46 open, hold, .64-.74 close, .72-.84 settle, ways from .78.
  const into = ease(seg(p, 0, .22)), open = ease(seg(p, .26, .46)) * (1 - ease(seg(p, .64, .74))), away = ease(seg(p, .72, .84));
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const fit = Math.max(9, 3.6 / (2 * t * cam.aspect));
  const pulled = ease(seg(p, .26, .46)); // the camera stays pulled back while the mark closes, so there is no zoom-in
  const camZ = fit + pulled * (sm ? 3 : 2.6);
  cam.position.set(0, 0, camZ); cam.lookAt(0, 0, 0);
  // Where the mark settles once it closes: on desktop a small badge between the
  // heading and the two cards; on phones there is no room, so it fades out.
  const visH = 2 * camZ * t, settleY = (0.5 - 0.35) * visH;
  // Phones: the open mark reaches 1.95 of its own units from its centre.
  const room = sm ? Math.max(40, (row[0] - ctx.k.head) / 2 - 14) : 0;
  const midY = sm ? (.5 - (row[0] + ctx.k.head) / 2 / ctx.h) * visH : -.25;
  const openS = sm ? Math.min(.72, room / (1.95 * ctx.h / visH)) : 1;
  const baseY = midY * pulled - (1 - into) * .6 - .15 * (1 - (sm ? pulled : away));
  const wait = 1 - ease(seg(p, .08, .19)), pad = 22, half = .74 * ctx.h / visH; // half: the mark's own half height at its first size, in px
  const free = Math.max(0, ctx.h - pad - ctx.k.foot - pad), fits = Math.max(.3, Math.min(1, free / (2 * half)));
  const below = (.5 - (ctx.k.foot + pad + Math.max(free, 0) / 2) / ctx.h) * visH, own = lerp(baseY, sm ? baseY + .8 : settleY, away);
  logo.position.y = lerp(own, Math.min(own, below), wait);
  logo.scale.setScalar(lerp(1, fits, wait) * lerp(.55, 1, into) * (sm ? lerp(1, openS, pulled) * lerp(1, .6, away) : lerp(1, .42, away)));
  logo.rotation.set(lerp(.9, 0, into) + Math.sin(time * .5) * .05 * (1 - away), lerp(-2.2, 0, into) + open * Math.sin(time * .4) * .25 + away * Math.sin(time * .6) * .12, lerp(.6, 0, into));
  const d = open * (sm ? .75 : .85);
  petals.forEach(({ m }, i) => {
    m.position.y = d;
    m.rotation.x = open * .35 * Math.sin(time * .7 + i);
    m.rotation.y = open * (i % 2 ? -.5 : .5);
  });
  disc.material.opacity = .55 * (1 - open) * (1 - away);
  ctx.renderer.domElement.style.opacity = sm ? 1 - away : 1;
  // Cards sit in four slots around the mark, and leave before it closes.
  const W = ctx.w, H = ctx.h;
  const slots = sm ? [[.04, row[0] / H], [.52, row[0] / H], [.04, row[1] / H], [.52, row[1] / H]] : [[.07, .3], [.69, .3], [.07, .6], [.69, .6]];
  const leave = 1 - ease(seg(p, .6, .66));
  cards.forEach((c, i) => {
    const o = ease(seg(open, .5 + i * .08, .8 + i * .05)) * leave;
    if (last[i] === o) return;
    last[i] = o;
    c.style.left = slots[i][0] * W + 'px'; c.style.top = slots[i][1] * H + 'px';
    c.style.opacity = o; c.style.visibility = o > .01 ? 'visible' : 'hidden';
    c.style.transform = `translateY(${(1 - o) * 20}px) scale(${.96 + o * .04})`;
  });
} });
}
