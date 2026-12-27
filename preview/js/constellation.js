/* Concept 1: founder constellation.
   185 glowing points, one for each founder helped, are scattered through a
   deep field. The camera flies through them, then every point travels to its
   place in the Scale Autonomously mark, lines join neighbours, and the count
   comes up underneath. */
import { THREE, stage, seg, ease, lerp, small, asset, glowTex, loadImage } from './common.js?v=legal1';

const N = 185;
stage({ length: 620, setup(ctx) {
  const { scene } = ctx;
  scene.fog = new THREE.FogExp2(0x050b1a, 0.018);
  const start = new Float32Array(N * 3), target = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = 4 + Math.random() * 9, a = Math.random() * Math.PI * 2;
    start[i * 3] = Math.cos(a) * r; start[i * 3 + 1] = (Math.random() - .5) * 9; start[i * 3 + 2] = -40 + Math.random() * 60;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(start.slice(), 3));
  geo.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
  geo.setAttribute('aTarget', new THREE.BufferAttribute(target, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMix: { value: 0 }, uTime: { value: 0 }, uPR: { value: 1 }, uMap: { value: glowTex(THREE) }, uSize: { value: 240 } },
    vertexShader: `
      attribute vec3 aStart; attribute vec3 aTarget; attribute float aSeed;
      uniform float uMix, uTime, uPR, uSize; varying float vMix; varying float vSeed;
      void main() {
        float d = aSeed * .45;
        float m = smoothstep(d, d + .55, uMix);
        vec3 drift = vec3(sin(uTime * .3 + aSeed * 40.), cos(uTime * .25 + aSeed * 30.), sin(uTime * .2 + aSeed * 20.)) * .35 * (1. - m);
        vec3 mid = mix(aStart, aTarget, .5) + vec3(0., 0., 4.) * sin(3.1416 * m);
        vec3 p = mix(mix(aStart + drift, mid, m), mix(mid, aTarget, m), m);
        p += vec3(0., sin(uTime * 1.2 + aSeed * 12.) * .02, 0.) * m;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (.7 + aSeed * .7) * uPR / -mv.z * mix(1., .5, m);
        vMix = m; vSeed = aSeed;
      }`,
    fragmentShader: `
      uniform sampler2D uMap; varying float vMix; varying float vSeed;
      void main() {
        vec4 t = texture2D(uMap, gl_PointCoord);
        vec3 cold = mix(vec3(.62, .82, 1.), vec3(1.), vSeed * .5);
        vec3 warm = mix(vec3(1., .42, .06), vec3(1., .7, .35), vSeed);
        gl_FragColor = vec4(mix(cold, warm, vMix), t.a * .95);
      }`
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);

  // Faint field behind, for depth.
  const D = small() ? 900 : 1800, dp = new Float32Array(D * 3);
  for (let i = 0; i < D; i++) { dp[i * 3] = (Math.random() - .5) * 60; dp[i * 3 + 1] = (Math.random() - .5) * 36; dp[i * 3 + 2] = -60 + Math.random() * 80; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .06, map: glowTex(THREE), color: 0x6fa8ff, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // Lines between neighbours once the mark has formed.
  const lineGeo = new THREE.BufferGeometry();
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(lines);

  // Place the points on the orange of the logo.
  loadImage(asset('assets/fly/scale-autonomously.webp')).then((img) => {
    const S = 96, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
    const d = x.getImageData(0, 0, S, S).data, hits = [];
    for (let y = 0; y < S; y += 2) for (let xx = 0; xx < S; xx += 2) { const k = (y * S + xx) * 4; if (d[k] > 200 && d[k + 1] < 140) hits.push([xx, y]); }
    for (let i = hits.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [hits[i], hits[j]] = [hits[j], hits[i]]; }
    const pick = hits.slice(0, N), scale = 4.0 / S;
    pick.forEach(([px, py], i) => { target[i * 3] = (px - S / 2) * scale; target[i * 3 + 1] = -(py - S / 2) * scale + .2; target[i * 3 + 2] = (Math.random() - .5) * .3; });
    geo.attributes.aTarget.needsUpdate = true;
    const seg2 = [];
    for (let i = 0; i < N; i++) {
      const near = [];
      for (let j = 0; j < N; j++) if (j !== i) { const dx = target[i * 3] - target[j * 3], dy = target[i * 3 + 1] - target[j * 3 + 1]; near.push([dx * dx + dy * dy, j]); }
      near.sort((a, b) => a[0] - b[0]);
      for (const [dd, j] of near.slice(0, 1)) if (j > i && dd < .06) seg2.push(...target.slice(i * 3, i * 3 + 3), ...target.slice(j * 3, j * 3 + 3));
    }
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg2, 3));
  });

  const stat = ctx.sec.querySelector('.c3__stat');
  ctx.k = { mat, pts, dust, lines, stat };
  return { resize(c) { mat.uniforms.uPR.value = c.renderer.getPixelRatio() * c.h / 900; } };
}, frame(p, time, ctx) {
  const { mat, pts, lines, stat, dust } = ctx.k, cam = ctx.camera;
  const fly = ease(seg(p, 0, .5)), form = seg(p, .32, .66), out = ease(seg(p, .76, .9));
  mat.uniforms.uTime.value = time; mat.uniforms.uMix.value = form;
  // Fit the 4.6-unit mark to the screen once it settles.
  const fit = Math.max(9.5, 5.2 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect));
  cam.position.set(Math.sin(fly * 2.4) * 2.2 * (1 - form), Math.cos(fly * 1.6) * .8 * (1 - form) + out * 1.6, lerp(34, fit, fly) + out * 4);
  cam.lookAt(0, out * 1.2, 0);
  pts.rotation.y = (1 - ease(form)) * Math.sin(time * .1) * .4 + Math.sin(time * .35) * .04 * ease(form);
  lines.rotation.copy(pts.rotation);
  dust.rotation.y = time * .01;
  lines.material.opacity = ease(seg(p, .6, .7)) * .22 * (1 - out * .7);
  const s = ease(seg(p, .62, .7)) * (1 - ease(seg(p, .78, .84)));
  stat.style.opacity = s; stat.style.transform = `translate(-50%, ${(1 - s) * 16}px)`;
  ctx.renderer.domElement.style.opacity = 1 - out * .85;
} });
