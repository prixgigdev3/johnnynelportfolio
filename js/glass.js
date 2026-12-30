/* The same liquid glass as the three number cards, on everything with class
   "glass": the menu, the agent board, the wheel's card, the testimonials, the
   outcome cards, the four tiles, the community card and the blog's filter pills
   and search box (Johnny, Dec 26 and 27). The rim bends what is really there: the pictures, words and cards beside it or passing
   by. No browser can bend a live page inside an edge (only Chrome comes close), so
   this keeps a small painting of what lies round each piece, redrawn only when
   something there moves, and js/lens.js looks through it.
   The clear middle is the page itself; only the rim is drawn. Without WebGL 2 the
   plain glass in site.css stays. No GSAP. */
import { LENS, program, square } from './lens.js?v=822ec6ba58';
const PAD = 120, SPRITE = 320;                       // how far round a piece it looks; the longest side of a picture kept
const VERT = `#version 300 es
in vec2 a; uniform vec2 uC; uniform vec4 uBox; uniform float uTurn, uFlip; out vec2 P, Q;
void main() { Q = a * (uBox.zw + 1.); float s = sin(uTurn), c = cos(uTurn); P = uBox.xy + vec2(Q.x * c - Q.y * s, Q.x * s + Q.y * c); gl_Position = vec4((P / uC * 2. - 1.) * vec2(1., uFlip), 0., 1.); }`;
const PAINT = `#version 300 es
precision highp float; in vec2 P, Q; out vec4 o;
uniform vec4 uBox, uClip, uFill, uEdge, uUV; uniform vec3 uA, uB; uniform vec2 uSize; uniform vec4 uView; uniform float uR, uKind, uK; uniform sampler2D uTex;
void main() {
  if (uKind > 1.5) {                                  // the ground: one of the two layers in .atmos (site.css)
    vec2 v = (P + uView.xy) / uView.zw;
    float f = .78 * clamp(1. - length((v - vec2(.5, -.12)) / vec2(1.1, .75)) / .72, 0., 1.), g = .4 * clamp(1. - length((v - vec2(.88, 1.12)) / vec2(.7, .55)) / .7, 0., 1.);
    o = vec4(mix(mix(uA, uB, g), uB, f), 1.) * uK; return;
  }
  vec2 h = uBox.zw, m = abs(Q) - h + uR; float d = length(max(m, 0.)) + min(max(m.x, m.y), 0.) - uR, k = clamp(.5 - d, 0., 1.) * uK;
  vec2 i = step(uClip.xy, P) * step(P, uClip.zw); k *= i.x * i.y;
  vec4 c = uFill; if (uKind > .5) c = texture(uTex, mix(uUV.xy, uUV.zw, clamp(Q / h * .5 + .5, 0., 1.)));
  c = mix(c, uEdge, uEdge.a * smoothstep(-1.8, -1., d));
  o = c * k;
}`;
const RIM = `#version 300 es
precision highp float; in vec2 P, Q; out vec4 o;
uniform sampler2D uScene; uniform vec2 uH, uFrom, uSize; uniform vec4 uTint; uniform vec3 uLens; uniform float uLight, uSoft;
vec3 at(vec2 p, float lod) { return textureLod(uScene, (p - uFrom) / uSize, lod).rgb; }
${LENS}
vec3 scene(vec2 p, float blur) { return at(p, max(min(blur * 5., 3.2), uSoft)); }   // soft, so words and pictures come through as colour and light, never as stretched shapes
// Something bright flares as it goes through the rim.
vec3 spark(vec2 p, float x) { vec3 c = at(p, 1.); return c * smoothstep(.42, 1., max(c.r, max(c.g, c.b))) * .18 * x * (1. - uLight); }
void main() {
  float d = box(Q, uH, uLens.x), cover = clamp(.5 - d / uLens.z, 0., 1.); if (cover <= 0.) { o = vec4(0.); return; }
  vec4 body = vec4(uTint.rgb * uTint.a, uTint.a); if (-d >= uLens.y) { o = body * cover; return; }
  vec4 g = glass(Q, vec2(0.), uH, uLens.x, uLens.y, max(-d, 0.), .55, 1., uLight, uTint, mix(.17, .025, uLight), 1.);
  // And it reflects what is further off: only what is brighter than here, softly.
  vec2 n = normalize(vec2(box(Q + vec2(.6, 0.), uH, uLens.x) - box(Q - vec2(.6, 0.), uH, uLens.x), box(Q + vec2(0., .6), uH, uLens.x) - box(Q - vec2(0., .6), uH, uLens.x)) + 1e-5);
  vec3 here = at(Q + n * 6., 5.), far = vec3(0.); for (int i = 0; i < 4; i++) { float r = 22. + 24. * float(i); far += max(at(Q + n * r, 3.4) - here, 0.) * (1. - .2 * float(i)); }
  g.rgb += far * .2 * g.a * g.a * (1. - uLight);
  o = mix(body, vec4(g.rgb, 1.), smoothstep(0., .22, g.a)) * cover;
}`;

