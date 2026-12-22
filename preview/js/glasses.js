/* Concept 3: through the glasses.
   The orange-lens glasses from the hero turn to face you and the camera
   dives into the left lens. An amber flash carries you through, and on the
   other side the classroom modules float past in a warm tunnel, ending on
   the Scale Autonomously mark before the two ways in. */
import { THREE, stage, seg, ease, lerp, small, asset, glowTex } from './common.js';
import { GLTFLoader } from '../../vendor/three/GLTFLoader.js';

const MODS = ['hermes', 'claude-code', 'openclaw', 'agent-vault', 'builders', 'vibe'];

function rounded(img, w, h, r) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.beginPath(); x.roundRect(0, 0, w, h, r); x.clip(); x.drawImage(img, 0, 0, w, h);
  x.lineWidth = 6; x.strokeStyle = 'rgba(255,170,90,.55)'; x.beginPath(); x.roundRect(3, 3, w - 6, h - 6, r - 3); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

stage({ length: 680, setup(ctx) {
  const { scene } = ctx;
  scene.environmentIntensity = 0.8;
  const key = new THREE.DirectionalLight(0xfff1e0, 2.2); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x4fb0ff, 2.6); rim.position.set(-5, 2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x88a8ff, .35));
  const a = new THREE.Group(); scene.add(a);           // act one: the glasses
  const b = new THREE.Group(); b.visible = false; scene.add(b); // act two: the tunnel
  const pivot = new THREE.Group(); a.add(pivot);
  const lensPos = new THREE.Vector3(-0.8, 0, 0);
  new GLTFLoader().load(asset('assets/3d/glasses.glb'), (gltf) => {
    const model = gltf.scene;
    const raw = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    if (raw.y > raw.z) model.rotation.x = -Math.PI / 2;
    model.updateMatrixWorld(true);
    const acetate = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#e2560c'), roughness: .16, clearcoat: 1, clearcoatRoughness: .06,
      sheen: .4, sheenColor: new THREE.Color('#ffb35c'), transmission: .18, thickness: .6, attenuationColor: new THREE.Color('#ff7a1a'), attenuationDistance: .8 });
    const lens = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#ff9a4a'), roughness: .02, transmission: 1, thickness: .05, ior: 1.5,
      transparent: true, opacity: .85, attenuationColor: new THREE.Color('#ff7a1a'), attenuationDistance: .3, envMapIntensity: 1.4 });
    const lenses = [];
    model.traverse((o) => { if (!o.isMesh) return; const isLens = /lens/i.test(o.name + (o.material && o.material.name)); o.material = isLens ? lens : acetate; if (isLens) lenses.push(o); });
    const box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    model.position.sub(c);
    const wrap = new THREE.Group(); wrap.add(model); wrap.scale.setScalar(3.2 / sz.x); pivot.add(wrap);
    wrap.updateMatrixWorld(true);
    // Aim for the lens on the viewer's left.
    let best = null;
    lenses.forEach((l) => { const p = new THREE.Box3().setFromObject(l).getCenter(new THREE.Vector3()); if (!best || p.x < best.x) best = p; });
    if (best) lensPos.copy(pivot.worldToLocal(best.clone()));
  });

  // The tunnel of modules.
  const cards = [], loader = new THREE.ImageLoader(); loader.setCrossOrigin('anonymous');
  MODS.forEach((m, i) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: 0, side: THREE.DoubleSide }));
    const side = i % 2 ? 1 : -1;
    mesh.position.set(side * (small() ? .75 : 1.7), (i % 3 - 1) * .55, -3 - i * 3.4);
    mesh.rotation.y = -side * .35; mesh.scale.setScalar(small() ? .9 : 1.25);
    loader.load(asset(`assets/work/${m}.webp`), (img) => { mesh.material.map = rounded(img, 664, 340, 28); mesh.material.needsUpdate = true; });
    b.add(mesh); cards.push(mesh);
  });
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: 0 }));
  mark.position.set(0, 0, -3 - MODS.length * 3.4 - 1.5);
  loader.load(asset('assets/fly/scale-autonomously.webp'), (img) => { mark.material.map = rounded(img, 512, 512, 120); mark.material.needsUpdate = true; });
  b.add(mark);
  // Warm streaks rushing past.
  const S = small() ? 500 : 1100, sp = new Float32Array(S * 3);
  for (let i = 0; i < S; i++) { const r = 1.5 + Math.random() * 6, t = Math.random() * Math.PI * 2; sp[i * 3] = Math.cos(t) * r; sp[i * 3 + 1] = Math.sin(t) * r * .7; sp[i * 3 + 2] = 8 - Math.random() * 40; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .07, map: glowTex(THREE), color: 0xffa35a, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  b.add(sparks);
  const flash = ctx.sec.querySelector('.c3__flash');
  ctx.k = { a, b, pivot, lensPos, cards, mark, sparks, flash };
}, frame(p, time, ctx) {
  const { a, b, pivot, lensPos, cards, mark, sparks, flash } = ctx.k, cam = ctx.camera;
  const turn = ease(seg(p, 0, .24)), dive = seg(p, .26, .44), thru = seg(p, .4, .52), fly = seg(p, .5, .84), out = ease(seg(p, .84, .92));
  const fit = Math.max(9, 4.2 / (2 * Math.tan(THREE.MathUtils.degToRad(35 / 2)) * cam.aspect));
  const inB = p > .46;
  a.visible = !inB; b.visible = inB;
  if (!inB) {
    pivot.rotation.set(Math.sin(time * .5) * .03 * (1 - dive), lerp(1.15, 0, turn) + Math.sin(time * .4) * .04 * (1 - dive), lerp(-.25, 0, turn));
    pivot.scale.setScalar(lerp(.7, 1, turn));
    const dv = ease(dive);
    const lp = lensPos.clone().multiplyScalar(pivot.scale.x);
    cam.fov = lerp(35, 22, dv); cam.updateProjectionMatrix();
    cam.position.set(lerp(0, lp.x, dv), lerp(.15, lp.y, dv), lerp(fit, lp.z + .25, Math.pow(dv, 1.4)));
    cam.lookAt(lerp(0, lp.x, dv), lerp(0, lp.y, dv), lp.z - 1);
  } else {
    cam.fov = 40; cam.updateProjectionMatrix();
    const z = lerp(6, mark.position.z + 4.2, ease(fly));
    cam.position.set(Math.sin(time * .3) * .15, Math.cos(time * .25) * .1 + out * .8, z); cam.lookAt(0, out * .6, z - 6);
    cards.forEach((c) => { const d = cam.position.z - c.position.z; c.material.opacity = Math.min(1, Math.max(0, (14 - d) / 6)) * Math.min(1, Math.max(0, d / 1.5)); });
    mark.material.opacity = ease(seg(fly, .7, .95)) * (1 - out * .5);
    mark.rotation.z = Math.sin(time * .4) * .05;
    const sa = sparks.geometry.attributes.position.array;
    for (let i = 2; i < sa.length; i += 3) { sa[i] += .06; if (sa[i] > cam.position.z + 2) sa[i] -= 42; }
    sparks.geometry.attributes.position.needsUpdate = true;
    sparks.position.z = 0;
  }
  // The flash carries the cut from the lens into the tunnel.
  const f = Math.sin(Math.PI * Math.min(1, Math.max(0, thru)));
  flash.style.opacity = f;
  ctx.renderer.domElement.style.opacity = 1 - out * .55;
} });
