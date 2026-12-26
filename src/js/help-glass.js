/* Help: a ribbon of liquid glass that runs through Johnny's photo. It comes in
   from the left as his signature writes itself, crosses in front of him, bends
   what is behind it, and leaves behind his raised arm. His head stays clear.
   One picture and one shader; no library. It draws only while the section is on
   screen, lowers its sharpness on a slow phone, and where it can't run (no
   WebGL 2, reduced motion, data saver) the still picture of the same scene,
   made from this same shader, stays. Units: pixels of the photo, 900 x 1792. */
export const GLSL = `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uMan; uniform float uPx, uTip, uFlow; uniform vec2 uN[36];
const float X0 = -2150., DX = 150.;
vec4 man(vec2 p, float lod) { vec2 u = p / vec2(900., 1120.); return u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1. ? vec4(0.) : textureLod(uMan, u, lod); }
// The ribbon's middle line and half width at x: a smooth curve through the 36 points the page moves. xy = value, zw = slope.
vec4 rib(float x) {
  float u = clamp((x - X0) / DX, 1., 33.999), i = floor(u), f = u - i; int k = int(i);
  vec2 a = uN[k - 1], b = uN[k], c = uN[k + 1], d = uN[k + 2]; float g = 1. - f, f2 = f * f, f3 = f2 * f;
  return vec4((a * g * g * g + b * (3. * f3 - 6. * f2 + 4.) + c * (3. * (f + f2 - f3) + 1.) + d * f3) / 6., (-a * g * g + b * (3. * f2 - 4. * f) + c * (1. + 2. * f - 3. * f2) + d * f2) * .5 / DX);
}
// 1 where he is in front of the glass (the raised arm), 0 where the glass is in front of him
float front(vec2 p) { return smoothstep(626., 628., p.x); }
// He turns to clear air on the way down.
float air(float y) { return clamp(1.12 - max(y - 430., 0.) / 1050., 0., 1.); }
// The room the glass mirrors: a big soft window above, a thin lamp to the side, blue all round.
vec3 room(vec3 r) {
  vec3 c = mix(vec3(.02, .06, .20), vec3(.16, .36, .78), smoothstep(-.9, .9, -r.y));
  float w = smoothstep(.22, .52, -r.y) * smoothstep(.98, .80, -r.y) * smoothstep(-.95, -.55, r.x) * smoothstep(.95, .5, r.x);
  c += vec3(.95, .98, 1.) * w * 1.5;
  c += vec3(.85, .93, 1.) * smoothstep(.10, .0, abs(r.y - .62)) * .9;
  return c;
}
void main() {
  vec2 p = vP; vec4 R = rib(p.x); float sl = R.z, len = sqrt(1. + sl * sl), w = R.y;
  float v = (p.y - R.x) / len;                                    // across the ribbon
  float tx = max(p.x - (uTip - w), 0.); float dist = tx > 0. ? length(vec2(tx, v)) : abs(v); float d = dist - w;
  float s = clamp(dist / w, 0., 1.); vec2 t = normalize(vec2(1., sl)), nn = vec2(-t.y, t.x);
  vec2 n2 = tx > 0. ? normalize(t * tx + nn * v) : nn * sign(v); // which way the surface falls away
  float a = uPx * .8, in_ = smoothstep(a, -a, d), fr = front(p); vec4 me = man(p, 0.); float solid = me.a; me *= air(p.y);
  // his back, with the ribbon's shadow and the light it focuses
  float sv = (p.y - 34. - rib(p.x - 12.).x) / len, gone = smoothstep(uTip + 30., uTip - 60., p.x);
  float sh = (1. - smoothstep(-w * .5, w + 34., abs(sv))) * .55 * gone, gs = smoothstep(540., 720., p.x), pg = sh * mix(.45, .10, gs);
  float ca = exp(-pow((sv - w * .80) / 20., 2.)) * gone * .10 * (1. - gs);
  vec4 veil = vec4(vec3(.6, .8, 1.) * ca, 1. - (1. - pg) * (1. - ca * .7));   // the same two on the page round him
  vec4 back = vec4(me.rgb * (1. - sh * (1. - fr)) + veil.rgb, me.a + (1. - me.a) * veil.a);
  vec4 res = back;
  if (in_ > 0.) {
    float k = s * s, z = sqrt(max(1. - k * .985, .0));             // round cross-section
    // liquid: slow swells along the ribbon tip its surface to and fro
    float g1 = p.x / 118. - uFlow + v / 150., g2 = p.x / 61. - uFlow * 1.7 - v / 90.; float sw = (1. - k) * (.26 * cos(g1) + .13 * cos(g2)); vec2 ns = t * sw + nn * (1. - k) * (.10 * sin(g1 * .7 + 1.) + .07 * sin(g2 * .8));
    vec3 N = normalize(vec3(n2 * s + ns, z * .92)); 
    // through the glass: larger in the middle, folded together at the edges, colours parting a little
    float bend = w * s * (.20 + .95 * k * k); vec2 q = p - n2 * bend - ns * w * .85; vec2 cr = (n2 * bend + ns * w) * .07;
    vec4 c = man(q, 0.); c.r = man(q + cr, 0.).r; c.b = man(q - cr, 0.).b; c *= (1. - front(q)) * air(q.y);
    vec3 body = c.rgb; float ba = c.a;
    float deep = .10 + .30 * pow(s, 5.);                           // the glass's own blue, deeper towards the edge
    body = mix(body, vec3(.10, .26, .62) * ba, deep * .55);
    vec3 r = reflect(vec3(0., 0., -1.), N); float fz = .05 + .95 * pow(1. - N.z, 3.2);
    vec3 mir = room(r); float gain = clamp(fz * 1.25, 0., 1.);
    vec3 add = mir * gain;
    float along = .72 + .28 * sin(p.x / 170. + 1.3);
    add += vec3(1.) * exp(-pow((dot(N.xy, vec2(-.22, -.97)) - .63) / .055, 2.)) * .55 * along;      // the long window light
    add += vec3(.75, .88, 1.) * exp(-pow((dot(N.xy, vec2(.2, .98)) - .80) / .07, 2.)) * .28;        // light coming back out below
    add += vec3(.55, .74, 1.) * .055;
    add += vec3(.10, .55, .75) * smoothstep(.86, .93, s) * smoothstep(.985, .95, s) * .30 + vec3(.55, .20, .60) * smoothstep(.76, .84, s) * smoothstep(.91, .86, s) * .14; // a trace of rainbow at the edge
    float line = smoothstep(-3.6, -1.8, d) * smoothstep(.4, -1., d); add += vec3(.9, .96, 1.) * line * (.25 + .6 * abs(N.y));
    float dark = smoothstep(.80, .93, s) * smoothstep(1., .955, s) * .30; body *= 1. - dark; add *= 1. - dark * .8;
    float la = clamp(max(add.r, max(add.g, add.b)), 0., 1.); vec4 g = vec4(body * (1. - la * .5) + min(add, 1.), ba + (1. - ba) * max(la, .10 + dark * .5));
    // his arms stand in front and throw a little shade on it
    float shade = man(p + vec2(-16., -26.), 5.).a * gs * .55; g.rgb *= 1. - shade;
    res = mix(mix(back, g, in_), me + mix(veil, g, in_) * (1. - solid), fr);
  } else res = mix(back, me + veil * (1. - solid), fr);
  float ends = smoothstep(-1990., -1600., p.x) * smoothstep(2890., 2500., p.x); o = mix(vec4(me.rgb, me.a), res, ends);
}
`;
export const VERT = `#version 300 es
in vec2 a; out vec2 vP; uniform vec4 uR;
void main() { vP = uR.xy + vec2(a.x * .5 + .5, .5 - a.y * .5) * uR.zw; gl_Position = vec4(a, 0., 1.); }`;