/* ------------------------------------------------------------ colours -- */
const RGB = /rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g;
function colour(s) {
  RGB.lastIndex = 0; const m = RGB.exec(s || ''); if (!m) return [0, 0, 0, 0];
  const v = (m[1] || m[2]).split(/[\s,/]+/).filter(Boolean).map((x) => x.endsWith('%') ? parseFloat(x) / 100 : +x), z = m[1] ? 255 : 1;
  return [v[0] / z, v[1] / z, v[2] / z, v.length > 3 ? v[3] : 1];
}
const pre = (c, k = 1) => [c[0] * c[3] * k, c[1] * c[3] * k, c[2] * c[3] * k, c[3] * k];
const css = (c) => `rgba(${c.slice(0, 3).map((x) => Math.round(x * 255)).join()},${c[3]})`;
function split(s) { const out = []; let n = 0, a = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') n++; else if (s[i] === ')') n--; else if (s[i] === ',' && !n) { out.push(s.slice(a, i).trim()); a = i + 1; } } out.push(s.slice(a).trim()); return out; }
// A CSS gradient on a small canvas: linear and radial, the two this site uses.
function gradient(x, w, h, s, real) {
  const m = s.match(/^(linear|radial)-gradient\((.*)\)$/s); if (!m) return;
  const a = split(m[2]), first = /^(rgb|color)/.test(a[0]) ? '' : a.shift(), px = (v, of) => v.endsWith('%') ? parseFloat(v) / 100 * of : parseFloat(v);
  let g, len;
  x.save();
  if (m[1] === 'linear') {
    const to = { 'to right': 90, 'to left': 270, 'to top': 0, 'to bottom': 180 }, A = (first in to ? to[first] : first ? parseFloat(first) : 180) * Math.PI / 180, dx = Math.sin(A), dy = -Math.cos(A), l = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
    g = x.createLinearGradient(w / 2 - dx * l, h / 2 - dy * l, w / 2 + dx * l, h / 2 + dy * l); len = Math.abs(real[0] * dx) + Math.abs(real[1] * dy);
  } else {
    const [size, pos] = first.split(/\s*at\s*/), p = (pos || '50% 50%').split(/\s+/), X = px(p[0], w), Y = px(p[1] || '50%', h), n = (size || '').match(/[\d.]+(%|px)/g) || [];
    const rx = n.length > 1 ? px(n[0], w) : Math.hypot(Math.max(X, w - X), Math.max(Y, h - Y)), ry = n.length > 1 ? px(n[1], h) : rx;
    x.translate(X, Y); x.scale(rx, ry); g = x.createRadialGradient(0, 0, 0, 0, 0, 1); len = rx;
  }
  const st = a.map((t) => { const c = colour(t), p = t.replace(RGB, '').trim().split(/\s+/)[0]; return [c, p ? (p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p) / len) : null]; });
  if (!st.length) return x.restore(); if (st[0][1] === null) st[0][1] = 0; if (st[st.length - 1][1] === null) st[st.length - 1][1] = 1;
  st.forEach((q, i) => { if (q[1] === null) { let j = i; while (st[j][1] === null) j++; q[1] = st[i - 1][1] + (st[j][1] - st[i - 1][1]) / (j - i + 1); } if (!q[0][3]) { const z = st[i ? i - 1 : 1]; if (z) q[0] = [...z[0].slice(0, 3), 0]; } });
  st.forEach(([c, p]) => g.addColorStop(Math.min(1, Math.max(0, p)), css(c)));
  x.fillStyle = g; m[1] === 'linear' ? x.fillRect(0, 0, w, h) : x.fillRect(-50, -50, 100, 100); x.restore();
}

