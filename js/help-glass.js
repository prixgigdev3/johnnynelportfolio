/* Glass on the signature photo ("I'll help you build your own agents").
   A clear layer lies over his shoulders, back and arms. Where it is, his
   outline softens and pales, the way frosted glass does it; its edge catches
   the light. It starts flat on him, lifts off as you scroll, and a window's
   reflection slides across it. His head, hand and pencil stay in front of it.
   One photo, one small map and one shader; no library. It draws only while the
   section is on screen, lowers its sharpness on a slow phone, and where it
   can't run (no WebGL 2, reduced motion, data saver) the still picture of the
   same scene, made from this same shader, stays. Units: pixels of the photo,
   900 x 1792. */
export const GLSL = `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uMan, uMap; uniform float uLift, uFlow, uShine;
float inb(vec2 u) { return step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); }
float fall(float hi, float lo, float x) { return 1. - smoothstep(lo, hi, x); }
const vec3 PALE = vec3(.79, .85, .95);
vec4 him(vec2 p, float lod) { vec2 u = p / vec2(900., 1120.); if (inb(u) < .5) return vec4(0.); vec4 c = textureLod(uMan, u, lod); float m = smoothstep(420., 1000., p.y);
  c.rgb = mix(c.rgb, PALE * c.a * .56, m * .70); return c * (1. - .35 * m); }                      // he pales into the glass on the way down
vec2 map(vec2 p) { return textureLod(uMap, (p + 250.) / vec2(1400., 1620.), 0.).rg; }                 // r: where the glass is, g: his head, hand and pencil, which stay in front of it
float fore(vec2 p) { return map(p).g; }
vec4 bod(vec2 p, float lod) { return him(p, lod) * (1. - fore(p)); }
float cov(vec2 p) { vec2 h = vec2(2.6, 0.); return (map(p + h.xy).r + map(p - h.xy).r + map(p + h.yx).r + map(p - h.yx).r) * .25; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
vec4 frost(vec2 p, vec2 r, vec2 ax) { vec4 s = vec4(0.); float l = log2(max(r.y, 1.) * .8), j = hash(gl_FragCoord.xy) * 6.283, wt = 0.;
  for (int i = 0; i < 24; i++) { float k = sqrt((float(i) + .5) / 24.), a = float(i) * 2.39996 + j * .22; vec2 q = vec2(cos(a), sin(a)) * k * r; q = ax * q.x + vec2(-ax.y, ax.x) * q.y; float w = exp(-k * k * 1.6); s += bod(p + q, l) * w; wt += w; }
  return s / wt; }
vec3 room(vec3 r) {
  vec3 c = mix(vec3(.02, .06, .20), vec3(.16, .36, .78), smoothstep(-.9, .9, -r.y));
  float w = smoothstep(.22, .52, -r.y) * fall(.98, .80, -r.y) * smoothstep(-.95, -.55, r.x) * fall(.95, .5, r.x);
  c += vec3(.95, .98, 1.) * w * 1.5; c += vec3(.85, .93, 1.) * fall(.10, .0, abs(r.y - .62)) * .9; return c; }
float spot(vec2 p, vec2 c, vec2 r) { vec2 d = (p - c) / r; return exp(-dot(d, d)); }
vec4 over(vec4 a, vec4 b) { return a + b * (1. - a.a); }
void main() {
  vec2 p = vP; float up = uLift; vec4 hand = him(p, 0.) * fore(p), me = bod(p, 0.);
  // the glass rides a little off him: it slides outwards and swells as it lifts
  vec2 c = vec2(430., 600.), q = (p - c - vec2(-10., 2.) * up) / (1. + .058 * up) + c; q += vec2(sin(q.y / 74. + uFlow * .9), cos(q.x / 66. - uFlow * .7)) * (2.5 + 4. * up);
  float C = cov(q); vec4 res = me;
  if (C > .004) {
    float low = fall(1000., 860., p.y); vec2 e = vec2(6., 0.); vec2 g = vec2(cov(q + e.xy) - cov(q - e.xy), cov(q + e.yx) - cov(q - e.yx)) / 12.; float gl = max(length(g), 1e-4); vec2 n = -g / gl; // n points away from him
    // which parts are soft and which stay clear: this drifts as you scroll
    float wet = smoothstep(.26, .56, ns(q / vec2(200., 230.) + vec2(1.7, 5.3 - uFlow * .16)) + .34 * spot(q, vec2(165., 610.), vec2(120., 130.)) + .30 * spot(q, vec2(705., 460.), vec2(120., 130.)) + .24 * spot(q, vec2(625., 780.), vec2(80., 150.)) - .22 * spot(q, vec2(330., 330.), vec2(150., 90.))), on = smoothstep(.004, .10, C);
    vec2 ax = normalize(mix(vec2(.2, .98), vec2(q.x < 430. ? -.46 : .46, .89), fall(720., 560., q.y)));
    vec2 wv = (vec2(ns(p / 80. + uFlow * .2), ns(p / 80. + 9. - uFlow * .17)) - .5) * 30.;
    float s = 1. - smoothstep(.10, .92, C), k = s * s;                                            // 0 on his back, 1 at the glass's own edge
    vec2 at = p + wv * wet * (1. - k) - n * (3. + 20. * s * k) - vec2(-8., -4.) * up;
    float deep = 1. - smoothstep(.90, 1., C), amt = on * max(max(wet * fall(1., .84, C), deep), max(.96 * smoothstep(.25, .75, spot(q, vec2(176., 640.), vec2(118., 150.))), .85 * smoothstep(.35, .85, spot(q, vec2(725., 470.), vec2(80., 90.)))));
    vec4 soft = amt < .004 ? me : frost(at, vec2(66., 15.) * mix(.18, 1., wet), ax);
    vec4 b = mix(me, soft, amt);
    float ds = cov(q - vec2(10., 26.) * (.3 + up)); b.rgb *= 1. - .30 * up * smoothstep(.1, .5, ds) * fall(1., .7, ds) * low;      // its shade on him
    float veil = smoothstep(.06, .34, C) * mix(mix(.05, .42, wet) * (.8 + .4 * ns(q / 60.)), .30, me.a) * mix(.55, 1., low);
    res = over(b, vec4(PALE, 1.) * veil * (1. - .35 * k));
    // the light the glass catches along its round edge
    float th = s * s * 1.42; vec3 N = normalize(vec3(n * sin(th) + wv * .008 * (1. - s), cos(th))); float body = smoothstep(.06, .16, C) * low;
    vec3 add = room(reflect(vec3(0., 0., -1.), N)) * (.02 + .98 * pow(1. - N.z, 3.)) * .8;
    add += vec3(1.) * exp(-pow((dot(N.xy, normalize(vec2(-.5, -.87))) - .60) / .09, 2.)) * .62 + vec3(.78, .9, 1.) * exp(-pow((dot(N.xy, normalize(vec2(.45, .9))) - .74) / .09, 2.)) * .34;
    float line = fall(2.6, .4, abs(C - .14) / gl) * step(.0012, gl); add += vec3(.93, .97, 1.) * line * (.05 + .95 * pow(abs(dot(n, normalize(vec2(-.45, -.9)))), 2.2));
    float show = smoothstep(.30, .60, ns(q / 140. + vec2(3., uFlow * .12))) * mix(.45, 1., fall(860., 520., p.y)) * body * mix(.5, 1., up); add *= show;
    // a window's reflection sliding over the glass in front of his back
    float w = q.x * .86 + q.y * .50 + 34. * sin(q.y / 150. + uFlow * .5) + 16. * sin(q.x / 70. - uFlow * .4) - uShine; float pane = smoothstep(0., 16., w) * fall(210., 120., w) + .55 * smoothstep(250., 262., w) * fall(300., 276., w);
    add += vec3(.80, .89, 1.) * pane * .105 * smoothstep(.25, .9, C) * fall(880., 560., p.y);
    float la = clamp(max(add.r, max(add.g, add.b)), 0., 1.); res = vec4(res.rgb * (1. - la * .5) + min(add, 1.), res.a + (1. - res.a) * la);
  }
  o = over(hand, res);
}
`;
export const VERT = `#version 300 es
in vec2 a; out vec2 vP; uniform vec4 uR;
void main() { vP = uR.xy + vec2(a.x * .5 + .5, .5 - a.y * .5) * uR.zw; gl_Position = vec4(a, 0., 1.); }`;