// The ribbon at rest: x, height of its middle line, half its width (wider where it is nearer).
const K = [[-2150, 590, 104], [-1750, 520, 112], [-1300, 612, 122], [-1050, 596, 122], [-700, 500, 128], [-450, 520, 130], [-200, 610, 126], [0, 690, 120], [180, 716, 112], [320, 690, 104], [460, 652, 96], [612, 628, 82], [720, 572, 68], [800, 498, 58], [920, 412, 60], [1060, 352, 68], [1250, 322, 74], [1500, 362, 76], [1880, 470, 80], [2250, 520, 84], [2700, 440, 88], [3100, 470, 88]];
function rest(x, j) {
  let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++;
  const a = K[Math.max(i - 1, 0)], b = K[i], c = K[i + 1], d = K[Math.min(i + 2, K.length - 1)], h = c[0] - b[0], f = Math.max(0, Math.min(1, (x - b[0]) / h));
  const m = (c[j] - a[j]) / (c[0] - a[0]) * h, n = (d[j] - b[j]) / (d[0] - b[0]) * h, f2 = f * f, f3 = f2 * f;
  return b[j] * (2 * f3 - 3 * f2 + 1) + m * (f3 - 2 * f2 + f) + c[j] * (3 * f2 - 2 * f3) + n * (f3 - f2);
}
const BASE = Array.from({ length: 36 }, (_, i) => [rest(-2150 + 150 * i, 1), rest(-2150 + 150 * i, 2)]);
// The 36 points now. flow = how far the swells have travelled, stir = how much scrolling has stirred it (0-1)
export function points(flow, stir, out) {
  for (let i = 0; i < 36; i++) {
    const x = -2150 + 150 * i, calm = 1 - .72 * Math.exp(-Math.pow((x - 640) / 190, 2)), s = 9 + 20 * stir; // steadier where it tucks behind the arm
    out[i * 2] = BASE[i][0] + calm * s * (Math.sin(x / 210 - flow * .8) + .45 * Math.sin(x / 97 - flow * 1.3 + 1));
    out[i * 2 + 1] = BASE[i][1] * (1 + calm * (.05 + .07 * stir) * Math.sin(x / 160 - flow * 1.05 + 2));
  }
  return out;
}
// How far the tip has come, from the section's progress: from off one side of the screen to off the other.
export const tip = (p, x = -450, wide = 1800) => { const u = Math.max(0, Math.min(1, (p - .06) / .5)); const a = Math.min(-900, x - 200), b = Math.max(2400, x + wide + 200); return a + (b - a) * u * u * (3 - 2 * u); };
export const BOX = { y: -10, h: 1010, min: -2000, max: 2900 };