/* ------------------------------------------- what is on the page -- */
let F = 1; const known = new WeakMap(), html = document.documentElement;
// Where an element is, how see-through, and what cuts it off: read once a frame, and only when asked.
function node(el) { let n = known.get(el); if (!n) { const cs = getComputedStyle(el); known.set(el, n = { el, cs, up: el.parentElement && el.parentElement !== document.body && el.parentElement !== html ? node(el.parentElement) : null, f: 0, g: 0, r: null, a: 1, c: null, m: '', z: 0, t: 0, cut: cs.overflowX !== 'visible' }); } return n; }
function rect(n) { if (n.f !== F) { n.f = F; n.r = n.el.getBoundingClientRect(); } return n.r; }
function look(n) {
  if (n.g === F) return n; n.g = F; const u = n.up ? look(n.up) : null;
  const m = n.cs.transform; n.a = (u ? u.a : 1) * +n.cs.opacity; n.c = u ? u.c : null; if (m !== n.m) { n.m = m; const v = m.match(/\(([^)]+)/); n.z = v ? Math.atan2(+v[1].split(',')[1], +v[1].split(',')[0]) : 0; } n.t = (u ? u.t : 0) + n.z;
  if (n.cut && n.a > .01) { const r = rect(n); n.k = [r.left, r.top, r.right, r.bottom]; n.c = n.c ? [Math.max(n.c[0], r.left), Math.max(n.c[1], r.top), Math.min(n.c[2], r.right), Math.min(n.c[3], r.bottom)] : n.k; }
  return n;
}
const items = [], parts = new Map(); const SKIP = 'script,style,noscript,template,iframe,video,canvas,.nav,.atmos,.sc-grain,[data-sc-progress],.skip,.intro-curtain';
function add(el, kind, more) {
  const t = Object.assign({ el, n: node(el), kind, own: el.closest('.glass'), key: '', tries: 0 }, more), p = el.closest('main > *, body > *:not(main)') || document.body; items.push(t);
  if (!parts.has(p)) parts.set(p, { n: node(p), list: [] }); parts.get(p).list.push(t);
}
function* walk(el, inText) {
  if (el.matches(SKIP)) { if (el.matches('.c3__gl')) add(el, 'live'); return; }
  const cs = getComputedStyle(el); if (cs.display === 'none') return; yield;
  const radius = (r) => parseFloat(cs.borderTopLeftRadius) || 0, tag = el.localName;
  if (tag === 'svg') { if (el.clientWidth > 11 && !el.matches('.fly__comet')) add(el, 'svg'); return; }
  if (tag === 'img') { add(el, 'img', { fit: cs.objectFit, radius: cs.borderTopLeftRadius }); return; }
  const bg = colour(cs.backgroundColor), im = cs.backgroundImage, pane = el.matches('.glass,.stat');
  const line = parseFloat(cs.borderTopWidth) && parseFloat(cs.borderLeftWidth) ? colour(cs.borderTopColor) : [0, 0, 0, 0];
  if (pane) add(el, 'box', { fill: [.03, .08, .2, .45], edge: [.74, .85, 1, .5], radius: cs.borderTopLeftRadius, pill: !!el.closest('.rd-pills, .rd-tools') });
  else if (/gradient|url\(/.test(im) && !/text/.test(cs.webkitBackgroundClip || '')) add(el, 'bg', { bg, im, edge: line, radius: cs.borderTopLeftRadius });
  else if (bg[3] > .02 || line[3] > .05) add(el, 'box', { fill: bg, edge: line, radius: cs.borderTopLeftRadius });
  const words = !inText && [...el.childNodes].some((t) => t.nodeType === 3 && t.data.trim()); if (words) add(el, 'text');
  for (const c of el.children) yield* walk(c, inText || words);
}

/* ------------------------------------------------- pictures of it -- */
const pad = document.createElement('canvas'), ink = pad.getContext('2d', { willReadFrequently: true });
function sheet(w, h) { pad.width = Math.max(1, Math.round(w)); pad.height = Math.max(1, Math.round(h)); return ink; }
const loaded = new Map();
function picture(src) { let i = loaded.get(src); if (!i) { i = new Image(); i.src = src; loaded.set(src, i); } return i.complete && i.naturalWidth ? i : null; }
// Draws one item on the pad. False: not ready yet.
function raster(t) {
  const { el, n } = t, r = rect(n), w = r.width, h = r.height; if (w < 1 || h < 1) return false;
  if (t.kind === 'img') {
    if (!el.complete || !el.naturalWidth) return false;
    const W = el.naturalWidth, H = el.naturalHeight, z = Math.min(1, SPRITE / Math.max(W, H)); sheet(W * z, H * z).drawImage(el, 0, 0, pad.width, pad.height);
    t.uv = [0, 0, 1, 1]; const s = (w / h) / (W / H); if (t.fit === 'cover') { if (s > 1) { const k = 1 / s / 2; t.uv = [0, .5 - k, 1, .5 + k]; } else { const k = s / 2; t.uv = [.5 - k, 0, .5 + k, 1]; } }
    return true;
  }
  if (t.kind === 'bg') {
    const u = t.im.match(/url\("([^"]+)"\)/); let i = null; if (u) { i = picture(u[1]); if (!i) return false; }
    const x = sheet(Math.min(128, w), Math.min(128, h)); if (t.bg[3]) { x.fillStyle = css(t.bg); x.fillRect(0, 0, pad.width, pad.height); }
    if (i) x.drawImage(i, 0, 0, pad.width, pad.height); else split(t.im).reverse().forEach((s) => gradient(x, pad.width, pad.height, s, [w, h])); return true;
  }
  if (t.kind === 'svg') {
    if (!t.src) {
      const c = el.cloneNode(true), b = parseFloat(n.cs.width) || w, d = parseFloat(n.cs.height) || h, from = [el, ...el.querySelectorAll('*')], to = [c, ...c.querySelectorAll('*')];
      from.forEach((e, i) => { const s = getComputedStyle(e); to[i].removeAttribute('class'); to[i].setAttribute('style', ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'color'].map((p) => p + ':' + s.getPropertyValue(p).replace(/"/g, "'")).join(';') + (i ? '' : ';opacity:1')); });
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', b); c.setAttribute('height', d); if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', `0 0 ${b} ${d}`);
      t.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); t.size = [b, d];
    }
    const i = picture(t.src); if (!i) return false; const z = Math.min(2, SPRITE / Math.max(...t.size)); sheet(t.size[0] * z, t.size[1] * z).drawImage(i, 0, 0, pad.width, pad.height); return true;
  }
  // Words: each one where the page put it.
  const z = Math.min(1.5, 900 / Math.max(w, h)), x = sheet((w + 8) * z, (h + 8) * z), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = document.createRange(); x.scale(z, z); x.textBaseline = 'alphabetic';
  for (let q; (q = tw.nextNode());) {
    if (!q.data.trim()) continue; const s = getComputedStyle(q.parentElement); let c = colour(s.color); if (c[3] < .05) c = colour(s.backgroundImage); if (c[3] < .05) c = [1, 1, 1, .9];
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; x.fillStyle = css(c); if ('letterSpacing' in x) x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    const up = s.textTransform === 'uppercase';
    for (const m of q.data.matchAll(/\S+/g)) { g.setStart(q, m.index); g.setEnd(q, m.index + m[0].length); const b = g.getClientRects()[0]; if (!b) continue; const word = up ? m[0].toUpperCase() : m[0], k = x.measureText(word); x.fillText(word, b.left - r.left + 4, b.top - r.top + 4 + (b.height + (k.fontBoundingBoxAscent || b.height * .75) - (k.fontBoundingBoxDescent || b.height * .25)) / 2); }
  }
  return true;
}

/* ---------------------------------------------------- the drawing -- */
function studio(cv) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'default' }); if (!gl) return null;
  const A = program(gl, VERT, PAINT, ['uC', 'uFlip', 'uTurn', 'uBox', 'uClip', 'uFill', 'uEdge', 'uUV', 'uA', 'uB', 'uView', 'uR', 'uKind', 'uK', 'uTex']);
  const B = program(gl, VERT, RIM, ['uC', 'uFlip', 'uTurn', 'uBox', 'uScene', 'uH', 'uFrom', 'uSize', 'uTint', 'uLens', 'uLight', 'uSoft']);
  square(gl); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const set = (mip) => { const T = gl.TEXTURE_2D; gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  const room = gl.createTexture(), fb = gl.createFramebuffer(), tex = new Map(), none = gl.createTexture(); let rw = 0, rh = 0, most = 0, count = 0;
  gl.bindTexture(gl.TEXTURE_2D, none); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); set();
  return {
    gl, cv, tex,
    keep(t, src) { let x = tex.get(t); if (!x) tex.set(t, x = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); set(true); },
    drop(t) { const x = tex.get(t); if (x) { gl.deleteTexture(x); tex.delete(t); } },
    // g: the glass. list: what is round it, from the back to the front.
    draw(g, list, ground) {
      const { w, h, k } = g, W = w + 2 * PAD, H = h + 2 * PAD, s = g.fine ? 1.5 : 1, tw = Math.round(W * s), th = Math.round(H * s);
      gl.bindTexture(gl.TEXTURE_2D, room); if (tw !== rw || th !== rh) { rw = tw; rh = th; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); set(true); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, room, 0); gl.viewport(0, 0, tw, th); gl.bindTexture(gl.TEXTURE_2D, none);
      let u = A.u; gl.useProgram(A.pr); gl.uniform2f(u.uC, W, H); gl.uniform1f(u.uFlip, 1); gl.uniform1f(u.uTurn, 0); gl.uniform1i(u.uTex, 0);
      const X = g.x - PAD, Y = g.y - PAD, quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.uniform4f(u.uBox, W / 2, H / 2, W / 2, H / 2); gl.disable(gl.BLEND); gl.uniform4f(u.uClip, -1, -1, 1e5, 1e5); gl.uniform1f(u.uR, 0); gl.uniform4f(u.uEdge, 0, 0, 0, 0);
      if (ground.flat) { gl.uniform1f(u.uKind, 0); gl.uniform1f(u.uK, 1); gl.uniform4f(u.uFill, ...ground.flat.slice(0, 3), 1); quad(); }
      else { gl.uniform1f(u.uKind, 2); gl.uniform4f(u.uView, X, Y, ground.w, ground.h); ground.layers.forEach((l, i) => { if (i) gl.enable(gl.BLEND); gl.uniform3f(u.uA, ...l.a); gl.uniform3f(u.uB, ...l.b); gl.uniform1f(u.uK, i ? l.k : 1); quad(); }); }
      gl.enable(gl.BLEND);
      for (const t of list) {
        const d = t.d, e = t.edge || [0, 0, 0, 0]; if (t.kind !== 'box') { const x = tex.get(t); if (!x) continue; gl.bindTexture(gl.TEXTURE_2D, x); }
        gl.uniform1f(u.uKind, t.kind === 'box' ? 0 : 1); gl.uniform1f(u.uK, d.a); gl.uniform1f(u.uTurn, d.turn || 0); gl.uniform4f(u.uBox, d.x - X, d.y - Y, d.w, d.h); gl.uniform1f(u.uR, Math.min(d.r, d.w, d.h));
        if (d.c) gl.uniform4f(u.uClip, d.c[0] - X, d.c[1] - Y, d.c[2] - X, d.c[3] - Y); else gl.uniform4f(u.uClip, -1e5, -1e5, 1e5, 1e5);
        if (t.kind === 'box') gl.uniform4f(u.uFill, ...pre(t.fill)); else gl.uniform4f(u.uUV, ...(t.uv || [0, 0, 1, 1])); gl.uniform4f(u.uEdge, e[0], e[1], e[2], e[3]); quad();
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, room); gl.generateMipmap(gl.TEXTURE_2D);
      const cw = Math.round(w * k), ch = Math.round(h * k);
      if (g.own) { if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } }
      else { // big enough for any of them; smaller again once the big ones are gone, since the whole sheet is copied each time
        if (cv.width < cw) cv.width = cw; if (cv.height < ch) cv.height = ch; most = Math.max(most, cw * ch);
        if (++count > 40) { if (most * 2 < cv.width * cv.height) { cv.width = cw; cv.height = ch; } most = count = 0; }
      }
      u = B.u; gl.useProgram(B.pr); gl.viewport(0, 0, cw, ch); gl.uniform2f(u.uC, w, h); gl.uniform1f(u.uFlip, -1); gl.uniform1f(u.uTurn, 0); gl.uniform4f(u.uBox, w / 2, h / 2, w / 2, h / 2);
      gl.uniform1i(u.uScene, 0); gl.uniform2f(u.uH, w / 2, h / 2); gl.uniform2f(u.uFrom, -W / 2, -H / 2); gl.uniform2f(u.uSize, W, H); gl.uniform4f(u.uTint, ...g.tint); gl.uniform3f(u.uLens, Math.min(g.r, w / 2, h / 2), g.b, 1 / k); gl.uniform1f(u.uLight, g.light); gl.uniform1f(u.uSoft, g.own || g.row ? 3.3 : 0); quad();   // the menu's middle is frosted, so its rim is too
      if (!g.own) { if (g.cv.width !== cw || g.cv.height !== ch) { g.cv.width = cw; g.cv.height = ch; } else g.ink.clearRect(0, 0, cw, ch); g.ink.drawImage(cv, 0, cv.height - ch, cw, ch, 0, 0, cw, ch); }
    },
  };
}

