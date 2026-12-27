/* johnnynel.com: the two real 3D moments, drawn with three.js.
   1. Work with me: a liquid glass form that morphs as you scroll and bends the
      words "Scale Autonomously" behind it (real refraction, not a filter).
   2. The close: Johnny's orange glasses, modelled in Sculta (assets/3d/glasses.glb),
      turning into view and following the pointer.
   Each canvas only draws while it is on screen. Without WebGL the page keeps
   its poster versions, so nothing is ever missing. */
import * as THREE from '../vendor/three/three.module.min.js?v=b905a38055';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js?v=b905a38055';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js?v=b905a38055';

const dbg = (m) => window.__dbg && window.__dbg(m);
dbg('scenes.js loaded');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 860px)').matches;
const DPR = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

// --sc-p is the act's progress, written by the scroll engine on the act itself.
const progress = (act) => {
  const v = parseFloat(act.style.getPropertyValue('--sc-p'));
  if (!isNaN(v)) return v;
  const r = act.getBoundingClientRect(), span = r.height - innerHeight;
  return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
};
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

// Pointer, as -1..1 across the window, eased in the loop.
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => {
  pointer.tx = (e.clientX / innerWidth) * 2 - 1;
  pointer.ty = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

function makeRenderer(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(DPR);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.__failed = false;
  r.debug.onShaderError = () => { r.__failed = true; dbg('shader error'); };
  return r;
}
function envFor(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return tex;
}


/* The still poster only steps aside once a frame has really drawn. If WebGL
   fails part way (a shader that won't compile, a lost context), it comes back. */
function shown(holder, r) {
  if (r.__failed) { holder.classList.remove('is-3d'); holder.dataset.sceneFailed = '1'; return; }
  if (!holder.classList.contains('is-3d') && !holder.dataset.sceneFailed) { holder.classList.add('is-3d'); dbg('drawn: ' + holder.dataset.scene); }
}

/* ------------------------------------------------------------ liquid glass */
const NOISE = /* glsl */`
vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);}
vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=m289(i);
  vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 nm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=nm.x;p1*=nm.y;p2*=nm.z;p3*=nm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
uniform float uTime; uniform float uAmp; uniform float uFreq;
vec3 blob(vec3 p){
  vec3 n=normalize(p);
  float d=snoise(n*uFreq+vec3(uTime*.18,uTime*.11,-uTime*.07))*uAmp
         +snoise(n*uFreq*2.3-vec3(uTime*.09))*uAmp*.28;
  return p+n*d;
}`;

function typeTexture(w, h) {
  // The ground behind the glass: the section's blue and the community's name,
  // drawn large so the glass has something to bend.
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .5, w * .62);
  grad.addColorStop(0, '#2b8fe6'); grad.addColorStop(.55, '#0568c4'); grad.addColorStop(1, '#03417f');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(245,243,239,.95)';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const narrow = w / h < 1;
  const size = narrow ? w * .2 : h * .3;
  g.font = `400 ${size}px "Instrument Serif", Georgia, serif`;
  if (narrow) {
    g.fillText('Scale', w / 2, h * .4);
    g.fillText('Autono-', w / 2, h * .4 + size * .95);
    g.fillText('mously', w / 2, h * .4 + size * 1.9);
  } else {
    g.fillText('Scale', w / 2, h * .36);
    g.fillText('Autonomously', w / 2, h * .36 + size * .95);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function glassScene(holder) {
  const act = holder.closest('[data-sc-act]');
  const canvas = holder.querySelector('canvas');
  const renderer = makeRenderer(canvas, false);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  camera.position.set(0, 0, 10);

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }));
  plane.position.z = -4;
  scene.add(plane);

  const uniforms = { uTime: { value: 0 }, uAmp: { value: .18 }, uFreq: { value: 1.1 } };
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .035,
    transmission: 1, thickness: 1.8, ior: 1.38,
    dispersion: 2.2, iridescence: .35, iridescenceIOR: 1.25,
    clearcoat: 1, clearcoatRoughness: .04,
    attenuationColor: new THREE.Color('#d6ecff'), attenuationDistance: 5,
    envMapIntensity: 1.15,
  });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = NOISE + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `
        vec3 sN=normalize(position);
        vec3 sT=normalize(abs(sN.y)>.99?cross(sN,vec3(1.,0.,0.)):cross(sN,vec3(0.,1.,0.)));
        vec3 sB=cross(sN,sT);
        vec3 dP=blob(position);
        vec3 dT=blob(position+sT*.012);
        vec3 dB=blob(position+sB*.012);
        vec3 objectNormal=normalize(cross(dT-dP,dB-dP));
        if(dot(objectNormal,sN)<0.)objectNormal=-objectNormal;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=dP;');
  };
  const blobMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, small ? 48 : 72), mat);
  scene.add(blobMesh);

  // A soft key light for the highlights on the rim.
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 4, 6); scene.add(key);

  let w = 0, h = 0;
  const size = () => {
    w = holder.clientWidth; h = holder.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const ph = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * 14;
    plane.scale.set(ph * camera.aspect, ph, 1);
    if (plane.material.map) plane.material.map.dispose();
    const tw = Math.min(2048, Math.round(w * DPR)), th = Math.round(tw * h / w);
    plane.material.map = typeTexture(tw, th);
    plane.material.needsUpdate = true;
  };

  return {
    holder, size,
    draw(t) {
      const p = progress(act);
      const narrow = w / h < 1;
      const grow = ease(p / .35), settle = ease((p - .55) / .4);
      const s = lerp(.55, narrow ? .82 : 1.05, grow) * lerp(1, .9, settle);
      blobMesh.scale.setScalar(s);
      blobMesh.position.x = lerp(narrow ? 0 : 2.4, 0, grow) + pointer.x * .25;
      blobMesh.position.y = lerp(-1.4, narrow ? -.35 : -.15, grow) - pointer.y * .18 + lerp(0, narrow ? -.25 : 0, settle);
      blobMesh.rotation.y = p * 2.4 + t * .00006;
      blobMesh.rotation.x = p * .8 + pointer.y * .2;
      uniforms.uTime.value = reduce ? 0 : t * .001;
      // The form wobbles most mid-scroll and calms into a near sphere at the end.
      uniforms.uAmp.value = .1 + .26 * Math.sin(Math.PI * clamp01(p * 1.1)) ;
      uniforms.uFreq.value = lerp(.9, 1.7, p);
      renderer.render(scene, camera);
      shown(holder, renderer);
    },
  };
}

/* ---------------------------------------------------------------- glasses */
function glassesScene(holder, onReady) {
  const act = holder.closest('[data-sc-act]');
  const canvas = holder.querySelector('canvas');
  const renderer = makeRenderer(canvas, true);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 50);
  camera.position.set(0, .15, 9);

  const key = new THREE.DirectionalLight(0xfff1e0, 2.2); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x4fb0ff, 2.6); rim.position.set(-5, 2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x88a8ff, .35));

  const pivot = new THREE.Group();
  scene.add(pivot);
  let ready = false;

  new GLTFLoader().load(new URL('../assets/3d/glasses.glb', import.meta.url).href, (gltf) => {
    const model = gltf.scene;
    // Sculta writes Z-up; turn it so the lenses face the camera.
    const raw = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    if (raw.y > raw.z) model.rotation.x = -Math.PI / 2;
    model.updateMatrixWorld(true);
    const acetate = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e2560c'), roughness: .16, metalness: 0,
      clearcoat: 1, clearcoatRoughness: .06, sheen: .4, sheenColor: new THREE.Color('#ffb35c'),
      transmission: .18, thickness: .6, attenuationColor: new THREE.Color('#ff7a1a'), attenuationDistance: .8,
    });
    const lens = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9a7458'), roughness: .02, metalness: 0,
      transmission: 1, thickness: .05, ior: 1.5, transparent: true, opacity: .9,
      attenuationColor: new THREE.Color('#5a3a22'), attenuationDistance: .25, envMapIntensity: 1.4,
    });
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.material = /lens/i.test(o.name + (o.material && o.material.name)) ? lens : acetate;
    });
    const box = new THREE.Box3().setFromObject(model);
    const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    model.position.sub(c);
    const wrap = new THREE.Group(); wrap.add(model);
    wrap.scale.setScalar(3.2 / sz.x);
    pivot.add(wrap);
    ready = true;
    dbg('glasses loaded');
    onReady();
  });

  let w = 0, h = 0;
  const size = () => {
    w = holder.clientWidth; h = holder.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  return {
    holder, size,
    draw(t) {
      if (!ready) return;
      const p = act ? progress(act) : 1;
      const turn = ease(p / .6);
      const idle = reduce ? 0 : Math.sin(t * .0007) * .08;
      pivot.rotation.y = lerp(-2.4, .32, turn) + pointer.x * .45 + idle;
      pivot.rotation.x = lerp(.5, .12, turn) + pointer.y * .25;
      pivot.rotation.z = lerp(-.25, 0, turn);
      pivot.position.y = lerp(-.6, 0, turn) + (reduce ? 0 : Math.sin(t * .0011) * .05);
      renderer.render(scene, camera);
      shown(holder, renderer);
    },
  };
}

/* ------------------------------------------------------------------- loop */
function start() {
  dbg('start');
  const scenes = [];
  const glassHolder = document.querySelector('[data-scene="glass"]');
  if (glassHolder) scenes.push(glassScene(glassHolder));
  document.querySelectorAll('[data-scene="glasses"]').forEach((h) => {
    scenes.push(glassesScene(h, () => {}));
  });
  dbg('scenes: ' + scenes.length);
  if (!scenes.length) return;

  const live = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const s = scenes.find((x) => x.holder === e.target);
    if (e.isIntersecting) live.add(s); else live.delete(s);
  }), { rootMargin: '25% 0px' });
  scenes.forEach((s) => { s.size(); io.observe(s.holder); });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => scenes.forEach((s) => s.size()), 150); });

  const frame = (t) => {
    pointer.x += (pointer.tx - pointer.x) * .06;
    pointer.y += (pointer.ty - pointer.y) * .06;
    live.forEach((s) => { try { s.draw(t); } catch (e) { s.holder.classList.remove('is-3d'); s.holder.dataset.sceneFailed = '1'; live.delete(s); dbg('draw failed: ' + e.message); } });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

dbg('webgl: ' + hasWebGL());
if (hasWebGL()) {
  // The glass bends the community's name, so wait for the display font.
  const fonts = document.fonts && document.fonts.load ? document.fonts.load('400 120px "Instrument Serif"') : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => { try { start(); } catch (e) { dbg('start failed: ' + e.message); } }, start);
} else {
  document.documentElement.classList.add('no-webgl');
}
