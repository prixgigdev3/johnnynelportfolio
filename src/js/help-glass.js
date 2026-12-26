/* The glass strips on Johnny's signature photo ("I'll help you build your own
   agents"). The picture is his own: panes of ribbed glass on either side of him
   that repeat his shoulders, arms and hands. Here the outer panes start tucked
   in behind the inner ones and slide out as you scroll, until the picture is
   exactly his. What each pane holds sways a little, and a light runs down the
   edges. His body, head, raised arm and pencil never move.
   The picture itself, one small sheet and one shader; no library. It draws only
   while the section is on screen, lowers its sharpness on a slow phone, and
   where it can't run (no WebGL 2, reduced motion, data saver) the picture
   stays as it is. It gives its graphics memory back when the section is far
   away, so the typewriter and laptop have it to themselves, and starts again
   if the phone took it. Units: pixels of the picture, 1024 x 1310. */
export const GLSL = `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uMan, uArm; uniform float uOpen, uFlow, uShine, uLod;
const vec2 PIC = vec2(1024., 1310.), AT = vec2(730., 28.), TILE = vec2(104., 418.);
// the glass edges, from him outwards
const float L[7] = float[7](376.5, 330., 287., 245., 203.5, 168.5, 110.), R[8] = float[8](643., 681., 717.5, 753.5, 789.5, 828.5, 859., 916.);
float inb(vec2 u) { return step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); }
vec4 pic(vec2 p) { vec2 u = p / PIC; return textureLod(uMan, u, uLod) * inb(u); }
// the picture without the raised arm: what the glass holds behind it
vec4 back(vec2 p) { vec2 u = (p - AT) / TILE; if (inb(u) < .5) return pic(p); return textureLod(uArm, vec2(clamp(u.x, .005, .995) * .5, u.y), 0.); }
// One pane. a and b are its inner and outer edge, s its side (-1 left, 1 right), n how many panes slide out before it, w how much it bends.
vec4 pane(vec4 under, vec2 p, float a, float b, float s, float n, float w, float k) {
  float shut = 1. - uOpen; vec2 q = p + vec2(s, -1.) * n * shut * vec2(25., 20.);
  float t = (q.x - a) / (b - a), edge = 4. / abs(b - a); if (t < edge - .08 || t > 1. + edge + .05) return under;
  vec2 g = q; g.x += w * sin(3.14159 * clamp(t, 0., 1.)) * sin(uFlow * .9 + k * 1.7 + q.y / 230.);
  vec4 c = back(g); if (w > 3.) { float d = w * .22 * sin(3.14159 * clamp(t, 0., 1.)); c.r = back(g + vec2(d, 0.)).r; c.b = back(g - vec2(d, 0.)).b; }
  float line = exp(-pow((q.x - b) / 1.8, 2.)) * exp(-pow((p.y - uShine) / 150., 2.)), sheen = exp(-pow((p.y + (p.x - 512.) * .4 - uShine) / 170., 2.)) * smoothstep(0., 1., t);
  float add = min(1., (line * .68 + sheen * .09) * c.a); c = vec4(c.rgb * (1. - add * .5) + add * vec3(.92, .96, 1.), c.a + (1. - c.a) * add);
  c *= mix(1., smoothstep(0., .75, uOpen * 1.25 - n * .06), step(.5, n)) * clamp((1. + edge - t) * abs(b - a) / exp2(uLod) + .5, 0., 1.);
  return c + under * (1. - c.a);
}
void main() {
  vec2 p = vP; vec4 c = vec4(0.);
  if (p.x < L[0] - 4.) {
    for (int i = 5; i >= 0; i--) c = pane(c, p, L[i], L[i + 1], -1., max(0., float(i - 1)), i < 2 ? 1.4 : 5. + float(i) * .6, float(i));
  } else if (p.x > R[0] + 4.) {
    for (int i = 6; i >= 0; i--) c = pane(c, p, R[i], R[i + 1], 1., max(0., float(i - 3)), i < 1 ? 1.4 : 3.6 + float(i) * .5, float(i) + 9.);
  } else c = back(p);
  vec2 u = (p - AT) / TILE; if (inb(u) > .5) { vec4 f = pic(p) * textureLod(uArm, vec2(.5 + clamp(u.x, .005, .995) * .5, u.y), 0.).a; c = f + c * (1. - f.a); }
  o = c;
}`;
export const VERT = `#version 300 es
in vec2 a; out vec2 vP; uniform vec4 uR; void main() { vP = uR.xy + (a * vec2(.5, -.5) + .5) * uR.zw; gl_Position = vec4(a, 0., 1.); }`;
export const PIC = { w: 1024, h: 1310 }, PANES = { x: 100, y: 20, w: 830, h: 1290 };
export const open = (p) => { const t = Math.min(1, Math.max(0, p / .8)); return .2 + .8 * t * t * (3 - 2 * t); };
export const shine = (p) => 80 + 900 * p;

