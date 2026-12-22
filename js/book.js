/* Work with me: the Scale Autonomously book.
   A three.js book (navy leather boards, amber foil cover, gilt page edges,
   a ribbon) sits in a bracketed frame. One scroll-scrubbed GSAP timeline
   plays while the stage is pinned:
     01 One community  the closed book turns into view
     02 Opened         the cover swings open and the pages riffle across,
                       lighting up the page underneath
     03 What's inside  the community pages lift off that page and fly to
                       their places in the frame while the book sinks away
     04 Work with me   the pages step back and the two ways in come forward
   No GSAP, no WebGL or reduced motion: the plain grid and cards stay. */
import * as THREE from '../vendor/three/three.module.min.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

const sec = document.querySelector('#work-with-me.bk');
const g = window.gsap, ST = window.ScrollTrigger;
const ok = sec && g && ST && !matchMedia('(prefers-reduced-motion: reduce)').matches && (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
})();
if (ok) start();

function start() {
  g.registerPlugin(ST);
  document.documentElement.classList.add('js-book');
  const $ = (s) => sec.querySelector(s), $$ = (s) => Array.from(sec.querySelectorAll(s));
  const stage = $('.bk__stage'), frame = $('.bk__frame'), board = $('.bk__board'), canvas = $('.bk__gl');
  const head = $('.bk__head'), lede = $('.bk__head .lede'), caps = $$('.bk__cap'), ways = $('.bk__ways');
  const rail = $$('.bk__rail li'), cards = $$('.bk__pg'), marks = $$('.bk__mark');
  const small = () => innerWidth <= 900;
  const asset = (p) => new URL('../' + p, import.meta.url).href;

  /* ---------- Collage layout, in design units, fitted into the frame ---------- */
  const NATIVE = { 'pg-a': 360, 'pg-b': 320, 'pg-g': 320, 'pg-d': 300 };
  const DESK = {
    'pg-a': [0, 0, 350], 'pg-b': [370, 60, 320], 'pg-c': [710, 20, 270],
    'pg-e': [0, 300, 260], 'pg-d': [280, 280, 320], 'pg-g': [640, 240, 340],
    'pg-f': [0, 530, 300], 'pg-h': [320, 560, 260], 'pg-i': [620, 480, 320]
  };
  const MOB = {
    'pg-a': [0, 0, 330], 'pg-b': [350, 40, 250],
    'pg-d': [0, 260, 260], 'pg-c': [280, 220, 320],
    'pg-e': [20, 480, 280], 'pg-g': [320, 460, 280]
  };
  const cls = (el) => el.className.split(' ').find((c) => /^pg-/.test(c));
  let live = [];
  const capsBox = sec.querySelector('.bk__caps');
  function layout() {
    // The frame fills the space between the heading and the caption card.
    const h2 = head.querySelector('.h2'), hb = head.offsetTop + h2.offsetTop + h2.offsetHeight, ct = capsBox.offsetTop;
    frame.style.top = hb + 18 + 'px'; frame.style.bottom = (stage.clientHeight - ct) + 14 + 'px';
    const L = small() ? MOB : DESK;
    const railW = (!small() && innerWidth > 1100) ? 230 : 0;
    const bw = frame.clientWidth - railW - 40, bh = frame.clientHeight - 40;
    let mx = 0, my = 0;
    for (const k in L) { const el = sec.querySelector('.' + k); const ar = +el.dataset.ar; mx = Math.max(mx, L[k][0] + L[k][2]); my = Math.max(my, L[k][1] + L[k][2] / ar); }
    const s = Math.min(bw / mx, bh / my);
    const ox = railW + 20 + (bw - mx * s) / 2, oy = 20 + (bh - my * s) / 2;
    live = [];
    cards.forEach((el) => {
      const k = cls(el), p = L[k];
      if (!p) { el.style.display = 'none'; return; }
      el.style.display = '';
      const ar = +el.dataset.ar, w = p[2] * s, h = w / ar, nw = NATIVE[k] || 300;
      Object.assign(el.style, { left: ox + p[0] * s + 'px', top: oy + p[1] * s + 'px', width: w + 'px', height: h + 'px' });
      el.style.setProperty('--nw', nw + 'px'); el.style.setProperty('--nh', nw / ar + 'px'); el.style.setProperty('--k', w / nw);
      live.push(el);
    });
  }
  layout();

  /* ---------- three.js scene ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  const W = 3, H = 4, T = 0.62, BOARD = 0.075;
  const NAVY = 0x06122e, AMBER = 0xff8a1f;

  const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return t; };
  const raw = (c, rep) => { const t = tex(c, rep); t.colorSpace = THREE.NoColorSpace; return t; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

  // Leather grain, used as a bump map.
  const [grain, gx] = mk(512, 512);
  { const d = gx.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } gx.putImageData(d, 0, 0); gx.filter = 'blur(1.2px)'; gx.drawImage(grain, 0, 0); }

  const leather = new THREE.MeshPhysicalMaterial({ color: NAVY, roughness: 0.7, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.55,
    sheen: 0.22, sheenColor: new THREE.Color(0x3a9cf0), sheenRoughness: 0.6, bumpMap: raw(grain, 3), bumpScale: 0.6 });
  const gilt = new THREE.MeshPhysicalMaterial({ color: 0xf0a24c, metalness: 0.85, roughness: 0.32, clearcoat: 0.2 });

  // Page stripes for the gilt edges.
  const [stripe, sx] = mk(64, 512);
  for (let y = 0; y < 512; y += 2) { const v = 200 + Math.random() * 55; sx.fillStyle = `rgb(${v},${v},${v})`; sx.fillRect(0, y, 64, 1); sx.fillStyle = 'rgb(120,120,120)'; sx.fillRect(0, y + 1, 64, 1); }
  gilt.roughnessMap = raw(stripe); gilt.bumpMap = raw(stripe); gilt.bumpScale = 0.4;
  // The fore-edge face runs its u along the depth, so turn its stripes a quarter.
  const giltX = gilt.clone(); const rx = raw(stripe); rx.center.set(.5, .5); rx.rotation = Math.PI / 2;
  giltX.roughnessMap = rx; giltX.bumpMap = rx;

  function board3(w, h, d, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 3, curveSegments: 6 });
    geo.translate(0, 0, -d / 2);
    return geo;
  }

  // The cover art: drawn three times (colour, metalness, roughness) so the foil catches the light.
  const foilGrad = (x, y0, y1) => { const gr = x.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#ffd08a'); gr.addColorStop(.45, '#ff9a33'); gr.addColorStop(1, '#c2600f'); return gr; };
  function coverArt(mode, logo) {
    const cw = 960, ch = 1280, [c, x] = mk(cw, ch);
    const foil = mode === 'color' ? foilGrad(x, 0, ch) : mode === 'metal' ? '#fff' : '#3a3a3a';
    if (mode === 'color') {
      const bg = x.createRadialGradient(cw * .45, ch * .4, 50, cw / 2, ch / 2, ch * .75); bg.addColorStop(0, '#163a7a'); bg.addColorStop(1, '#081633');
      x.fillStyle = bg; x.fillRect(0, 0, cw, ch);
      x.globalAlpha = .18; x.drawImage(grain, 0, 0, cw, ch); x.globalAlpha = 1;
    } else { x.fillStyle = mode === 'metal' ? '#000' : '#9a9a9a'; x.fillRect(0, 0, cw, ch); }
    x.strokeStyle = foil; x.fillStyle = foil;
    x.lineWidth = 6; x.strokeRect(54, 54, cw - 108, ch - 108);
    x.lineWidth = 2; x.strokeRect(78, 78, cw - 156, ch - 156);
    const dia = (px, py, r) => { x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.closePath(); x.fill(); };
    [[78, 78], [cw - 78, 78], [78, ch - 78], [cw - 78, ch - 78]].forEach(([a, b]) => dia(a, b, 16));
    // Medallion with the community mark.
    const cx = cw / 2, cy = 470, R = 190;
    x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R + 22, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R + 36, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; dia(cx + Math.cos(a) * (R + 29), cy + Math.sin(a) * (R + 29), 3.5); }
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip();
    if (mode === 'color' && logo) { x.drawImage(logo, cx - R, cy - R, R * 2, R * 2); }
    else { x.fillStyle = mode === 'metal' ? '#000' : '#6e6e6e'; x.fillRect(cx - R, cy - R, R * 2, R * 2); }
    x.restore();
    x.fillStyle = foil; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '400 128px "Instrument Serif", Georgia, serif'; x.fillText('Scale', cx, 840);
    x.font = 'italic 400 128px "Instrument Serif", Georgia, serif'; x.fillText('Autonomously', cx, 960);
    x.fillRect(cx - 90, 1020, 180, 3); dia(cx, 1021, 9);
    x.font = '600 34px Geist, system-ui, sans-serif'; if ('letterSpacing' in x) x.letterSpacing = '12px';
    x.fillText('JOHNNY NEL', cx + 6, 1110);
    return c;
  }
  function contentsArt() {
    const cw = 900, ch = 1200, [c, x] = mk(cw, ch);
    x.fillStyle = '#f2ece0'; x.fillRect(0, 0, cw, ch);
    const sh = x.createLinearGradient(0, 0, 160, 0); sh.addColorStop(0, 'rgba(60,40,10,.28)'); sh.addColorStop(1, 'rgba(60,40,10,0)'); x.fillStyle = sh; x.fillRect(0, 0, 160, ch);
    x.globalAlpha = .06; x.drawImage(grain, 0, 0, cw, ch); x.globalAlpha = 1;
    x.fillStyle = '#c2600f'; x.font = '600 28px Geist, system-ui, sans-serif'; if ('letterSpacing' in x) x.letterSpacing = '8px';
    x.textAlign = 'left'; x.fillText('INSIDE', 130, 190);
    if ('letterSpacing' in x) x.letterSpacing = '0px';
    x.fillStyle = '#0b1428'; x.font = '400 92px "Instrument Serif", Georgia, serif'; x.fillText('The classroom', 126, 300);
    const rows = ['Hermes Agent', 'Master Claude Code', 'OpenClaw', 'AI Agent Vault', 'AI Builders Challenge', 'Vibe Marketing'];
    rows.forEach((r, i) => {
      const y = 430 + i * 110;
      x.fillStyle = '#c2600f'; x.font = '500 30px Geist, system-ui, sans-serif'; x.fillText('0' + (i + 1), 130, y);
      x.fillStyle = '#0b1428'; x.font = '400 44px "Instrument Serif", Georgia, serif'; x.fillText(r, 210, y);
      x.fillStyle = 'rgba(11,20,40,.18)'; x.fillRect(130, y + 34, cw - 260, 2);
    });
    return c;
  }
  function glowArt() {
    const cw = 512, ch = 680, [c, x] = mk(cw, ch);
    x.fillStyle = '#d6cdbb'; x.fillRect(0, 0, cw, ch);
    const gr = x.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, ch * .55);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(160,210,255,.9)'); gr.addColorStop(1, 'rgba(214,205,187,0)');
    x.fillStyle = gr; x.fillRect(0, 0, cw, ch);
    return c;
  }
  function radial(inner, outer) {
    const [c, x] = mk(256, 256), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, inner); gr.addColorStop(1, outer); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return c;
  }

  // Build the book. Local axes: x across (spine at -W/2), y up the cover, z out of the front cover.
  const root = new THREE.Group(), tilt = new THREE.Group(), book = new THREE.Group();
  scene.add(root); root.add(tilt); tilt.add(book);
  const back = new THREE.Mesh(board3(W, H, BOARD, 0.07), leather);
  back.position.z = -T / 2 + BOARD / 2; back.castShadow = back.receiveShadow = true; book.add(back);
  const blockW = W - 0.14, blockH = H - 0.16, blockD = T - BOARD * 2 - 0.02;
  const block = new THREE.Mesh(new THREE.BoxGeometry(blockW, blockH, blockD),
    [giltX, leather, gilt, gilt, new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.95 }), gilt]);
  block.position.set(0.04, 0, 0); block.castShadow = block.receiveShadow = true; book.add(block);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(T / 2, T / 2, H + 0.02, 24, 1, true, Math.PI, Math.PI), leather);
  spine.position.x = -W / 2; spine.castShadow = true; book.add(spine);
  // Glowing page on top of the block, revealed once the leaves turn.
  const glowMat = new THREE.MeshBasicMaterial({ map: tex(glowArt()), toneMapped: false, transparent: true, opacity: 1 });
  const glowPage = new THREE.Mesh(new THREE.PlaneGeometry(blockW - 0.04, blockH - 0.04), glowMat);
  glowPage.position.set(0.04, 0, blockD / 2 + 0.002); book.add(glowPage);
  // Leaves.
  const LEAVES = 7, LW = blockW - 0.02, LH = blockH - 0.02, SEG = 28, hinge = -W / 2 + 0.11;
  const paper = new THREE.MeshStandardMaterial({ color: 0xd8cfbd, roughness: 0.95, side: THREE.DoubleSide });
  const contentsMat = new THREE.MeshStandardMaterial({ map: tex(contentsArt()), roughness: 0.9, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const leaves = [];
  for (let i = 0; i < LEAVES; i++) {
    const geo = new THREE.PlaneGeometry(LW, LH, SEG, 1); geo.translate(LW / 2, 0, 0);
    const m = new THREE.Mesh(geo, paper); m.castShadow = true; m.receiveShadow = true;
    m.position.set(hinge, 0, blockD / 2 + 0.006 + (LEAVES - 1 - i) * 0.006);
    book.add(m);
    const rest = geo.attributes.position.array.slice();
    const leaf = { m, geo, rest, a: 0 };
    if (i === 0) { const f = new THREE.Mesh(geo, contentsMat); m.add(f); leaf.face = f; }
    leaves.push(leaf);
  }
  // Front cover on a hinge at the spine.
  const hingeC = new THREE.Group(); hingeC.position.set(-W / 2, 0, T / 2 - BOARD / 2); book.add(hingeC);
  const front = new THREE.Mesh(board3(W, H, BOARD, 0.07), leather); front.position.x = W / 2; front.castShadow = true; hingeC.add(front);
  const artMat = new THREE.MeshPhysicalMaterial({ map: tex(coverArt('color')), metalnessMap: raw(coverArt('metal')), roughnessMap: raw(coverArt('rough')),
    metalness: 1, roughness: 1, clearcoat: 0.3, clearcoatRoughness: 0.4, bumpMap: raw(grain, 3), bumpScale: 0.35, polygonOffset: true, polygonOffsetFactor: -2 });
  const art = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.08), artMat); art.position.set(W / 2, 0, BOARD / 2 + 0.019); hingeC.add(art);
  const endMat = new THREE.MeshStandardMaterial({ color: 0x0e2a5e, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  const endp = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.16), endMat); endp.rotation.y = Math.PI; endp.position.set(W / 2, 0, -BOARD / 2 - 0.019); hingeC.add(endp);
  const logo = new Image(); logo.crossOrigin = 'anonymous';
  logo.onload = () => document.fonts.ready.then(() => { artMat.map = tex(coverArt('color', logo)); artMat.needsUpdate = true; contentsMat.map = tex(contentsArt()); contentsMat.needsUpdate = true; });
  logo.src = asset('assets/fly/scale-autonomously.webp');
  // Ribbon.
  const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 1.0, 1, 8), new THREE.MeshStandardMaterial({ color: AMBER, roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide }));
  ribbon.geometry.translate(0, -0.5, 0); ribbon.position.set(0.55, -H / 2 + 0.25, blockD / 2 + 0.05); ribbon.rotation.x = -0.25; book.add(ribbon);

  // Light, shadow, glow, dust.
  scene.add(new THREE.HemisphereLight(0x9ec8ff, 0x020611, 0.18));
  const key = new THREE.SpotLight(0xfff1dc, 170, 40, 0.42, 0.65, 1.6);
  key.position.set(4, 7, 9); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.radius = 6;
  scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0x3a9cf0, 2.6); rim.position.set(-6, 3, -6); scene.add(rim);
  const warm = new THREE.PointLight(AMBER, 0, 8, 1.4); scene.add(warm);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.12 }));
  floor.receiveShadow = true; scene.add(floor);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(radial('rgba(150,205,255,.95)', 'rgba(20,80,180,0)')), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  halo.renderOrder = 5; scene.add(halo);
  const N = small() ? 160 : 320, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 16; pos[i * 3 + 1] = (Math.random() - .5) * 10; pos[i * 3 + 2] = (Math.random() - .5) * 8; spd[i] = .1 + Math.random() * .3; }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.05, map: tex(radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xbfdcff, opacity: .55 }));
  scene.add(dust);

  // State the timeline scrubs.
  const st = { turn: 0, open: 0, fan: 0, glow: 0, sink: 0 };
  let fitD = 16, frameC = { x: 0, y: 0 };
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const fr = frame.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const fw = fr.width, fh = fr.height, t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Fit the closed book's height to ~70% of the frame and the open spread to ~62% of its width.
    const dH = H / (1.3 * fh / h) / (2 * t), dW = (2 * W + 0.4) / ((small() ? 1.02 : 0.86) * fw / w) / (2 * t * camera.aspect);
    fitD = Math.max(dH, dW);
    camera.position.set(0, fitD * 0.22, fitD); camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // Put the book at the frame's centre on screen.
    const cy = fr.top - sr.top + fh / 2, cx = fr.left - sr.left + fw / 2;
    const visH = 2 * fitD * t;
    frameC = { x: (cx / w - .5) * visH * camera.aspect, y: -(cy / h - .5) * visH, px: cx, py: cy, ppu: h / visH, fx: fr.left - sr.left, fy: fr.top - sr.top };
  }
  size();

  function bend(leaf, ang, curl) {
    const p = leaf.geo.attributes.position, a = p.array, r = leaf.rest, cols = SEG + 1;
    for (let row = 0; row < 2; row++) {
      let x = 0, z = 0;
      for (let i = 0; i < cols; i++) {
        const idx = (row * cols + i) * 3, u = i / SEG, ds = LW / SEG;
        if (i > 0) { const phi = ang - curl * Math.pow(u, 1.6); x += Math.cos(phi) * ds; z += Math.sin(phi) * ds; }
        a[idx] = x; a[idx + 1] = r[idx + 1]; a[idx + 2] = z;
      }
    }
    p.needsUpdate = true; leaf.geo.computeVertexNormals();
  }
  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  let t0 = performance.now(), visible = false;
  function draw(now) {
    const time = (now - t0) / 1000;
    const tu = ease(st.turn), op = st.open, sk = ease(st.sink);
    root.position.set(frameC.x, frameC.y + lerp(-0.6, 0, tu) - sk * 1.4, -sk * 3);
    root.scale.setScalar(lerp(0.86, 1, tu) * lerp(1, 0.8, ease(op)) * lerp(1, 0.8, sk));
    tilt.rotation.x = lerp(-1.25, -0.92, tu) + op * 0.22 + Math.sin(time * .6) * 0.012;
    tilt.rotation.z = lerp(0.95, 0.42, tu) - op * 0.34 + Math.sin(time * .45) * 0.01;
    tilt.rotation.y = lerp(-0.35, 0, tu);
    book.position.x = op * W * 0.5;
    hingeC.rotation.y = -ease(op) * Math.PI * 0.965;
    leaves.forEach((lf, i) => {
      const f = ease(clamp(st.fan * 1.7 - i * 0.11));
      const ang = f * Math.PI * (0.93 - i * 0.012);
      bend(lf, ang, Math.sin(f * Math.PI) * 0.9);
    });
    ribbon.rotation.x = -0.25 - op * 0.2 + Math.sin(time * 1.1) * 0.03;
    const gl = st.glow * (1 - sk * .4);
    glowMat.opacity = 0.2 + gl * 0.6;
    warm.intensity = gl * 7; warm.position.set(root.position.x, root.position.y + 1.2, root.position.z + 1.5);
    halo.material.opacity = gl * 0.4; halo.position.set(root.position.x + 0.2, root.position.y + .2, root.position.z + 0.6);
    halo.scale.setScalar(3.2 + gl * 1.4);
    floor.position.set(root.position.x, root.position.y - 2.6, root.position.z - 1.5); floor.rotation.x = -Math.PI / 2;
    key.target.position.copy(root.position);
    const a = dustGeo.attributes.position.array;
    for (let i = 0; i < N; i++) { a[i * 3 + 1] += spd[i] * 0.004; if (a[i * 3 + 1] > 5) a[i * 3 + 1] = -5; }
    dustGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
    if (visible) requestAnimationFrame(draw);
  }
  new IntersectionObserver((es) => { const v = es[0].isIntersecting; if (v && !visible) { visible = true; requestAnimationFrame(draw); } visible = v; }).observe(sec);

  /* ---------- Scroll timeline ---------- */
  g.set(caps[0], { autoAlpha: 1 });
  const tl = g.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: stage, start: 'top top', end: () => '+=' + (small() ? 520 : 600) + '%', pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (self) => { const p = self.progress, n = p < .2 ? 0 : p < .42 ? 1 : p < .74 ? 2 : 3; rail.forEach((li, i) => li.classList.toggle('is-on', i === n)); },
    onRefresh: () => { layout(); size(); }
  } });
  const swap = (a, b, at) => { tl.to(caps[a], { autoAlpha: 0, y: -14, duration: .35 }, at); if (b != null) tl.fromTo(caps[b], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .35 }, at + .3); };
  // 01: the closed book turns into view.
  tl.fromTo(st, { turn: 0 }, { turn: 1, duration: 1.6, ease: 'power1.inOut' }, 0);
  tl.fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 0);
  // The lede is read as the section scrolls in; it clears the frame once the book turns.
  tl.to(lede, { autoAlpha: 0, y: -12, duration: .6 }, 0.25);
  tl.fromTo(marks, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, 0.6);
  // 02: the cover opens, the pages riffle and the page underneath lights up.
  swap(0, 1, 1.7);
  tl.to(st, { open: 1, duration: 1.5, ease: 'power2.inOut' }, 1.8);
  tl.to(st, { fan: 1, duration: 1.7, ease: 'power1.inOut' }, 2.5);
  tl.to(st, { glow: 1, duration: 1.0 }, 3.3);
  // 03: the community pages lift off that page and fly to their places.
  swap(1, 2, 4.0);
  live.forEach((el, i) => {
    const at = 4.2 + i * 0.22;
    tl.fromTo(el, {
      autoAlpha: 0, scale: 0.16, rotationX: 62, rotationZ: () => (i % 2 ? 8 : -8),
      x: () => frameC.px + frameC.ppu * 1.2 - (frameC.fx + el.offsetLeft + el.offsetWidth / 2),
      y: () => frameC.py - (frameC.fy + el.offsetTop + el.offsetHeight / 2) + 10,
      filter: 'blur(4px)'
    }, { autoAlpha: 1, scale: 1, rotationX: 0, rotationZ: 0, x: 0, y: 0, filter: 'blur(0px)', duration: 1.5, ease: 'power3.out' }, at);
  });
  tl.to(st, { sink: 1, duration: 2.0, ease: 'power1.in' }, 4.9);
  tl.to(canvas, { autoAlpha: 0.08, duration: 1.4 }, 5.4);
  // 04: the pages step back and the two ways in come forward.
  swap(2, null, 7.0);
  tl.to(board, small() ? { autoAlpha: 0, y: -30, duration: .9 } : { scale: 0.62, y: '-26%', autoAlpha: 0.32, filter: 'blur(2px)', duration: 1.1, ease: 'power2.inOut' }, 7.1);
  tl.to(canvas, { autoAlpha: 0, duration: .8 }, 7.1);
  tl.to(marks, { autoAlpha: 0, duration: .6 }, 7.2);
  tl.fromTo(ways, { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 1.0, ease: 'power2.out' }, 7.6);
  tl.to({}, { duration: .9 }, 8.6);

  addEventListener('load', () => ST.refresh());
  document.fonts && document.fonts.ready.then(() => ST.refresh());
}