// What is drawn: a frame a little wider than he is.
export const BOX = { x: -200, y: -10, w: 1300, h: 1010 };
// From the section's progress (0-1): how far the glass has lifted, and where the reflection is.
export const lift = (p) => { const u = Math.max(0, Math.min(1, (p - .08) / .84)); return u * u * (3 - 2 * u); };
export const shine = (p) => 90 + 700 * p;

export function glass(gl, picture, map) {
  const make = (kind, src) => { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(), v = make(gl.VERTEX_SHADER, VERT), f = make(gl.FRAGMENT_SHADER, GLSL);
  gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('glass: ' + gl.getShaderInfoLog(f));
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['uR', 'uMan', 'uMap', 'uLift', 'uFlow', 'uShine'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
  [[picture, gl.LINEAR_MIPMAP_LINEAR], [map, gl.LINEAR]].forEach(([load, min], i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); load(gl); if (!i) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(u.uMan, 0); gl.uniform1i(u.uMap, 1); gl.uniform4f(u.uR, BOX.x, BOX.y, BOX.w, BOX.h);
  return (w, h, up, flow, sh) => {
    gl.viewport(0, 0, w, h); gl.uniform1f(u.uLift, up); gl.uniform1f(u.uFlow, flow); gl.uniform1f(u.uShine, sh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function start(help) {
  const man = help.querySelector('.help__man'), still = man.querySelector('.help__still'), stage = help.querySelector('[data-sc-stage]');
  const c = document.createElement('canvas'); c.className = 'help__gl';
  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'default' });
  if (!gl) return;
  const load = (src) => { const i = new Image(); i.decoding = 'async'; i.src = src; return i.decode().then(() => i); };
  const SHARP = [3, 2.4, 2, 1.6, 1.25, 1]; let step = 0, draw, seen = false, raf = 0, last = 0, w = 0, h = 0, p = 0, flow = 0, stir = 0, slow = 0, n = 0, before = 0, held = 0, done = false;
  const progress = () => parseFloat(help.style.getPropertyValue('--sc-p')) || 0;
  function size() {
    const box = man.offsetWidth / 900; if (!box) return;
    const r = Math.min(SHARP[step], window.devicePixelRatio || 1); w = Math.round(BOX.w * box * r); h = Math.round(BOX.h * box * r);
    if (c.width !== w) c.width = w; if (c.height !== h) c.height = h;
  }
  function quit() { cancelAnimationFrame(raf); raf = 0; seen = false; draw = null; io.disconnect(); c.remove(); man.classList.remove('is-gl'); }
  // Two thirds of a second at a time. Too slow: less sharp. No quicker for it: the phone is saving power, so
  // the sharpness goes back and stays. Far too slow at the least: the still.
  function judge(ms) {
    if (done) return; slow += ms; if (++n < 40) return; const avg = slow / n; slow = n = 0;
    if (before && avg > before * .85 && avg < 45) { step = held; done = true; return size(); }
    if (avg > 50 && step === SHARP.length - 1) return quit();
    if (avg > 26 && step < SHARP.length - 1) { held = step; before = avg; const own = Math.min(SHARP[step], window.devicePixelRatio || 1); while (step < SHARP.length - 1 && SHARP[step] >= own) step++; if (avg > 42 && step < SHARP.length - 1) step++; size(); } else before = 0;
  }
  const paint = () => draw(w, h, lift(p), flow + 1.2, shine(p));
  function tick(now) {
    raf = 0; if (!seen || !draw) return; const ms = Math.min(now - last || 16, 100), dt = ms / 1000; last = now;
    const to = progress(), was = p; p += (to - p) * (1 - Math.exp(-dt * 7)); const v = Math.min(1, Math.abs(p - was) / dt * 1.6);
    stir += (v - stir) * (1 - Math.exp(-dt * (v > stir ? 7 : 1.5))); flow += dt * (.45 + 1.8 * stir);
    paint(); if (ms < 100) judge(ms); if (draw) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (seen && draw && !raf && !document.hidden) { last = 0; slow = n = 0; raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); });
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); quit(); });
  document.addEventListener('visibilitychange', wake); window.addEventListener('resize', () => { if (draw) { size(); if (!raf && w) paint(); } });
  const put = (i, soft) => (g) => { g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, soft ? g.BROWSER_DEFAULT_WEBGL : g.NONE); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, soft); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); };
  Promise.all([load(still.dataset.clean), load(still.dataset.map)]).then(([a, b]) => {
    draw = glass(gl, put(a, true), put(b, false));
    p = progress(); size(); paint(); man.appendChild(c); man.classList.add('is-gl'); io.observe(stage);
  }).catch(() => { draw = null; c.remove(); });
}
if (typeof document !== 'undefined') {
  const help = document.getElementById('help'), save = navigator.connection && navigator.connection.saveData;
  if (help && !save && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const near = new IntersectionObserver((e) => { if (e.some((i) => i.isIntersecting)) { near.disconnect(); start(help); } }, { rootMargin: '200% 0px' });
    near.observe(help);
  }
}
