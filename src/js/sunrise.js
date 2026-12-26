/* The sunrise behind the three number cards of the hero, seen through real
   liquid glass (Johnny, Dec 26). The sun is hidden when the page opens, starts
   up the moment the glasses start down and is fully out when they sit on his
   eyes: js/cover.js hands over its own number (1 = glasses on the name,
   0 = on the face), so the two can't drift apart.
   Safari can't bend what lies behind an element, so the scene behind the cards
   (the backdrop, his shoulders, the shade and the sun) is known to this script
   and one small shader draws it through the glass: clear in the middle, bent
   and split into colours at the rim. It draws only when the glasses move. Where
   it can't run (no WebGL 2, data saver) the cards keep the plain look in
   site.css. It gives its graphics memory back when the hero is far away. */
export const VERT = `#version 300 es
in vec2 a; uniform vec2 uC; out vec2 P; void main() { P = (a * vec2(.5, -.5) + .5) * uC; gl_Position = vec4(a, 0., 1.); }`;
export const FRAG = `#version 300 es
precision highp float; in vec2 P; out vec4 o;
uniform sampler2D uFar, uFar1, uMan;             // backdrop with the glasses down, and up; his shoulders
uniform vec4 uBox[3], uIn, uSun;                 // cards: centre, half size. uIn: where the pictures lie. uSun: centre, radius, strength
uniform vec4 uShade;                             // top, height of the shade, his drop in px, the stage's middle
uniform vec3 uLens;                              // corner, width of the rim, one screen pixel
uniform float uE, uWide, uDeep, uDark, uSmoke; uniform vec2 uC;
const int N = 15;
vec3 ramp(float d) {                             // inside the sun, d px from its edge (d < 0)
  vec3 c = mix(vec3(1., .47, .06), vec3(.8, .235, .012), smoothstep(12., 32., -d / uDeep));
  c = mix(c, vec3(.3, .06, .004), smoothstep(28., 70., -d / uDeep));
  c = mix(vec3(1., .76, .4), c, smoothstep(3., 14., -d));
  return mix(vec3(1., .97, .92), c, smoothstep(0., 6., -d));
}
vec3 halo(float d) {                             // the air above it
  return vec3(1., .97, .92) * exp(-d / 2.) + vec3(.34, .68, 1.) * .75 * exp(-d / 7.) + vec3(.05, .36, 1.) * .55 * exp(-d / 17.) + vec3(.02, .16, .58) * .55 * exp(-d / 44.);
}
// The sun over c: how far p is from its edge decides the colour; it fades to the sides and into the foot of the page.
vec4 sunAt(vec2 p, float w, out vec3 air) {
  float d = length(p - uSun.xy) - uSun.z, side = pow(clamp(1. - abs(p.x - uSun.x) / uWide, 0., 1.), .7), k = uSun.w * (.25 + .75 * side) * smoothstep(0., 34., uC.y - p.y);
  air = halo(max(d, 0.)) * k * exp(min(d, 0.) / 1.5); return vec4(ramp(min(d, 0.)), 1.) * k * smoothstep(w, -w, d);
}
vec3 scene(vec2 p, float blur) {
  vec2 u = (p - uIn.xy) / uIn.zw, v = (p - vec2(0., uShade.z) - uIn.xy) / uIn.zw;
  vec3 c = mix(textureLod(uFar, u, blur).rgb, textureLod(uFar1, u, blur).rgb, uE);
  vec4 m = textureLod(uMan, v, blur); c = c * (1. - m.a) + m.rgb;
  float s = clamp((p.y - uShade.x) / uShade.y, 0., 1.); s = s < .45 ? s / .45 * .55 : mix(.55, 1., (s - .45) / .55);
  c = mix(c, vec3(.0196, .0431, .102), s);
  if (uSun.w <= 0.) return c;
  vec3 air; vec4 f = sunAt(p, .6 + blur, air); c += air * (1. - .5 * c);
  return c * (1. - f.a) + f.rgb;
}
float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; vec2 m = max(q, 0.); return pow(pow(m.x, 2.4) + pow(m.y, 2.4), 1. / 2.4) + min(max(q.x, q.y), 0.) - r; }
// The room's own lights, only ever seen bent inside a rim: a strip off one corner of a card, l its direction. The two low ones come up with the sun.
float strip(vec2 q, vec2 h, float R, vec2 l, float off, float wide) {
  float a = dot(q, l) - dot(h - R, abs(l)) - R - off, b = dot(q, vec2(-l.y, l.x)) - dot((h - R) * sign(l), vec2(-l.y, l.x));
  return smoothstep(wide, wide * .35, abs(a)) * exp(-b * b / 420.);
}
vec3 hue(float t) { return clamp(vec3(1.5 - abs(t - .12) * 4., 1.4 - abs(t - .5) * 4., 1.5 - abs(t - .88) * 4.), 0., 1.); }   // red, green, blue along the split
void main() {
  float R = uLens.x, B = uLens.y, px = uLens.z, near = 1e5, sh = 0.; vec2 c = vec2(0.), h = vec2(1.);
  for (int i = 0; i < 3; i++) { float d = box(P - uBox[i].xy, uBox[i].zw, R); sh = max(sh, .42 * exp(-max(d, 0.) / 8.) * smoothstep(-6., 14., P.y - uBox[i].y + uBox[i].w)); if (d < near) { near = d; c = uBox[i].xy; h = uBox[i].zw; } }
  float cover = clamp(.5 - near / px, 0., 1.);
  // Outside the glass: the cards' soft shadow and the sun itself.
  vec4 out4 = vec4(0.);
  if (cover < 1.) {
    vec3 air; vec4 f = sunAt(P, .6, air);
    air *= 1. - f.a; out4 = vec4(f.rgb + air, max(f.a, max(air.r, max(air.g, air.b)) * .5)); out4 = vec4(out4.rgb * (1. - sh * .7), out4.a + sh * (1. - out4.a));
  }
  if (cover <= 0.) { o = out4; return; }
  vec2 q = P - c; float g = .6;
  vec2 n = vec2(box(q + vec2(g, 0.), h, R) - box(q - vec2(g, 0.), h, R), box(q + vec2(0., g), h, R) - box(q - vec2(0., g), h, R)); n /= max(length(n), 1e-4);
  float d = max(-near, 0.), t = clamp(d / B, 0., 1.), x = 1. - t;
  // The rim is a rounded edge: towards it the view swings outwards, past the card, and in the last hair it folds back in.
  float bend = B * (.6 * x + 3.2 * x * x * x), fold = smoothstep(2.4, .5, d);
  vec2 base = c + q * .97;
  vec3 col;
  if (x > 0.) {
    vec3 sum = vec3(0.), wt = vec3(0.); float glow = 1. * smoothstep(0., .2, x) * (1. - fold), split = 1.3 * x * x + .5 * x;
    for (int i = 0; i < N; i++) {
      float s = float(i) / float(N - 1); vec3 w = hue(s); float b = mix(bend * (1. + split * (s - .5)), -B * (1.4 + 1.6 * s), fold);
      vec2 z = base + n * b; float e = length(z - uSun.xy) - uSun.z;
      // Where the sun's bright edge crosses the rim, every colour lands in a place of its own: the rainbow streaks.
      sum += (scene(z, .8 * x) + glow * (strip(z - c, h, R, vec2(-.68, -.733), 12., 9.5) + uSun.w * (.62 * strip(z - c, h, R, vec2(.8, .6), 11., 8.) + .4 * strip(z - c, h, R, vec2(-.86, .51), 12., 5.5))) + uSun.w * 2.2 * x * exp(-e * e / 3.) * smoothstep(0., 34., uC.y - z.y)) * w; wt += w;
    }
    col = sum / wt;
  } else col = scene(base, 0.);
  col *= mix(uSmoke, 1., max(smoothstep(.0, .5, q.y / h.y), x));                    // a touch of smoke behind the words
  // Light on the glass: the backdrop from above, left and right.
  float tl = max(dot(n, normalize(vec2(-.6, -.8))), 0.), br = max(dot(n, normalize(vec2(.6, .8))), 0.), tr = max(dot(n, normalize(vec2(.8, -.6))), 0.);
  vec3 line = exp(-pow((d - vec3(.75, 1.05, 1.5)) / .55, vec3(2.))); float wall = smoothstep(1.5, 5., d) * smoothstep(B, B * .5, d);
  col += line * vec3(.85, .92, 1.) * (.62 * tl * tl * tl + .3 * tr * tr * tr + .34 * br * br * br + .07);
  col *= 1. - uDark * wall * (.25 + .75 * n.y * n.y);                           // the dark reflection inside the edge, top and bottom
  col = mix(col, vec3(0., .01, .04), .6 * smoothstep(.7, 0., d));
  o = mix(out4, vec4(col, 1.), cover);
}`;