export function glass(gl, picture, arm) {
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, GLSL]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); });
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('glass: ' + gl.getProgramInfoLog(pr));
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['uR', 'uMan', 'uArm', 'uOpen', 'uFlow', 'uShine', 'uLod'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
  [[picture, gl.LINEAR_MIPMAP_LINEAR], [arm, gl.LINEAR]].forEach(([load, min], i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); load(gl); if (!i) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(u.uMan, 0); gl.uniform1i(u.uArm, 1);
  return (w, h, see, wide, flow, sh) => {
    gl.viewport(0, 0, w, h); gl.uniform4f(u.uR, PANES.x, PANES.y, PANES.w, see); gl.uniform1f(u.uLod, Math.max(0, Math.log2(PANES.w / w)));
    gl.uniform1f(u.uOpen, wide); gl.uniform1f(u.uFlow, flow); gl.uniform1f(u.uShine, sh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function start(help, over) {
  const man = help.querySelector('.help__man'), still = man.querySelector('.help__still'), stage = help.querySelector('[data-sc-stage]');
  const c = document.createElement('canvas'); c.className = 'help__gl';
  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'default' });
  if (!gl) return null;
  const load = (src) => { const i = new Image(); i.decoding = 'async'; i.src = src; return i.decode().then(() => i); };
  const SHARP = [3, 2.4, 2, 1.6, 1.25, 1]; let step = 0, draw, seen = false, raf = 0, last = 0, w = 0, h = 0, p = 0, flow = 0, stir = 0, slow = 0, n = 0, before = 0, held = 0, done = false;
  let see = PANES.h;
  const progress = () => parseFloat(help.style.getPropertyValue('--sc-p')) || 0;
  function size() {
    const box = man.offsetWidth / PIC.w; if (!box) return;
    see = Math.max(200, Math.min(PANES.h, Math.ceil((man.parentElement.clientHeight - man.offsetTop) / box) - PANES.y + 4)); c.style.height = see / PIC.h * 100 + '%';   // no further down than the page shows
    const r = Math.min(SHARP[step], window.devicePixelRatio || 1); w = Math.round(PANES.w * box * r); h = Math.round(see * box * r);
    if (c.width !== w) c.width = w; if (c.height !== h) c.height = h;
  }
  let off = false; const ears = new AbortController();
  // why: 'far' gives the memory back, 'lost' means the phone took it, 'slow' means the still is better here.
  function quit(why) {
    if (off) return; off = true; cancelAnimationFrame(raf); raf = 0; seen = false; draw = null; io.disconnect(); ears.abort(); c.remove(); man.classList.remove('is-gl');
    const x = !gl.isContextLost() && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); over(why);
  }
  // Two thirds of a second at a time. Too slow: less sharp. No quicker for it: the phone is saving power, so
  // the sharpness goes back and stays. Far too slow at the least: the still.
  function judge(ms) {
    if (done) return; slow += ms; if (++n < 40) return; const avg = slow / n; slow = n = 0;
    if (before && avg > before * .85 && avg < 45) { step = held; done = true; return size(); }
    if (avg > 90 && step === SHARP.length - 1) return quit('slow');
    if (avg > 26 && step < SHARP.length - 1) { held = step; before = avg; const own = Math.min(SHARP[step], window.devicePixelRatio || 1); while (step < SHARP.length - 1 && SHARP[step] >= own) step++; if (avg > 42 && step < SHARP.length - 1) step++; size(); } else before = 0;
  }
  const paint = () => draw(w, h, see, open(p), flow, shine(p));
  function tick(now) {
    raf = 0; if (!seen || !draw) return; const ms = Math.min(now - last || 16, 100), dt = ms / 1000; last = now;
    const to = progress(), was = p; p += (to - p) * (1 - Math.exp(-dt * 7)); const v = Math.min(1, Math.abs(p - was) / dt * 1.6);
    stir += (v - stir) * (1 - Math.exp(-dt * (v > stir ? 7 : 1.5))); flow += dt * (.45 + 1.8 * stir);
    paint(); if (ms < 100) judge(ms); if (draw) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (seen && draw && !raf && !document.hidden) { last = 0; slow = n = 0; raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); });
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); quit('lost'); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && gl.isContextLost()) quit('lost'); else wake(); }, { signal: ears.signal });
  window.addEventListener('resize', () => { if (draw) { size(); if (!raf && w) paint(); } }, { signal: ears.signal });
  const put = (i) => (g) => { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); };
  still.loading = 'eager';
  Promise.all([still.decode().then(() => still), load(still.dataset.arm)]).then(([a, b]) => {
    if (off) return; draw = glass(gl, put(a), put(b));
    p = progress(); size(); paint(); man.appendChild(c); man.classList.add('is-gl'); io.observe(stage);
  }).catch(() => quit('lost'));
  return quit;
}
if (typeof document !== 'undefined') {
  const help = document.getElementById('help'), save = navigator.connection && navigator.connection.saveData;
  if (help && !save && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    let quit = null, near = false, tries = 0, slow = false;
    const go = () => { if (near && !quit && !slow && tries < 6 && !document.hidden) quit = start(help, (why) => { quit = null; if (why === 'slow') slow = true; if (why === 'lost') { tries++; setTimeout(go, 500 * tries); } }); };
    new IntersectionObserver((e) => { near = e[e.length - 1].isIntersecting; if (near) go(); else if (quit) quit('far'); }, { rootMargin: '200% 0px' }).observe(help);
    document.addEventListener('visibilitychange', () => setTimeout(go, 300));
  }
}