function open(over) {
  const menu = document.querySelector('.nav .glass'), panes = [...document.querySelectorAll('.glass')], atmos = document.querySelector('.atmos');
  const sheetFor = () => { const c = document.createElement('canvas'); c.className = 'glass__rim'; c.setAttribute('aria-hidden', 'true'); return c; };
  // The menu is drawn straight on its own canvas, since it changes on every step of the scroll. The rest share one.
  const mine = menu ? sheetFor() : null, S = menu ? studio(mine) : null; if (menu && !S) return null;
  let R = null, ended = false;
  const glass = panes.map((el) => ({ el, n: node(el), cv: el === menu ? mine : null, own: el === menu, row: el.closest('.rd-pills, .rd-tools'), fine: el === menu, near: el === menu, last: 0, sig: 0, light: el.classList.contains('on-light') ? 1 : 0, shown: false }));
  const eye = new IntersectionObserver((es) => es.forEach((e) => { glass.forEach((g) => { if ((g.row || g.el) !== e.target) return; g.near = e.isIntersecting; if (g.near) wake(); else if (g.cv && !g.own) { g.el.classList.remove('is-lens'); g.cv.width = g.cv.height = 0; g.sig = 0; g.shown = false; } }); }), { rootMargin: '30% 0px' });
  glass.forEach((g) => { if (!g.own) eye.observe(g.row || g.el); });   // a row that scrolls sideways is ready as a whole, before a pill comes in
  const wide = () => !matchMedia('(max-aspect-ratio: 4/5)').matches;
  let big = wide();

  // The ground behind everything: the two fading layers at home, the page's own colour elsewhere.
  const tones = {}, tone = (s) => tones[s] || (tones[s] = (() => { ink.fillStyle = '#000'; ink.fillStyle = s; const v = ink.fillStyle; return v[0] === '#' ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) : colour(v).slice(0, 3); })());
  let ground = null, sum = 0;
  function readGround() {
    if (!atmos || !atmos.children.length) { if (!ground) { let c = colour(getComputedStyle(document.body).backgroundColor); if (!c[3]) c = colour(getComputedStyle(html).backgroundColor); ground = { flat: c }; } return; }
    const l = [...atmos.children].map((e) => ({ a: tone(e.style.getPropertyValue('--atmos-a')), b: tone(e.style.getPropertyValue('--atmos-b')), k: +(e.style.opacity || 1) }));
    ground = { layers: l, w: innerWidth, h: atmos.offsetHeight }; sum = 0; l.forEach((q, i) => { const k = i ? q.k : 1 - l[1].k; if (k > .02) [...q.a, ...q.b].forEach((v) => { sum = sum * 31 + Math.round(v * 255 * 7) | 0; }); }); sum = sum * 31 + Math.round(l[1].k * 40) | 0;
  }

  // What lies round one piece now. Also says whether anything there changed.
  let budget = 0;
  function around(g, D) {
    const x0 = g.x - PAD, y0 = g.y - PAD, x1 = g.x + g.w + PAD, y1 = g.y + g.h + PAD, list = []; let s = sum + (ground.layers ? Math.round(g.y / 24) : 0) | 0;
    const mix = (v) => { s = s * 31 + (v | 0) | 0; };
    for (const t of near) {
      if (t.own === g.el || g.row && t.el.contains(g.row)) continue; const r = rect(t.n); if (r.right < x0 || r.left > x1 || r.bottom < y0 || r.top > y1 || r.width < 1 || r.height < 1) continue;
      const n = look(t.n), c = g.row && t.own && g.row.contains(t.own) ? null : t.n.up && t.n.up.c; if (n.a < .02 || n.cs.visibility === 'hidden') continue; if (c && (c[2] < x0 || c[0] > x1 || c[3] < y0 || c[1] > y1)) continue;
      const d = { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, w: r.width / 2, h: r.height / 2, a: n.a, c, r: t.radius ? (t.radius.endsWith('%') ? parseFloat(t.radius) / 100 * r.width : parseFloat(t.radius)) : 0 };
      if (Math.abs(n.t) > .01) { // turned: its own size, not the box round it
        const a = Math.abs(Math.cos(n.t)), b = Math.abs(Math.sin(n.t)), w = t.el.offsetWidth || (t.size ? t.size[0] : r.width), h = t.el.offsetHeight || (t.size ? t.size[1] : r.height), z = r.width / (w * a + h * b) / 2; d.w = w * z; d.h = h * z; d.turn = n.t;
      }
      if (t.kind === 'text') { d.w += 4; d.h += 4; }
      if (t.kind !== 'box' && t.kind !== 'live') {
        const key = t.kind === 'img' ? t.el.currentSrc : t.kind === 'text' ? Math.round(t.el.offsetWidth / 3) + (t.own && t.own.classList.contains('on-light') ? 'l' : '') : '1';
        if (!D.tex.has(t) || t.key !== key) { if (budget > 0 && t.tries < 90) { budget--; t.tries++; let ok = false; try { ok = raster(t); if (ok) D.keep(t, pad); } catch (e) { t.tries = 99; } if (ok) { t.key = key; t.tries = 0; mix(7); } else if (!D.tex.has(t)) { late = true; continue; } } else if (!D.tex.has(t)) { late = late || t.tries < 90; continue; } }
      }
      if (t.pill) { const on = t.el.classList.contains('on-light'); t.fill = on ? [1, 1, 1, .6] : [.04, .08, .16, .9]; t.edge = on ? [.6, .66, .76, .5] : [.04, .08, .16, .9]; mix(on ? 3 : 5); }
      t.d = d; list.push(t); mix((r.left - g.x) * 3); mix((r.top - g.y) * 3); mix(r.width * 3); mix(r.height * 2); mix(n.a * 60); if (d.turn) mix(d.turn * 60); if (t.beat) mix(t.beat);
    }
    return [list, s];
  }
  let late = false, near = [], ago = 99, quiet = 0, going = false, ready = false, turn = 0;
  function sift() { // which items are close enough to matter for the next few frames
    ago = 0; const H = innerHeight, zones = glass.filter((g) => g.near && !(g.own && hidden())).map((g) => { const r = rect(g.n); return [r.top - PAD - 420, r.bottom + PAD + 420]; });
    const by = (n) => { const r = rect(n); return r.bottom > -H && r.top < 2 * H && zones.some((z) => r.bottom > z[0] && r.top < z[1]); };
    near = []; for (const p of parts.values()) if (by(p.n)) for (const t of p.list) if (by(t.n)) near.push(t);
  }
  const nav = document.querySelector('.nav'), hidden = () => nav && nav.classList.contains('nav--hidden');
  function show(g) {
    const r = rect(g.n); if (r.width < 4 || r.bottom < -20 || r.top > innerHeight + 20 || !g.row && (r.right < -20 || r.left > innerWidth + 20)) return false;
    if (look(g.n).a < .02 || g.n.cs.visibility === 'hidden') return false;
    g.x = r.left; g.y = r.top; g.w = g.el.offsetWidth; g.h = g.el.offsetHeight; if (Math.abs(g.w - r.width) > 1) { g.x = (r.left + r.right - g.w) / 2; g.y = (r.top + r.bottom - g.h) / 2; }
    const D = g.own ? S : crowd(); if (!D || D.gl.isContextLost()) { end('lost'); return false; }
    const to = g.el.classList.contains('on-light') ? 1 : 0, was = g.light; g.light = g.row ? to : was + Math.max(-.12, Math.min(.12, to - was));   // a filter pill turns in one go with its words
    if (!g.cs) { g.cs = 1; g.r = parseFloat(g.n.cs.borderTopLeftRadius); g.smoke = parseFloat(g.n.cs.getPropertyValue('--smoke')) || .3; }
    const slim = g.own || g.row; g.b = slim ? Math.min(12, g.h * .3) : big ? 20 : 16; g.b = Math.min(g.b, g.w / 5, g.h / 3.2); g.k = Math.min(slim ? 3 : 2, Math.max(1, devicePixelRatio || 1));
    const L = g.light; g.tint = [.012 + L * .988, .04 + L * .96, .12 + L * .88, g.smoke + (.5 - g.smoke) * L];
    const [list, s0] = around(g, D), s = (s0 * 31 + g.w * 7 + g.h | 0) + Math.round(L * 50); if (s === g.sig && g.shown && was === g.light) return false;
    if (!g.cv) { g.cv = sheetFor(); g.ink = g.cv.getContext('2d'); } if (!g.cv.isConnected) g.el.appendChild(g.cv);
    // The filter pills stand on white that goes on past the screen's edge. The chosen one is dark glass, so its rim looks through grey, not white, and no blue shows (Johnny on the menu, Dec 27).
    D.draw(g, list, g.row ? { flat: [.34, .36, .41].map((v) => v + (1 - v) * L) } : ground); g.sig = s; if (!g.shown) { g.shown = true; g.el.classList.add('is-lens'); } return true;
  }
  const crowd = () => { if (!R && (R = studio(document.createElement('canvas')))) R.cv.addEventListener('webglcontextlost', lost); return R; };
  function frame() {
    if (ended) return; if (document.hidden) { going = false; return; }
    F++; late = false; budget = 1; let moved = false, n = 0; readGround(); if (++ago > 5) sift();
    if (menu && !hidden()) moved = show(glass.find((g) => g.own));
    // The cards take turns, two drawings a frame at most, so a crowd of them never slows the scroll.
    const c = glass.filter((g) => g.near && !g.own);
    for (const g of c) if (g.row && !ended && g.shown && g.light !== (g.el.classList.contains('on-light') ? 1 : 0) && show(g)) { n++; moved = true; }   // a pill that was just picked goes first
    for (let i = 0; i < Math.min(c.length, 6) && n < 2; i++) { turn = (turn + 1) % c.length; if (!ended && show(c[turn])) { n++; moved = true; } }
    quiet = moved || late ? 0 : quiet + 1; if (quiet < 24) requestAnimationFrame(frame); else going = false;
  }
  function wake() { if (ended || !ready) return; quiet = 0; if (!going) { going = true; requestAnimationFrame(frame); } }
  const beat = setInterval(() => { if (!document.hidden && glass.some((g) => g.near && !g.own)) wake(); }, 400);
  const resized = () => { big = wide(); glass.forEach((g) => { g.cs = 0; g.sig = 0; }); items.forEach((t) => { t.tries = 0; }); ago = 99; wake(); };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', resized); addEventListener('pageshow', resized); document.addEventListener('visibilitychange', resized); // a phone can empty a canvas while you're in another app
   if (nav) nav.addEventListener('transitionrun', wake); document.querySelectorAll('.rd-pills').forEach((e) => e.addEventListener('click', wake));
  function lost(e) { if (e) e.preventDefault(); end('lost'); }
  if (mine) mine.addEventListener('webglcontextlost', lost);
  // The turning mark is a live 3D drawing: js/wm-logo.js hands it over each time it is drawn.
  const live = items.find((t) => t.kind === 'live'), small = document.createElement('canvas'), sx = small.getContext('2d', { willReadFrequently: true }); let odd = 0;
  window.glassLive = (cv) => {
    if (ended || !live || !R || !glass.some((g) => g.near && g.shown && g.el.matches('.c3__tile')) || (odd = !odd)) return; const z = 260 / Math.max(cv.width, cv.height);
    small.width = Math.round(cv.width * z); small.height = Math.round(cv.height * z); sx.drawImage(cv, 0, 0, small.width, small.height); R.keep(live, small); live.beat = (live.beat || 0) + 1; wake();
  };
  function end(why) {
    if (ended) return; ended = true; clearInterval(beat); eye.disconnect(); window.glassLive = null; removeEventListener('scroll', wake); removeEventListener('resize', resized); removeEventListener('pageshow', resized); document.removeEventListener('visibilitychange', resized); if (nav) nav.removeEventListener('transitionrun', wake);
    glass.forEach((g) => { g.el.classList.remove('is-lens'); if (g.cv) g.cv.remove(); }); [S, R].forEach((D) => { const x = D && !D.gl.isContextLost() && D.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }); over(why);
  }
  // Give back the pictures of what is far away.
  const tidy = setInterval(() => { if (ended) return clearInterval(tidy); if (going) return; const H = innerHeight; F++; items.forEach((t) => { if (t.kind === 'box' || t.kind === 'live') return; const r = rect(t.n); if (r.bottom < -3 * H || r.top > 4 * H) [S, R].forEach((D) => D && D.drop(t)); }); }, 5000);
  ready = true; wake(); if (glass.length > 1) setTimeout(() => { if (!ended && !crowd()) end('lost'); }, 600); // made ready while the page is still at the top
  return { end };
}

// Read the page in small bites, then begin.
(function () {
  const save = navigator.connection && navigator.connection.saveData; if (save || !('IntersectionObserver' in window) || !document.querySelector('.glass')) return;
  let on = null, tries = 0; const go = () => { if (on || tries > 5 || document.hidden) return; on = open(() => { on = null; tries++; setTimeout(go, 700 * tries); }); setTimeout(() => { if (on) tries = 0; }, 6e4); };
  const begin = () => {
    const w = walk(document.body), bite = () => { const t = performance.now(); while (performance.now() - t < 5) if (w.next().done) { go(); return; } setTimeout(bite, 8); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(bite);
  };
  document.addEventListener('visibilitychange', () => setTimeout(go, 400));
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
})();
