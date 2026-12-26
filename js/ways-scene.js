/* Both ways, the 3D part: a typewriter and a laptop stand back to back on a
   turntable. As the page scrolls the table turns, the laptop opens and a glass
   lens reads the rows on its screen. Models: assets/3d/typewriter.glb and
   laptop.glb (made for this page, sizes in decimetres). Shade baked into the
   vertices; light, shadows and reflections are live. js/ways.js runs it. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
const R = Math.PI / 180;

// Where things stand on the table, and the page in the typewriter.
const R1 = 1.95, R2 = 1.55, HINGE = [.0, .1220, -1.057];
const COLS = 30, CW = .052, LINE = .1155, TOP = .30;
export const TEXT = ["I've run businesses both ways.", '', "I've grown businesses", 'by hiring people and now', 'I run one with AI agents,', 'so I look at a new tool', 'the way an owner would.'];
const KEYS = "ZXCVBNM,./ASDFGHJKL;'QWERTYUIOP\u00bd1234567890-";
export const ROWS_Y = [74, 100, 126, 152];   // the rows on the screen, in its 336 x 210 units

export function makeWays({ THREE, renderer, tw, lap, tex, shadows = 1024 }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .5, 60);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0, 0);

  /* ------------------------------------------------------- the studio */
  const room = new THREE.Scene(), panel = (w, h, x, y, z, c, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, .8, 0); room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x0a0f1a, side: THREE.BackSide })));
  { const fl = new THREE.Mesh(new THREE.CircleGeometry(12, 40), new THREE.MeshBasicMaterial({ color: 0x141c2c })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.2; room.add(fl); }
  panel(9, 5, -10, 2.2, 5, 0x9fb0cc, .55);     // dim walls, so dark sides still show their shape
  panel(9, 5, 10, 2.2, 6, 0x93a8cc, .22);
  panel(7, 4, -5, 8, 4, 0xfff0dc, 5.5);        // big soft light, high on the left
  panel(1.1, 7, 8, 3.5, 1, 0xa9c6ff, 9);       // tall cool strip on the right
  panel(9, 1.3, 1, 5.5, -8, 0xcfe0ff, 5.5);      // long strip behind, for the edges
  panel(1.0, 5, -8, 2.5, -3, 0xffd2a0, 4);     // warm strip, back left
  panel(6, .7, 0, .9, 9, 0xffb070, .9);        // a little warmth from the front
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(room, 0, .1, 50).texture; pm.dispose();
  scene.environment = env;

  const key = new THREE.DirectionalLight(0xfff6ea, 2.6); key.position.set(-3.6, 7.5, 5.2); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(shadows, shadows); key.shadow.bias = -.0006; key.shadow.normalBias = .012; key.shadow.radius = 3.2;
  Object.assign(key.shadow.camera, { left: -2.9, right: 2.9, top: 2.9, bottom: -2.9, near: 1, far: 18 });
  const rim = new THREE.DirectionalLight(0x8fb4ff, 1.5); rim.position.set(5, 3.2, -5); scene.add(rim);

  /* ---------------------------------------------------------- materials */
  const lit = { tw: { value: 1 }, lap: { value: 1 }, table: { value: 1 } }, press = { value: new THREE.Vector4(-9, 0, -9, 0) };
  // Fine grain, so no surface is perfect.
  const N = 128, gd = new Uint8Array(N * N * 4), rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  { const a = new Float32Array(N * N); for (const [step, amp] of [[2, .22], [8, .3], [32, .5]]) { const g = Array.from({ length: (N / step) ** 2 }, rnd), n = N / step;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / step, v = y / step, i = u | 0, j = v | 0, f = u - i, h = v - j, q = (a_, b_) => g[(b_ % n) * n + (a_ % n)]; a[y * N + x] += amp * lerp(lerp(q(i, j), q(i + 1, j), f), lerp(q(i, j + 1), q(i + 1, j + 1), f), h); } }
    for (let i = 0; i < N * N; i++) { gd[i * 4] = gd[i * 4 + 1] = gd[i * 4 + 2] = a[i] * 255; gd[i * 4 + 3] = 255; } }
  const grain = new THREE.DataTexture(gd, N, N, THREE.RGBAFormat); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.minFilter = THREE.LinearMipmapLinearFilter; grain.magFilter = THREE.LinearFilter; grain.generateMipmaps = true; grain.needsUpdate = true;

  /* Every surface: baked shade from the vertices, a light level per machine, a
     touch of uneven gloss; "extra" adds what one material needs. */
  function surface(m, who, { wear = .12, extra, uniforms = {}, keyed = false, name = '' } = {}) {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, { uLit: lit[who], uGrain: { value: grain }, uPress: press });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float shade; varying float vShade; varying vec3 vAt; ${keyed ? 'attribute float akey; uniform vec4 uPress; varying float vKey;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvShade = shade; vAt = position;${keyed ? 'vKey = step(abs(akey - uPress.x), .5) * uPress.y + step(abs(akey - uPress.z), .5) * uPress.w; transformed += vec3(0., -.075, -.012) * vKey;' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vShade; varying vec3 vAt; ${keyed ? 'varying float vKey;' : ''} uniform float uLit; uniform sampler2D uGrain;\n${extra && extra.head || ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat grainy = texture2D(uGrain, vAt.xy * .55 + vAt.z * .37).r + texture2D(uGrain, vAt.zy * 2.3 + vAt.x).r - 1.;\nroughnessFactor = clamp(roughnessFactor + grainy * ${wear.toFixed(3)}, .03, 1.);\n${extra && extra.rough || ''}`)
        .replace('#include <map_fragment>', `#include <map_fragment>\n${extra && extra.map || ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${extra && extra.glow || ''}`)
        .replace('#include <aomap_fragment>', `float sh = vShade * vShade * (3. - 2. * vShade); sh = mix(${name.startsWith('bar') ? '.8' : '0.'}, 1., mix(vShade, sh, .5));
          reflectedLight.indirectDiffuse *= sh; reflectedLight.directDiffuse *= mix(1., sh, .55); reflectedLight.directSpecular *= mix(1., sh, .7);
          float nv = saturate(dot(geometryNormal, geometryViewDir)); reflectedLight.indirectSpecular *= saturate(pow(nv + sh, exp2(-16. * material.roughness - 1.)) - 1. + sh);
          #ifdef USE_CLEARCOAT
            clearcoatSpecularIndirect *= mix(1., sh, .55);
          #endif
          ${name === 'screen' || name === 'glass' ? 'reflectedLight.directSpecular *= 0.; reflectedLight.directDiffuse *= 0.;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect *= 0.;\n#endif\n' : ''}
          reflectedLight.indirectDiffuse *= uLit; reflectedLight.directDiffuse *= uLit; reflectedLight.directSpecular *= uLit; reflectedLight.indirectSpecular *= uLit;
          #ifdef USE_CLEARCOAT
            clearcoatSpecularIndirect *= uLit; clearcoatSpecularDirect *= uLit;
          #endif`);
    };
    m.customProgramCacheKey = () => 'ways' + who + name + keyed + wear; m.name = name; return m;
  }
  const std = (o) => new THREE.MeshStandardMaterial(o), phy = (o) => new THREE.MeshPhysicalMaterial(o);
  const enamel = () => phy({ color: 0x0c0d10, roughness: .42, clearcoat: 1, clearcoatRoughness: .11 });
  const TW = {
    enamel: enamel(), nickel: std({ color: 0xd6cfc2, metalness: 1, roughness: .2 }), steel: std({ color: 0x77767a, metalness: 1, roughness: .42 }), bar: std({ color: 0xa8a7a8, metalness: 1, roughness: .34 }),
    gold: std({ color: 0xc79a4b, metalness: 1, roughness: .34 }), dark: std({ color: 0x0b0b0d, roughness: .85 }), rubber: std({ color: 0x121214, roughness: .6 }), platen: std({ color: 0x17171a, roughness: .55 }),
    felt: std({ color: 0x5a1712, roughness: 1 }), ribbon: std({ color: 0x0d0d10, roughness: .72, side: THREE.DoubleSide }), ribbonred: std({ color: 0x6d1510, roughness: .8, side: THREE.DoubleSide }),
    keytop: phy({ map: tex.keys, roughness: .5, clearcoat: 1, clearcoatRoughness: .04 }), keyred: phy({ map: tex.keys, roughness: .4, clearcoat: 1, clearcoatRoughness: .04 }), spacebar: phy({ color: 0x0b0b0d, roughness: .4, clearcoat: 1, clearcoatRoughness: .08 }),
  };
  const LP = {
    alu: std({ color: 0x8a8f98, metalness: 1, roughness: .4 }), pad: std({ color: 0x838892, metalness: 1, roughness: .34 }), dark: std({ color: 0x08080a, roughness: .7 }), well: std({ color: 0x0d0d0f, roughness: .6, metalness: .3 }),
    keycap: std({ map: tex.kb, roughness: .55 }), rubber: std({ color: 0x0c0c0d, roughness: .8 }), bezel: phy({ color: 0x030304, roughness: .3, clearcoat: 1, clearcoatRoughness: .03 }), lenscam: std({ color: 0x0a1020, roughness: .1 }),
  };
  const scr = { uAtlas: { value: tex.screen }, uOn: { value: 0 }, uShare: { value: 0 }, uQ: { value: new THREE.Vector4() }, uA: { value: new THREE.Vector4() }, uLens: { value: new THREE.Vector4(168, 74, 0, 0) }, uCaret: { value: 1 } };
  // What the laptop shows at a place on its screen, shared by the screen and the lens.
  const SHOW = `uniform sampler2D uAtlas; uniform float uOn, uShare, uCaret; uniform vec4 uQ, uA, uLens; varying vec2 vS;
    vec3 cellOf(vec2 s, vec2 c) { vec2 e = vec2(.6, .6); s = clamp(s, e, vec2(336., 210.) - e); return textureGrad(uAtlas, (s / vec2(336., 210.) + c) * .5, dFdx(vS) / vec2(672., 420.) * GX, dFdy(vS) / vec2(672., 420.) * GX).rgb; }
    float rowOn(vec4 m, vec2 s) { float k = s.y < 87. ? m.x : s.y < 113. ? m.y : s.y < 139. ? m.z : m.w; if (s.y < 58. || s.y > 168.) return 1.; return smoothstep(0., 1., (k * 1.35 * 210. - (s.x - 18.)) / 60.); }
    vec3 show(vec2 s) {
      vec3 q = mix(cellOf(s, vec2(0., 0.)), cellOf(s, vec2(1., 0.)), rowOn(uQ, s)), a = mix(cellOf(s, vec2(0., 1.)), cellOf(s, vec2(1., 1.)), rowOn(uA, s));
      vec3 c = mix(q, a, uShare); vec2 d = abs(s - vec2(130.5, 187.)); c = mix(c, vec3(1., .47, .1), uCaret * (1. - smoothstep(.7, 1.3, d.x)) * (1. - smoothstep(6.7, 7.3, d.y))); return c; }`;
  LP.screen = std({ color: 0x020203, roughness: .16 });

  // What the lit screen throws on the laptop itself.
  const SPILL = { alu: '.30', pad: '.34', keycap: '.16', well: '.10' };
  // The files hold whole numbers to stay small; open them out to real sizes here.
  function flat(from, mx) {
    const geo = new THREE.BufferGeometry(), at = new THREE.Vector3(), P = from.attributes.position, pos = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) at.fromBufferAttribute(P, i).applyMatrix4(mx).toArray(pos, i * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(from.index);
    for (const k of ['normal', 'uv', 'color']) if (from.attributes[k]) geo.setAttribute(k, from.attributes[k]);
    return geo;
  }
  function dress(gltf, mats, who) {
    const g = new THREE.Group(), parts = {};
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const n = o.material.name, geo = flat(o.geometry, o.matrixWorld), c = geo.attributes.color, sh = new Float32Array(c.count); for (let i = 0; i < c.count; i++) sh[i] = c.getX(i);
      geo.setAttribute('shade', new THREE.BufferAttribute(sh, 1)); geo.deleteAttribute('color');
      const keyed = /^keys/.test(o.name) || /^keys/.test(o.parent.name); if (keyed) { const k = new Float32Array(c.count); for (let i = 0; i < c.count; i++) k[i] = Math.round(c.getY(i) * 255); geo.setAttribute('akey', new THREE.BufferAttribute(k, 1)); }
      const id = n + (keyed ? '+' : ''); if (!mats[id]) mats[id] = mats[n].clone(); const m = mats[id];
      if (!m.userData.done) { m.userData.done = true;
        const o2 = { name: id, keyed, wear: { enamel: .10, nickel: .05, alu: .02, pad: .02, keytop: .1, bezel: 0, screen: 0 }[n] ?? .16 };
        if (n === 'keytop') o2.extra = { glow: 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .42, .08) * vKey * 1.6;' };
        if (SPILL[n] && who === 'lap') { o2.uniforms = { uOn: scr.uOn }; o2.extra = { head: 'uniform float uOn;', glow: `totalEmissiveRadiance += vec3(.10, .26, .82) * uOn * ${SPILL[n]} * exp(-1.15 * (vAt.z + 1.05)) * (1. - smoothstep(.9, 1.75, abs(vAt.x))) * smoothstep(.0, .13, vAt.y) * vShade;` }; }
        if (n === 'screen') { o2.uniforms = scr; o2.extra = { head: '#define GX 1.\n' + SHOW, glow: `vec3 px = show(vS); vec2 q = abs(vS - uLens.xy) - vec2(uLens.z * .5 - 20., 1.); float ld = length(max(q - vec2(0., 0.), 0.)) - 21.; px *= 1. - .5 * uLens.w * (1. - smoothstep(-6., 16., ld - 4.)); totalEmissiveRadiance += px * uOn;` }; }
        surface(m, who, o2);
        if (n === 'screen') { const f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.vertexShader = s.vertexShader.replace('varying float vShade;', 'varying float vShade; attribute vec2 uv; varying vec2 vS;'.replace('attribute vec2 uv; ', '')).replace('vShade = shade;', 'vShade = shade; vS = uv * vec2(336., 210.);'); }; }
      }
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !['screen', 'gold'].includes(n); mesh.receiveShadow = n !== 'screen';
      const p = o.parent && o.parent.name && o.parent !== gltf.scene ? o.parent.name : o.name.replace(/_\d+$/, '');
      if (!parts[p]) { parts[p] = new THREE.Group(); g.add(parts[p]); } parts[p].add(mesh);
    });
    return { g, parts };
  }
  const table = new THREE.Group(); scene.add(table);
  const T = dress(tw, TW, 'tw'), L = dress(lap, LP, 'lap');
  T.g.position.z = R1; table.add(T.g); L.g.position.z = -R2; L.g.rotation.y = Math.PI; table.add(L.g);
  // The lid turns round its hinge.
  const lid = new THREE.Group(); lid.position.fromArray(HINGE); L.g.add(lid); lid.add(L.parts.lid); L.parts.lid.position.fromArray(HINGE).multiplyScalar(-1);
  // The moving type bar turns round the middle of the basket.
  const bar = new THREE.Group(), swing = new THREE.Group(), PIV = [0, .60, -.23]; bar.position.set(0, 0, -.36); T.g.add(bar); swing.position.set(0, PIV[1], .13); bar.add(swing); swing.add(T.parts.bar); T.parts.bar.position.set(0, -PIV[1], .23);
  const bars = T.parts.bar.children.map((m) => m);

  /* ---------------------------------------------------------- the paper */
  const paper = { uTop: { value: 1 }, uAt: { value: new THREE.Vector2(2, 0) }, uPage: { value: tex.page } };
  const PW = 1.78; {
    const pts = [], r = .186, cy = 1.14, cz = -.80, lean = 23 * R; // along the sheet, 0 is where the letters strike
    const f0 = -7 * R; for (let i = 0; i <= 10; i++) { const f = lerp(-70 * R, lean, i / 10); pts.push([(f - f0) * r, cy + r * Math.sin(f), cz + r * Math.cos(f)]); }
    let [s, y, z] = pts[pts.length - 1], a = lean; for (let i = 0; i < 26; i++) { const d = .055; a += .0125; s += d; y += Math.cos(a) * d; z -= Math.sin(a) * d; pts.push([s, y, z]); }
    const nx = 8, P = [], S = [], I = []; pts.forEach(([s_, y_, z_]) => { for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * PW; P.push(x, y_, z_ + .004 * Math.cos(x * 1.7)); S.push(x, s_); } });
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < nx; i++) { const a_ = j * (nx + 1) + i, b = a_ + nx + 1; I.push(a_, a_ + 1, b, a_ + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(S, 2)); g.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3).fill(1), 1)); g.setIndex(I); g.computeVertexNormals();
    const m = std({ color: 0xf1ebdd, roughness: .82, side: THREE.DoubleSide });
    surface(m, 'tw', { name: 'paper', wear: .1, uniforms: paper, extra: { head: 'uniform float uTop; uniform vec2 uAt; uniform sampler2D uPage; varying vec2 vP;',
      map: `float t = uTop - vP.y; if (t < 0. || t > 3.) discard;
        float fib = texture2D(uGrain, vP * vec2(2.1, 1.3) + vec2(0., uTop * 1.3)).r - .5; diffuseColor.rgb *= 1. + fib * .10; diffuseColor.rgb *= mix(vec3(.93, .88, .78), vec3(1.), smoothstep(0., .05, min(t, .89 - abs(vP.x))));
        vec2 g = vec2(vP.x + ${(COLS * CW / 2).toFixed(4)}, t - ${TOP.toFixed(3)}) / vec2(${CW.toFixed(4)}, ${LINE.toFixed(4)});
        if (g.x > 0. && g.x < ${COLS}. && g.y > 0. && g.y < ${TEXT.length}.) { float row = floor(g.y), col = floor(g.x); float done = step(row + .5, uAt.x) + (1. - step(.5, abs(row - uAt.x))) * step(col + .5, uAt.y); float ink = texture2D(uPage, g / vec2(${COLS}., ${TEXT.length}.)).r * clamp(done, 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .034, .045), pow(ink, .75) * .95); }
        float s0 = vP.y; diffuseColor.rgb *= mix(.55, 1., smoothstep(-.10, .06, s0));` } });
    const f = m.onBeforeCompile; m.onBeforeCompile = (s_) => { f(s_); s_.vertexShader = s_.vertexShader.replace('varying float vShade;', 'varying float vShade; varying vec2 vP;').replace('vShade = shade;', 'vShade = shade; vP = uv;'); };
    // uv is only declared when a map asks for it.
    m.defines = { ...(m.defines || {}), USE_UV: '' };
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = true;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dm.onBeforeCompile = (s_) => { s_.uniforms.uTop = paper.uTop; s_.vertexShader = s_.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 suv; varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = suv.y;'); s_.fragmentShader = s_.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; uniform float uTop;').replace('void main() {', 'void main() {\nif (vT > uTop) discard;'); };
    g.setAttribute('suv', g.attributes.uv); mesh.customDepthMaterial = dm; T.parts.carriage.add(mesh);
  }
  LP.screen && (LP.screen.defines = { ...(LP.screen.defines || {}), USE_UV: '' });

  /* ------------------------------------------------------------ the lens */
  const SCW = 3.0, U = SCW / 336, SC0 = [0, .13 + .012 + .012 + .115, -1.042]; // screen's lower edge on the laptop
  const LW = 304, LH = 42, ZOOM = 1.62, LX = 168; const lens = new THREE.Group();
  {
    const w = LW * U, h = LH * U, rr = (s, w_, h_, r_) => { const x = -w_ / 2, y = -h_ / 2; s.moveTo(x + r_, y); s.lineTo(x + w_ - r_, y); s.absarc(x + w_ - r_, y + r_, r_, -Math.PI / 2, 0); s.absarc(x + w_ - r_, y + h_ - r_, r_, 0, Math.PI / 2); s.lineTo(x + r_, y + h_); s.absarc(x + r_, y + h_ - r_, r_, Math.PI / 2, Math.PI); s.absarc(x + r_, y + r_, r_, Math.PI, 1.5 * Math.PI); return s; };
    const o = rr(new THREE.Shape(), w + .085, h + .085, (h + .085) / 2 - .001), hole = rr(new THREE.Path(), w, h, h / 2 - .001); o.holes.push(hole);
    const rg = new THREE.ExtrudeGeometry(o, { depth: .02, bevelEnabled: true, bevelThickness: .03, bevelSize: .02, bevelSegments: 7, curveSegments: 20 }); rg.translate(0, 0, -.01);
    rg.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(rg.attributes.position.count).fill(1), 1));
    const ring = new THREE.Mesh(rg, surface(phy({ color: 0xff7416, transparent: true, metalness: .35, roughness: .3, clearcoat: 1, clearcoatRoughness: .05 }), 'lap', { name: 'ring', wear: .05 })); ring.castShadow = false;
    // A thin polished lip holds the glass.
    const li = rr(new THREE.Shape(), w + .012, h + .012, (h + .012) / 2 - .001); li.holes.push(rr(new THREE.Path(), w - .022, h - .022, (h - .022) / 2 - .001));
    const lg = new THREE.ExtrudeGeometry(li, { depth: .012, bevelEnabled: true, bevelThickness: .012, bevelSize: .006, bevelSegments: 3, curveSegments: 20 }); lg.translate(0, 0, .03);
    lg.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(lg.attributes.position.count).fill(1), 1));
    const lip = new THREE.Mesh(lg, surface(std({ color: 0xe9e2d6, transparent: true, metalness: 1, roughness: .16 }), 'lap', { name: 'lip', wear: .03 }));
    const gg = new THREE.ShapeGeometry(rr(new THREE.Shape(), w + .01, h + .01, h / 2), 20); gg.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count).fill(1), 1));
    const gm = phy({ color: 0x000000, roughness: .05, clearcoat: 1, clearcoatRoughness: .02, transparent: true });
    surface(gm, 'lap', { name: 'glass', wear: 0, uniforms: scr, extra: { head: `#define GX ${(1 / ZOOM).toFixed(4)}\n` + SHOW, glow: `vec2 lp = vS; vec2 hb = vec2(${LW / 2 - LH / 2}., 0.); vec2 dq = abs(lp) - hb; float dist = length(max(dq, 0.)) + min(max(dq.x, dq.y), 0.); dist = length(vec2(max(abs(lp.x) - hb.x, 0.), lp.y)); float e = clamp(dist / ${LH / 2}., 0., 1.); float bend = 1. + .55 * pow(e, 7.);
        vec2 at = vec2(uLens.x - ${LW / 2}. + 10. + (lp.x + ${LW / 2}. - 10.) / ${ZOOM}, uLens.y + lp.y * bend / ${ZOOM}); vec3 px = show(at); px = mix(px, px * vec3(.8, .88, 1.1), .25); px *= 1. - .45 * smoothstep(.72, 1., e); px += vec3(.35, .5, .8) * .22 * smoothstep(.86, .97, e) * step(lp.y, 0.); totalEmissiveRadiance += px * uOn;` } });
    const f = gm.onBeforeCompile; gm.onBeforeCompile = (s) => { f(s); s.vertexShader = s.vertexShader.replace('varying float vShade;', 'varying float vShade; varying vec2 vS;').replace('vShade = shade;', `vShade = shade; vS = vec2(position.x, -position.y) / ${U.toFixed(6)};`); };
    const glass = new THREE.Mesh(gg, gm); glass.position.z = .012; lens.add(ring, lip, glass); lens.userData = { ring, lip, glass, gm };
    const onScreen = new THREE.Group(); onScreen.position.set(SC0[0] - HINGE[0], SC0[1] - HINGE[1], SC0[2] - HINGE[2]); lid.add(onScreen); onScreen.add(lens);
  }

  /* ----------------------------------------------------------- the table */
  {
    const g = new THREE.CircleGeometry(4.15, 96); g.rotateX(-Math.PI / 2); g.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1));
    const m = std({ color: 0x0a0d15, roughness: .46, metalness: 0, transparent: true });
    surface(m, 'table', { name: 'table', wear: .05, uniforms: { uFloor: { value: tex.floor }, uTw: lit.tw, uLp: lit.lap, uScreen: scr.uOn }, extra: { head: 'uniform sampler2D uFloor; uniform float uTw, uLp, uScreen; float gTab;',
      map: `float rad = length(vAt.xz), ang = atan(vAt.x, vAt.z); float fw = fwidth(rad); gTab = texture2D(uFloor, vAt.xz / 8.4 + .5).r; gTab = gTab * gTab;
        float ln = 1. - smoothstep(0., fw * 1.2, abs(rad - 3.86) - .004); float tk = abs(fract(ang * ${(120 / (2 * Math.PI)).toFixed(5)}) - .5); float ta = (1. - smoothstep(.0, fwidth(ang) * ${(120 / (2 * Math.PI)).toFixed(3)} * 1.2 + .012, .5 - tk)) ; float big = step(.5, mod(floor(ang * ${(120 / (2 * Math.PI)).toFixed(5)} + .5), 5.)) ; float tin = step(mix(3.62, 3.74, big), rad) * step(rad, 3.86);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.32, .4, .55), max(ln * .7, ta * tin * .55)); diffuseColor.a *= 1.;`,
      glow: `vec2 fp = vAt.xz - vec2(0., -3.1); float fd = length(fp * vec2(.75, 1.)); totalEmissiveRadiance += vec3(.03, .09, .30) * uScreen * exp(-1.7 * fd) * gTab * .8;` } });
    const f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.fragmentShader = s.fragmentShader.replace(/float sh = vShade[^\n]*?, \.5\)\);/, 'float sh = mix(1., gTab, .97);'); };
    const top = new THREE.Mesh(g, m); top.receiveShadow = true; table.add(top);
    const pr = [[3.9, -.30], [4.17, -.30], [4.2, -.26], [4.2, -.04], [4.19, -.012], [4.15, 0]].map(([a, b]) => new THREE.Vector2(a, b)); const eg = new THREE.LatheGeometry(pr, 128); eg.setAttribute('shade', new THREE.Float32BufferAttribute(new Float32Array(eg.attributes.position.count).fill(1), 1));
    const em = surface(std({ color: 0x1a2236, metalness: .9, roughness: .34 }), 'table', { name: 'edge', wear: .1 }); table.add(new THREE.Mesh(eg, em));
  }

  /* --------------------------------------------------------------- typing */
  const type = { row: 2, col: 0, t: 0, wait: .5, k0: -9, a0: 0, k1: -9, a1: 0, x: 0, feed: 0, ang: 0, sw: 0, done: false };
  const barFor = (k) => (k < 0 || k > 44 ? -9 : (195 + 150 * ((k * 17) % 43) / 42) * R);
  const keyFor = (c) => (c === ' ' ? 60 : KEYS.indexOf(c.toUpperCase()));
  function typing(dt) {
    type.a0 = Math.max(0, type.a0 - dt * 9); type.a1 = Math.max(0, type.a1 - dt * 9); type.sw = Math.max(0, type.sw - dt * 11);
    type.wait -= dt;
    if (type.wait <= 0 && !type.done) {
      const line = TEXT[type.row];
      if (type.col >= line.length) { if (type.row === TEXT.length - 1) type.done = true; else { type.row++; type.col = 0; type.wait = .62; type.ret = 1; } }
      else { const c = line[type.col++], k = keyFor(c); type.k1 = type.k0; type.a1 = type.a0; type.k0 = k; type.a0 = 1; if (k < 45) { type.ang = barFor(k); type.sw = 1; } type.wait = .085 + .05 * ((type.col * 37 + type.row * 11) % 10) / 10 + (c === ' ' || c === ',' ? .05 : 0); }
    }
    const tx = -(type.col - COLS / 2 + .5) * CW, ty = type.row; const f = 1 - Math.exp(-dt * (Math.abs(tx - type.x) > .3 ? 9 : 34)); type.x += (tx - type.x) * f; type.feed += (ty - type.feed) * (1 - Math.exp(-dt * 12));
    return !(type.done && type.a0 + type.a1 + type.sw < .001 && Math.abs(tx - type.x) < .0005);
  }
  function jump(row, col) { type.row = row; type.col = col; type.x = -(col - COLS / 2 + .5) * CW; type.feed = row; }

  /* --------------------------------------------------------- one picture */
  const v = new THREE.Vector3(), tgt = new THREE.Vector3(), rows = { q: [0, 0, 0, 0], a: [0, 0, 0, 0], y: ROWS_Y[0], in: 0, share: 0 };
  // Each stop: page place, camera round, camera up, what it looks at (x, y, z), width and height that must fit.
  const STOPS = [
    [-.35, -52, 27, 0, .92, R1, 5.1, 3.6],
    [0, -30, 25, -.05, 1.05, R1, 4.8, 3.15],
    [.10, -20, 24, 0, 1.08, R1, 4.25, 3.0],
    [.20, 2, 26, 0, .85, .45, 5.9, 3.4],
    [.31, 27, 25, 0, 1.02, R2 - .2, 4.0, 2.95],
    [.40, 9, 19, .0, 1.34, R2 - 1.1, 3.28, 2.45],
    [.66, -9, 18, .0, 1.34, R2 - 1.1, 3.22, 2.4],
    [.74, -13, 18, .0, 1.34, R2 - 1.1, 3.22, 2.4],
    [.90, 6, 18, .0, 1.34, R2 - 1.1, 3.22, 2.4],
    [1, 20, 22, 0, 1.06, R2 - .3, 4.05, 2.9]];
  const box = { x: 0, y: 0, w: 1, h: 1, W: 1, H: 1 };
  function layout(W, H, rect) { Object.assign(box, { W, H }, rect); camera.aspect = W / H; }
  // The canvas is .way plus a margin all round (the same shares as .way__gl in site.css).
  const EDGE = { side: .16, top: .10, foot: .04 };
  function fit(W, H) {
    const w = W / (1 + 2 * EDGE.side), h = H / (1 + EDGE.top + EDGE.foot);
    layout(W, H, { x: w * EDGE.side, y: h * EDGE.top, w, h });
  }
  function at(p) { let i = 0; while (i < STOPS.length - 2 && p > STOPS[i + 1][0]) i++; const a = STOPS[i], b = STOPS[i + 1], t = seg(p, a[0], b[0]);
    // Hermite, so the camera never stops dead at a stop.
    const A = STOPS[Math.max(0, i - 1)], B = STOPS[Math.min(STOPS.length - 1, i + 2)], d = b[0] - a[0], t2 = t * t, t3 = t2 * t;
    return a.map((x, k) => { const m0 = i ? (b[k] - A[k]) / (b[0] - A[0]) * d : 0, m1 = i + 2 < STOPS.length ? (B[k] - a[k]) / (B[0] - a[0]) * d : 0; const lim = Math.abs(b[k] - x) * 1.5; const c = (m) => clamp(m, -lim, lim); return (2 * t3 - 3 * t2 + 1) * x + (t3 - 2 * t2 + t) * c(m0) + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * c(m1); }); }
  function frame(p, dt, time) {
    const s = at(p), az = s[1] * R, el = s[2] * R; tgt.set(s[3], s[4], s[5]);
    const ppu = Math.min(box.w / s[6], box.h / s[7]), dist = box.H / 2 / (Math.tan(camera.fov / 2 * R) * ppu);
    camera.position.set(tgt.x + dist * Math.sin(az) * Math.cos(el), tgt.y + dist * Math.sin(el), tgt.z + dist * Math.cos(az) * Math.cos(el)); camera.lookAt(tgt);
    camera.near = Math.max(.3, dist - 7); camera.far = dist + 12; camera.setViewOffset(box.W, box.H, box.W / 2 - (box.x + box.w / 2), box.H / 2 - (box.y + box.h / 2), box.W, box.H);
    const turn = ease(seg(p, .10, .30)); table.rotation.y = turn * Math.PI;
    // The typewriter goes dark while the lens reads, and comes back beside the laptop at the end.
    lit.tw.value = lerp(1, .15, ease(seg(turn, .35, .8))) * (1 - ease(seg(p, .35, .42))) + .6 * ease(seg(p, .91, 1)); lit.lap.value = lerp(.3, 1, ease(seg(turn, .15, .6)));
    key.target.position.set(0, .4, lerp(R1, R2, turn)); key.position.set(-3.6, 7.5, 5.2 + lerp(R1, R2, turn)); key.target.updateMatrixWorld();
    const open = ease(seg(p, .19, .33)); lid.rotation.x = lerp(90, -17, open) * R;
    scr.uOn.value = ease(seg(p, .27, .36));
    T.g.visible = p < .43 || p > .905;
    // Rows and the lens: which one is in turn follows the page, how it gets there follows the clock.
    const share = p >= .69, li = share ? [.71, .775, .835, .895].filter((x) => p >= x).length : [.4, .475, .55, .625].filter((x) => p >= x).length;
    const go = (cur, to, sp) => cur + (to - cur) * (1 - Math.exp(-dt * sp)); let moving = false;
    for (let i = 0; i < 4; i++) { const q = share || i < li ? 1 : 0, a = share && i < li ? 1 : 0; rows.q[i] = go(rows.q[i], q, 7); rows.a[i] = go(rows.a[i], a, 7); moving = moving || Math.abs(rows.q[i] - q) + Math.abs(rows.a[i] - a) > .002; }
    const y = ROWS_Y[Math.max(0, li - 1)], shown = p > .365 && p < .955 ? 1 : 0; rows.y = go(rows.y, y, 9); rows.in = go(rows.in, shown, 6); rows.share = go(rows.share, share ? 1 : 0, 8);
    moving = moving || Math.abs(rows.y - y) > .02 || Math.abs(rows.in - shown) > .002 || Math.abs(rows.share - (share ? 1 : 0)) > .002;
    scr.uQ.value.fromArray(rows.q); scr.uA.value.fromArray(rows.a); scr.uShare.value = rows.share; scr.uCaret.value = (time % 1.1) < .6 ? 1 : 0;
    const e = rows.in, up = (1 - e) * 60; scr.uLens.value.set(LX, rows.y, LW, e);
    lens.visible = e > .004; lens.position.set((LX - 168) * U + (1 - e) * .5, (210 - rows.y - up * 0) * U, .13 + (1 - e) * .55); lens.rotation.set(0, (1 - e) * -.5, (1 - e) * .05); lens.userData.gm.opacity = clamp(e * 1.4); lens.scale.setScalar(lerp(.8, 1, e)); for (const k of ['ring', 'lip']) { const m = lens.userData[k].material; m.opacity = clamp(e * 1.6); }
    // Typewriter.
    press.value.set(type.k0, ease(clamp(type.a0 * 1.2)), type.k1, ease(clamp(type.a1 * 1.2)));
    T.parts.carriage.position.x = type.x; paper.uAt.value.set(type.row, type.col); paper.uTop.value = TOP + (type.feed + .66) * LINE;
    bar.rotation.y = type.ang ? type.ang + Math.PI / 2 : 0; bar.rotation.y = -(270 * R - type.ang) * (type.ang ? 1 : 0) * -1; swing.rotation.x = -Math.sin(clamp(type.sw) * Math.PI) * 112 * R;
    T.parts.bar.visible = type.sw > .001; if (T.parts.spoolL) { T.parts.spoolL.rotation.y = 0; }
    return moving;
  }
  // The picture melts into the page at its foot and its sides.
  const soft = { uFoot: { value: new THREE.Vector2(.005, .115) }, uSide: { value: new THREE.Vector2(.0, .10) } }, veil = new THREE.Scene(), flatCam = new THREE.Camera();
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const q = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: soft, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor,
      vertexShader: 'varying vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform vec2 uFoot, uSide; varying vec2 vU; void main() { gl_FragColor = vec4(0., 0., 0., smoothstep(uFoot.x, uFoot.y, vU.y) * smoothstep(uSide.x, uSide.y, min(vU.x, 1. - vU.x))); }' })); q.frustumCulled = false; veil.add(q); }
  const render = () => { renderer.autoClear = true; renderer.render(scene, camera); renderer.autoClear = false; renderer.render(veil, flatCam); renderer.autoClear = true; };
  const api = { scene, camera, soft,  layout, frame, typing, jump, type, parts: { T, L, lens, scr }, fit, ready: () => Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(veil, flatCam)]), render };
  return api;
}
