/* Both ways, what the laptop shows: a desktop picture, the phrases from the two
   paragraphs on a wheel, and a clear glass lens that enlarges the one in the
   middle. Drawn in the shader, so it is as sharp as the device it is on.
   Pictures: assets/3d/ways-wall.webp (the desktop) and ways-type.webp (the
   phrases, red = letters, green = marks). Units: the screen is 336 x 210, y down. */
import { LIGHT } from './lens.js?v=822ec6ba58';
export const LENS = { w: 308, h: 56, x: 168, y: 107 };
export const GLSL = `
${LIGHT}
uniform sampler2D uWall, uType; uniform float uPos, uZoom, uIn;
const float GAP = 34., TH = .30, LEFT = 41.;
const vec2 LC = vec2(${LENS.x.toFixed(1)}, ${LENS.y.toFixed(1)}), LH = vec2(${(LENS.w / 2).toFixed(1)}, ${(LENS.h / 2).toFixed(1)});
// gx, gy: how far a pixel reaches here. Handed in, never left to the graphics chip to work out: inside the pill's branches it
// guesses that wrong along their border, which drew a dashed line round the pill on an iPhone (Johnny, Dec 27).
vec3 wallAt(vec2 s, vec2 gx, vec2 gy) { const vec2 S = vec2(336., 210.); return textureGrad(uWall, clamp(s / S, .002, .998), gx / S, gy / S).rgb; }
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
vec3 deskAt(vec2 s, float mag, float px, vec2 gx, vec2 gy) {
  vec2 at = LC + (s - LC) / mag; vec3 c = wallAt(at, gx / mag, gy / mag);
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
// Through the lens, lp from its middle: the same quiet liquid glass as every card below the hero (js/lens.js), clear and
// larger in the middle, the rim bending what passes and splitting it into colours. Here the rim is 9 wide.
vec3 lensAt(vec2 lp, float px) {
  const float B = 9., K = B / 16.; float d = max(-pill(lp, LH), 0.), x = 1. - clamp(d / B, 0., 1.); vec2 s = LC + lp, gx = dFdx(lp), gy = dFdy(lp);
  vec2 n = normalize(vec2(pill(lp + vec2(.5, 0.), LH) - pill(lp - vec2(.5, 0.), LH), pill(lp + vec2(0., .5), LH) - pill(lp - vec2(0., .5), LH)) + 1e-5); vec3 c;
  if (x > 0.) {
    float bend = B * (.6 * x + 3.2 * x * x * x) * .3, fold = smoothstep(1.4, .3, d), split = .65 * x * x + .25 * x, glow = smoothstep(0., .2, x) * (1. - fold) * .5; vec3 sum = vec3(0.), wt = vec3(0.);
    for (int i = 0; i < 9; i++) {
      float t = float(i) / 8.; vec3 w = hue(t); vec2 o = lp + n * mix(bend * (1. + split * (t - .5)), -B * (1.4 + 1.6 * t) * .3, fold);
      sum += (deskAt(LC + o, uZoom, px * (1. + 2. * x), gx, gy) + glow * (strip(o, LH, LH.y, vec2(-.68, -.733), 12., 9.5, K) + .34 * strip(o, LH, LH.y, vec2(.8, .6), 11., 8., K) + .22 * strip(o, LH, LH.y, vec2(-.86, .51), 12., 5.5, K))) * w; wt += w;
    }
    c = sum / wt;
  } else c = deskAt(s, uZoom, px, gx, gy);
  float tl = max(dot(n, normalize(vec2(-.6, -.8))), 0.), br = max(dot(n, normalize(vec2(.6, .8))), 0.), tr = max(dot(n, normalize(vec2(.8, -.6))), 0.);
  c += exp(-pow((d - vec3(.75, 1.05, 1.5) * .8) / max(.5, px), vec3(2.))) * vec3(.85, .92, 1.) * (.62 * tl * tl * tl + .3 * tr * tr * tr + .34 * br * br * br + .07);
  c *= 1. - .17 * smoothstep(.9, 3., d) * smoothstep(B, B * .5, d) * (.25 + .75 * n.y * n.y);
  return mix(c, vec3(0., .01, .04), .6 * smoothstep(.5, 0., d));
}
`;