export function glass(gl, picture) {
  const make = (kind, src) => { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(), v = make(gl.VERTEX_SHADER, VERT), f = make(gl.FRAGMENT_SHADER, GLSL);
  gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('glass: ' + gl.getShaderInfoLog(f));
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); picture(gl); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = {}; ['uR', 'uPx', 'uN', 'uTip', 'uFlow'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
  const pts = new Float32Array(72);
  return (w, h, x, wide, flow, stir, front) => {
    gl.viewport(0, 0, w, h); gl.uniform4f(u.uR, x, BOX.y, wide, BOX.h); gl.uniform1f(u.uPx, wide / w);
    gl.uniform2fv(u.uN, points(flow, stir, pts)); gl.uniform1f(u.uTip, front); gl.uniform1f(u.uFlow, flow);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function start(help) {
  const man = help.querySelector('.help__man'), still = man.querySelector('.help__still'), stage = help.querySelector('[data-sc-stage]');
  const c = document.createElement('canvas'); c.className = 'help__gl';
  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'default' });
  if (!gl) return;
  const img = new Image(); img.decoding = 'async'; img.src = still.dataset.clean;
  const SHARP = [3, 2.4, 2, 1.6, 1.25, 1]; let step = 0, draw, seen = false, raf = 0, last = 0, w = 0, h = 0, x = 0, wide = 0, p = 0, flow = 0, stir = 0, slow = 0, n = 0, before = 0, held = 0, done = false;
  const progress = () => parseFloat(help.style.getPropertyValue('--sc-p')) || 0;
  function size() {
    const box = man.offsetWidth / 900, view = stage.clientWidth; if (!box) return;
    wide = Math.min(view / box, BOX.max - BOX.min); x = Math.max(450 - wide / 2, BOX.min);
    const r = Math.min(SHARP[step], window.devicePixelRatio || 1); w = Math.round(wide * box * r); h = Math.round(BOX.h * box * r);
    if (c.width !== w) c.width = w; if (c.height !== h) c.height = h;
    c.style.left = x / 9 + '%'; c.style.width = wide / 9 + '%'; c.style.top = BOX.y / 17.92 + '%'; c.style.height = BOX.h / 17.92 + '%';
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
  function tick(now) {
    raf = 0; if (!seen || !draw) return; const ms = Math.min(now - last || 16, 100), dt = ms / 1000; last = now;
    const to = progress(), was = p; p += (to - p) * (1 - Math.exp(-dt * 9));
    stir += (Math.min(1, Math.abs(p - was) / dt * 1.6) - stir) * (1 - Math.exp(-dt * (Math.abs(p - was) / dt * 1.6 > stir ? 7 : 1.5)));
    flow += dt * (.42 + 2.2 * stir); draw(w, h, x, wide, flow, stir, tip(p, x, wide)); if (ms < 100) judge(ms); if (draw) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (seen && draw && !raf && !document.hidden) { last = 0; slow = n = 0; raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); });
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); quit(); });
  document.addEventListener('visibilitychange', wake); window.addEventListener('resize', () => { if (draw) size(); });
  img.decode().then(() => {
    draw = glass(gl, (g) => { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); });
    p = progress(); size(); draw(w, h, x, wide, flow, 0, tip(p, x, wide)); man.appendChild(c); man.classList.add('is-gl'); io.observe(stage);
  }).catch(() => { draw = null; c.remove(); });
}
if (typeof document !== 'undefined') {
  const help = document.getElementById('help'), save = navigator.connection && navigator.connection.saveData;
  if (help && !save && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const near = new IntersectionObserver((e) => { if (e.some((i) => i.isIntersecting)) { near.disconnect(); start(help); } }, { rootMargin: '200% 0px' });
    near.observe(help);
  }
}
