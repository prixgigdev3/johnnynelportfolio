/* The liquid glass of the whole site, in one place (Johnny, Dec 26: "the exact
   same rule and the exact same aesthetic"). js/sunrise.js uses it for the three
   number cards and js/glass.js for the menu and every other glass card. The page
   part gives scene(): what lies behind and beside the glass. This bends it. */
// The lights and the split, shared with the lens on the laptop too (js/ways-screen.js). k: the size of the rim against 16 px.
export const LIGHT = `
// The room's own lights, only ever seen bent inside a rim: a strip off one corner of a card, l its direction.
float strip(vec2 q, vec2 h, float R, vec2 l, float off, float wide, float k) {
  float a = dot(q, l) - dot(h - R, abs(l)) - R - off * k, b = dot(q, vec2(-l.y, l.x)) - dot((h - R) * sign(l), vec2(-l.y, l.x));
  return smoothstep(wide * k, wide * .35 * k, abs(a)) * exp(-b * b / (420. * k * k));
}
vec3 hue(float t) { return clamp(vec3(1.5 - abs(t - .12) * 4., 1.4 - abs(t - .5) * 4., 1.5 - abs(t - .88) * 4.), 0., 1.); }   // red, green, blue along the split
`;
export const LENS = `
${LIGHT}
const int N = 15;
vec3 scene(vec2 p, float blur);                  // what is there, at p
vec3 spark(vec2 p, float x);                     // its brightest lines, so their colours split wider
float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; vec2 m = max(q, 0.); return pow(pow(m.x, 2.4) + pow(m.y, 2.4), 1. / 2.4) + min(max(q.x, q.y), 0.) - r; }
/* The glass at q from the middle c of a card of half size h: corner R, rim B wide, d px in from its edge.
   calm: 0 the full lens of the hero cards, 1 the same glass with quieter reflections, for everything else (Johnny, Dec 27).
   low: how strong the two lower lights are. zoom: how much the clear middle enlarges. light: 1 over white. smoke darkens (or lightens) the middle.
   Gives the colour, and how far into the rim this is (0 the clear middle, 1 the very edge). */
vec4 glass(vec2 q, vec2 c, vec2 h, float R, float B, float d, float low, float zoom, float light, vec4 smoke, float dark, float calm) {
  float g = .6; vec2 n = vec2(box(q + vec2(g, 0.), h, R) - box(q - vec2(g, 0.), h, R), box(q + vec2(0., g), h, R) - box(q - vec2(0., g), h, R)); n /= max(length(n), 1e-4);
  float t = clamp(d / B, 0., 1.), x = 1. - t, k = B / 16.;
  // The rim is a rounded edge: towards it the view swings outwards, past the card, and in the last hair it folds back in.
  float bend = B * (.6 * x + 3.2 * x * x * x) * (1. - .74 * calm), fold = smoothstep(2.4, .5, d);
  vec2 base = c + q * zoom; vec3 col;
  if (x > 0.) {
    vec3 sum = vec3(0.), wt = vec3(0.); float glow = smoothstep(0., .2, x) * (1. - fold) * mix(1., -.62, light) * (1. - .5 * calm), split = (1.3 * x * x + .5 * x) * (1. - .5 * calm);
    for (int i = 0; i < N; i++) {
      float s = float(i) / float(N - 1); vec3 w = hue(s); float b = mix(bend * (1. + split * (s - .5)), -B * (1.4 + 1.6 * s) * (1. - .7 * calm), fold);
      vec2 z = base + n * b, o = z - c;
      // Where a bright edge crosses the rim, every colour lands in a place of its own: the rainbow streaks.
      sum += (scene(z, .8 * x) + spark(z, x) + glow * (strip(o, h, R, vec2(-.68, -.733), 12., 9.5, k) + low * (.62 * strip(o, h, R, vec2(.8, .6), 11., 8., k) + .4 * strip(o, h, R, vec2(-.86, .51), 12., 5.5, k)))) * w; wt += w;
    }
    col = sum / wt; col.g = min(col.g, max(col.r, col.b) * 1.1 + .03);   // no lone green line as something bright comes in
  } else col = scene(base, 0.);
  col = mix(col, smoke.rgb, smoke.a * (1. - x * x));
  // Light on the glass: from above, left and right.
  float tl = max(dot(n, normalize(vec2(-.6, -.8))), 0.), br = max(dot(n, normalize(vec2(.6, .8))), 0.), tr = max(dot(n, normalize(vec2(.8, -.6))), 0.);
  vec3 line = exp(-pow((d - vec3(.75, 1.05, 1.5)) / .55, vec3(2.))); float wall = smoothstep(1.5, 5., d) * smoothstep(B, B * .5, d);
  col += line * vec3(.85, .92, 1.) * (.62 * tl * tl * tl + .3 * tr * tr * tr + .34 * br * br * br + .07);
  col *= 1. - dark * wall * (.25 + .75 * n.y * n.y);                            // the dark reflection inside the edge, top and bottom
  col = mix(col, mix(vec3(0., .01, .04), vec3(.42, .47, .56), light), mix(.6, .5, light) * smoothstep(.7, 0., d));
  return vec4(col, x);
}
`;
export function program(gl, vert, frag, names) {
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); });
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('glass: ' + gl.getProgramInfoLog(pr) + gl.getAttachedShaders(pr).map((s) => gl.getShaderInfoLog(s)).join(' '));
  const u = {}; names.forEach((n) => { u[n] = gl.getUniformLocation(pr, n); }); return { pr, u };
}
export function square(gl) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}
