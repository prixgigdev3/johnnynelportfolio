/* Both ways, what the laptop shows: a desktop picture, the phrases from the two
   paragraphs on a wheel, and a clear glass lens that enlarges the one in the
   middle. Drawn in the shader, so it is as sharp as the device it is on.
   Pictures: assets/3d/ways-wall.webp (the desktop) and ways-type.webp (the
   phrases, red = letters, green = marks). Units: the screen is 336 x 210, y down. */
export const LENS = { w: 308, h: 56, x: 168, y: 107 };
export const GLSL = `
uniform sampler2D uWall, uType; uniform float uPos, uZoom, uIn;
const float GAP = 34., TH = .30, LEFT = 41.;
const vec2 LC = vec2(${LENS.x.toFixed(1)}, ${LENS.y.toFixed(1)}), LH = vec2(${(LENS.w / 2).toFixed(1)}, ${(LENS.h / 2).toFixed(1)});
vec3 wallAt(vec2 s) { return texture(uWall, clamp(s / vec2(336., 210.), .002, .998)).rgb; }
// One phrase: q is measured in the size it has inside the lens. x = letters, y = mark's disc, z = mark
vec3 rowAt(float i, vec2 q, float px) {
  if (i < -.5 || i > 7.5) return vec3(0.);
  vec2 t = vec2(q.x, clamp(q.y, -19., 19.) + 20.) / vec2(384., 40.); vec3 tx = q.x < 0. || q.x > 380. || abs(q.y) > 19. ? vec3(0.) : textureGrad(uType, vec2(t.x, (t.y + i) / 8.), vec2(px / 384., 0.), vec2(0., px / 320.)).rgb;
  float got = smoothstep(i - .62, i - .12, uPos), d = length(q - vec2(13., 0.)), a = px * .75;
  float ring = smoothstep(a, -a, abs(d - 10.3) - .75) * (1. - got) * .8, r = 11. * (got < .7 ? got / .7 * 1.12 : mix(1.12, 1., (got - .7) / .3));
  float disc = got > .01 ? smoothstep(a, -a, d - r) : 0.;
  return vec3(max(tx.r, ring), disc, tx.g * smoothstep(.45, .9, got));
}
// The desktop and the wheel at a place, "mag" times larger than life round the lens. px = size of a pixel here.
vec3 deskAt(vec2 s, float mag, float px) {
  vec2 at = LC + (s - LC) / mag; vec3 c = wallAt(at);
  float inside = step(1.01, mag);
  // Outside, the rows make room for the lens, as icons do round the one you point at.
  float yo = at.y - LC.y, push = 10. * (1. - inside); yo = sign(yo) * max(abs(yo) - push, 0.);
  float R = GAP / TH, w = clamp(yo / R, -.999, .999), d = asin(w) / TH, i = floor(d + uPos + .5), e = i - uPos, k = cos(e * TH);
  float yy = LC.y + R * sin(e * TH) + sign(e) * push, sc = k * k / 1.55;
  // The left edge stays put as a phrase grows, so its mark sits in the round end of the lens.
  float left = mix(LEFT + 8., 36. / mag + LC.x - LC.x / mag, inside);
  vec3 q = rowAt(i, vec2(at.x - left, at.y - yy) / sc, px / mag / sc);
  float far = abs(e), dim = mix(mix(.62, .0, smoothstep(.4, 3.1, far)), 1., inside);
  vec3 ink = vec3(1.), amb = vec3(1., .52, .06);
  c = mix(c, ink, q.x * dim); c = mix(c, amb, q.y * mix(dim * .95, 1., inside)); c = mix(c, vec3(1.), q.z * dim * step(.5, q.y));
  return c;
}
float pill(vec2 p, vec2 h) { vec2 q = abs(p) - h + h.y; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - h.y; }
// Under the lens: its soft shadow.
float shadeAt(vec2 s) { float d = pill(s - LC - vec2(0., 5.), LH - 3.); return 1. - uIn * .42 * (1. - smoothstep(-6., 20., d)); }
// Through the lens, lp from its middle: clear and larger in the middle, bent and split at the rim, a thin bright edge.
vec3 lensAt(vec2 lp, float px) {
  float d = pill(lp, LH), e = clamp(1. + d / 15., 0., 1.); vec2 n = normalize(vec2(pill(lp + vec2(.5, 0.), LH) - pill(lp - vec2(.5, 0.), LH), pill(lp + vec2(0., .5), LH) - pill(lp - vec2(0., .5), LH)) + 1e-5);
  float b = e * e * e * e * 11.; vec3 c;
  vec2 s = LC + lp; c.r = deskAt(s + n * b * .90, uZoom, px).r; c.g = deskAt(s + n * b, uZoom, px).g; c.b = deskAt(s + n * b * 1.10, uZoom, px).b;
  float lite = dot(n, normalize(vec2(-.55, -.84)));
  c = mix(c, vec3(1.), .03);                                   // a breath of white in the glass
  c *= 1. - .16 * smoothstep(.55, 1., e) * smoothstep(-.2, .9, -lite);  // the far side falls into shade
  c += vec3(.75, .87, 1.) * .16 * pow(e, 3.) * smoothstep(.1, 1., lite);
  float rim = smoothstep(-1.7 - px, -1.0, d) * smoothstep(.1 + px, -.2, d); c = mix(c, vec3(1.), rim * (.16 + .78 * pow(abs(lite), 1.6)) * .95);
  c = mix(c, vec3(.0, .02, .06), smoothstep(-.6 - px, -.1, d) * .25);
  return c;
}
`;
