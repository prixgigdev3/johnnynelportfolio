/* Shared stage for the three Work with me 3D concepts (preview pages only).
   Pins the section for several screens, keeps a three.js renderer sized to
   it and hands each concept the scroll progress (0..1) every frame. The
   heading's line fades as the scene starts, and the two ways in (join and
   paid call) rise at the end. */
import * as THREE from '../../vendor/three/three.module.min.js';
import { RoomEnvironment } from '../../vendor/three/RoomEnvironment.js';
export { THREE };

export const clamp = (x) => Math.min(1, Math.max(0, x));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const small = () => innerWidth <= 900;
export const asset = (p) => new URL('../../' + p, import.meta.url).href;

export function stage({ length = 600, setup, frame }) {
  const g = window.gsap, ST = window.ScrollTrigger;
  g.registerPlugin(ST);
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
  const api = setup(ctx) || {};
  function size() {
    ctx.w = st.clientWidth; ctx.h = st.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 1.75));
    renderer.setSize(ctx.w, ctx.h, false);
    camera.aspect = ctx.w / ctx.h; camera.updateProjectionMatrix();
    api.resize && api.resize(ctx);
  }
  size(); addEventListener('resize', size);
  const trig = ST.create({ trigger: st, start: 'top top', end: () => '+=' + (small() ? length * .85 : length) + '%', pin: true, scrub: true,
    onUpdate: (s) => { target = s.progress; } });
  let target = 0, shown = 0, visible = false;
  const t0 = performance.now();
  // The project matrix helper: world point -> px inside the stage.
  const v = new THREE.Vector3();
  ctx.toScreen = (p3) => { v.copy(p3).project(camera); return { x: (v.x + 1) / 2 * ctx.w, y: (1 - v.y) / 2 * ctx.h, z: v.z }; };
  function loop(now) {
    shown += (target - shown) * 0.12;
    const p = ctx.p = shown, time = (now - t0) / 1000;
    lede.style.opacity = 1 - seg(p, .03, .1);
    lede.style.transform = `translateY(${-12 * seg(p, .03, .1)}px)`;
    const wy = ease(seg(p, .84, .95));
    ways.style.opacity = wy; ways.style.visibility = wy > .01 ? 'visible' : 'hidden';
    ways.style.transform = `translate(-50%, ${(1 - wy) * 70}px)`;
    frame(p, time, ctx);
    renderer.render(scene, camera);
    if (visible) requestAnimationFrame(loop);
  }
  new IntersectionObserver((es) => { const on = es[0].isIntersecting; if (on && !visible) { visible = true; requestAnimationFrame(loop); } visible = on; }).observe(sec);
  addEventListener('load', () => ST.refresh());
  return ctx;
}

// A soft round sprite for glowing points.
export function glowTex(THREE_, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(.25, inner.replace(/[\d.]+\)$/, '.6)')); gr.addColorStop(1, outer);
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE_.CanvasTexture(c); t.colorSpace = THREE_.SRGBColorSpace; return t;
}

export function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
