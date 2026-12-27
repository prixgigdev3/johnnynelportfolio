/* Concept 2: the logo that splits open.
   The Scale Autonomously mark is built as four glossy extruded petals. It
   turns into view, then the petals pull apart and each one opens a card on
   one side of the community. They close back up before the two ways in. */
import { THREE, stage, seg, ease, lerp, small } from './common.js?v=offer1';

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
    sheen: 0.15, sheenColor: new THREE.Color(0xff8a1f), transmission: 0.08, thickness: 0.8, attenuationColor: new THREE.Color(0xff5a00), attenuationDistance: 0.6, iridescence: 0.15 });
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
  ctx.k = { logo, petals, disc, cards };
}, frame(p, time, ctx) {
  const { logo, petals, disc, cards } = ctx.k, cam = ctx.camera;
  const into = ease(seg(p, 0, .22)), open = ease(seg(p, .26, .46)) * (1 - ease(seg(p, .68, .8))), away = ease(seg(p, .8, .9));
  const fit = Math.max(9, 3.6 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect));
  cam.position.set(0, 0, fit + open * (small() ? 3 : 2.6)); cam.lookAt(0, 0, 0);
  logo.position.y = (small() ? 1.45 : -.25) * open + away * 1.6 - (1 - into) * .6 - .15;
  logo.scale.setScalar(lerp(.55, 1, into) * lerp(1, .7, away) * (small() ? lerp(1, .68, open) : 1));
  logo.rotation.set(lerp(.9, 0, into) + Math.sin(time * .5) * .05, lerp(-2.2, 0, into) + open * Math.sin(time * .4) * .25, lerp(.6, 0, into));
  const d = open * (small() ? .75 : .85);
  petals.forEach(({ hold, m }, i) => {
    m.position.y = d;
    m.rotation.x = open * .35 * Math.sin(time * .7 + i);
    m.rotation.y = open * (i % 2 ? -.5 : .5);
  });
  disc.material.opacity = .55 * (1 - open);
  ctx.renderer.domElement.style.opacity = 1 - away * .85;
  // Cards sit in four slots around the mark.
  const W = ctx.w, H = ctx.h, sm = small();
  const slots = sm ? [[.04, .56], [.52, .56], [.04, .76], [.52, .76]] : [[.07, .3], [.69, .3], [.07, .6], [.69, .6]];
  cards.forEach((c, i) => {
    const o = ease(seg(open, .5 + i * .08, .8 + i * .05));
    c.style.left = slots[i][0] * W + 'px'; c.style.top = slots[i][1] * H + 'px';
    c.style.opacity = o; c.style.transform = `translateY(${(1 - o) * 20}px) scale(${.96 + o * .04})`;
  });
} });