export function lens(gl) {
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); });
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('sunrise: ' + gl.getProgramInfoLog(pr) + gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1]));
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = {}; ['uC', 'uFar', 'uFar1', 'uMan', 'uBox', 'uIn', 'uSun', 'uShade', 'uLens', 'uE', 'uWide', 'uDeep', 'uDark', 'uSmoke'].forEach((n) => { u[n] = gl.getUniformLocation(pr, n); });
  const tex = [0, 1, 2].map(() => gl.createTexture());
  ['uFar', 'uFar1', 'uMan'].forEach((n, i) => gl.uniform1i(u[n], i));
  return {
    u,
    pictures(list) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      list.forEach((c, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      });
    },
  };
}

function start(sec, over) {
  const q = (s) => sec.querySelector(s), stage = q('[data-sc-stage]'), ul = q('.stats'), cards = [...ul.children];
  const cv = document.createElement('canvas'); cv.className = 'cover__glass'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'default' });
  if (!gl) return null;
  const L = lens(gl), u = L.u; let off = false, ready = false, e = 1, G = null, arms = null;
  const M = 48;                                                        // how far past the canvas the pictures reach
  const imgs = ['.cover__bg', '.cover__glow', '.cover__face'].map(q);
  function size() {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return false;
    const st = stage.getBoundingClientRect(), r = cards.map((c) => { const b = c.getBoundingClientRect(); return [b.left - st.left, b.top - st.top, b.width, b.height]; });
    const tall = matchMedia('(max-aspect-ratio: 4/5)').matches, sig = [W, H, tall, ...r.flat().map((x) => x.toFixed(1)), imgs.map((i) => i.currentSrc)].join();
    if (G && G.sig === sig) return true;
    const x0 = tall ? 0 : Math.floor(r[0][0] - 60), y0 = Math.max(0, Math.floor(r[0][1] - (tall ? 30 : H * .3))), x1 = W;
    const w = x1 - x0, h = H - y0, k = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.cssText = `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
    // The scene as it lies behind the cards, once per layout.
    const plate = q('.plate--front'), S = plate.offsetWidth, px = plate.offsetLeft, py = plate.offsetTop, box = [x0 - M, y0 - M, w + 2 * M, h + 2 * M];
    const sheet = (z, f) => { const c = document.createElement('canvas'); c.width = Math.round(box[2] * z); c.height = Math.round(box[3] * z); const x = c.getContext('2d'); x.scale(z, z); x.translate(-box[0], -box[1]); f(x); return c; };
    const back = (g) => (x) => {
      const i = imgs[0], s = Math.max(W / i.naturalWidth, H / i.naturalHeight), a = i.naturalWidth * s, b = i.naturalHeight * s, z = 1.02 + .05 * g;
      x.save(); x.translate(W * .5, H * .35); x.scale(z, z); x.translate(-W * .5, -H * .35); x.drawImage(i, (W - a) / 2, (H - b) / 2, a, b); x.restore();
      x.globalAlpha = 1 - .65 * g; x.drawImage(imgs[1], px, py, S, S); x.globalAlpha = 1;
    };
    L.pictures([sheet(1, back(0)), sheet(1, back(1)), sheet(Math.min(2, k), (x) => {
      const A = S * 1.12, l = px - S * .06, t = py + S * .86; if (arms) x.drawImage(arms, l, t, A, S * .27);
      x.fillStyle = 'rgb(0 1 6)'; x.fillRect(l + A * .016, t + S * .2675, A * .9645, H); x.drawImage(imgs[2], px, py, S, S);
    })]);
    const shade = q('.cover__shade'), min = Math.min(...r.map((b) => b[2])), B = tall ? 16 : 20, R = parseFloat(getComputedStyle(cards[0]).borderTopLeftRadius) || 24;
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.uC, w, h);
    gl.uniform4fv(u.uBox, r.flatMap((b) => [b[0] - x0 + b[2] / 2, b[1] - y0 + b[3] / 2, b[2] / 2, b[3] / 2]));
    gl.uniform4f(u.uIn, -M, -M, box[2], box[3]); gl.uniform3f(u.uLens, R, Math.min(B, min / 5), 1 / k);
    const words = r.map((b, i) => { const s = cards[i].lastElementChild.getBoundingClientRect(), l = s.left - st.left, z = l + s.width; return [s.bottom - st.top, l < W / 2 && z > W / 2 ? 0 : Math.min(Math.abs(l - W / 2), Math.abs(z - W / 2))]; });
    G = { smoke: tall && r[1][1] < py + S * .69 ? .42 : .84, words, sig, W, H, S, x0, y0, w, h, tall, r, shade: [shade.offsetTop - y0, shade.offsetHeight] };
    return true;
  }
  // Where the sun is. t: 0 hidden, 1 fully out.
  function sun(t) {
    const g = G, b = g.r[1], foot = Math.max(...g.r.map((c) => c[1] + c[3]));
    if (g.tall) {
      // As high as it can go with every line of every card still clear of it.
      const R = g.W * 1.02, high = Math.min(foot - 20, Math.max(...g.words.map(([y, dx]) => y + 9 - (R - Math.sqrt(R * R - dx * dx))))), low = g.H + 4;
      return [g.W / 2 - g.x0, low + (high - low) * t + R - g.y0, R, g.W * .66];
    }
    // On a computer it comes up out of the bottom right corner, behind the free side of the cards.
    const R = g.H * .6, cy = b[1] + b[3] / 2 + 20;
    return [b[0] + b[2] - 80 + R - g.x0, (g.H + R + 4) * (1 - t) + cy * t - g.y0, R, 1e4];
  }
  function draw(v) {
    e = v; if (off || !ready || gl.isContextLost()) return;
    const t = 1 - e, s = sun(t);
    gl.uniform1f(u.uE, e); gl.uniform4f(u.uSun, s[0], s[1], s[2], Math.min(1, t * 6)); gl.uniform1f(u.uWide, s[3]); gl.uniform1f(u.uDeep, G.tall ? 1 : 2.4); gl.uniform1f(u.uDark, .24); gl.uniform1f(u.uSmoke, G.smoke);
    gl.uniform4f(u.uShade, G.shade[0], G.shade[1], e * .016 * G.S, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const fit = () => { if (!off && ready && size()) draw(e); };
  const eye = new ResizeObserver(fit); [stage, ul].forEach((x) => eye.observe(x));
  const again = () => { if (document.hidden) return; if (gl.isContextLost()) quit('lost'); else fit(); };
  document.addEventListener('visibilitychange', again); addEventListener('pageshow', again);
  function quit(why) {
    if (off) return; off = true; eye.disconnect(); document.removeEventListener('visibilitychange', again); removeEventListener('pageshow', again);
    sec.classList.remove('is-lens'); cv.remove(); const x = !gl.isContextLost() && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); over(why);
  }
  cv.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); quit('lost'); });
  const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => { arms = i; }, () => 0); };
  Promise.all([...imgs.map((i) => i.decode()), load(sec.dataset.arms), document.fonts ? document.fonts.ready : 0]).then(() => {
    if (off) return; stage.insertBefore(cv, ul); if (!size()) return quit('lost'); ready = true; sec.classList.add('is-lens'); draw(e);
  }).catch((x) => { console.warn(x); quit('lost'); });
  return { draw, quit, set: (v) => { e = v; } };
}

if (typeof document !== 'undefined') {
  const sec = document.querySelector('.cover'), save = navigator.connection && navigator.connection.saveData;
  if (sec && !save && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let on = null, near = false, tries = 0;
    let e = calm ? 0 : window.heroGlasses === undefined ? 1 : window.heroGlasses;
    window.heroSun = (v) => { e = v; if (on) on.draw(v); };
    const go = () => { if (near && !on && tries < 6 && !document.hidden) { on = start(sec, (why) => { on = null; if (why === 'lost') { tries++; setTimeout(go, 500 * tries); } }); if (on) on.set(e); } };
    new IntersectionObserver((x) => { near = x[x.length - 1].isIntersecting; if (near) go(); else if (on) on.quit('far'); }, { rootMargin: '150% 0px' }).observe(sec);
    document.addEventListener('visibilitychange', () => setTimeout(go, 300));
  }
}
