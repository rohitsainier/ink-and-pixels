/** Liquid metal, ray-marched in two passes. One material that melts between five forms. */
export const vertex = /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const scene = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uA, uB, uMix, uScale, uIntro;
uniform vec2 uCenter, uPull, uTilt;
uniform float uGrab;

float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*.25; }
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float box2(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
float extrude(float d, float z, float h, float r){ vec2 w = vec2(d, abs(z) - h) + r; return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - r; }
float capsule(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }

float fDrop(vec3 p){
  float t = uTime;
  vec3 q = p; q.x *= 1.0 + .05 * sin(t * .9); q.y *= 1.0 - .04 * sin(t * .9);
  float d = length(q) - .92;
  d += .055 * sin(q.x * 2.6 + t * .8) * sin(q.y * 2.3 - t * .7) * sin(q.z * 2.4 + t * .6);
  vec3 a = vec3(1.18 * cos(t * .42), .62 * sin(t * .55), .7 * sin(t * .42));
  vec3 b = vec3(-1.12 * cos(t * .36 + 1.0), -.78 * sin(t * .36 + .4), .5 * sin(t * .5));
  vec3 c = vec3(.45 * sin(t * .5), 1.28 * cos(t * .33 + 2.2), .45 * cos(t * .4));
  d = smin(d, length(p - a) - .27, .5);
  d = smin(d, length(p - b) - .2, .45);
  d = smin(d, length(p - c) - .16, .4);
  return d;
}
float tri2(vec2 p, float r){ const float k = 1.7320508; p.x = abs(p.x) - r; p.y += r / k; if (p.x + k * p.y > 0.) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.; p.x -= clamp(p.x, -2. * r, 0.); return -length(p) * sign(p.y); }
float fPlay(vec3 p){
  p.xz *= rot(.5 * sin(uTime * .6));
  float bulge = .16 * dot(p.xy, p.xy);
  return extrude(tri2(vec2(p.y, p.x + .02), .78) - .34, p.z, .5 - bulge, .3) * .9;
}
float fTear(vec3 p){ // round cone: the drop itself
  p.y += .42; float h = 1.55, r1 = .82, r2 = .03; vec2 q = vec2(length(p.xz), p.y);
  float b = (r1 - r2) / h, a = sqrt(1. - b * b), k = dot(q, vec2(-b, a));
  if (k < 0.) return length(q) - r1; if (k > a * h) return length(q - vec2(0., h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}
float fWindow(vec3 p){
  p.xz *= rot(-.5 + .2 * sin(uTime * .5)); p.yz *= rot(.16);
  float o = box2(p.xy, vec2(1.32, .92), .26);
  float frame = extrude(abs(o + .1) - .1, p.z, .15, .09);
  float bar = extrude(box2(p.xy - vec2(0., .46), vec2(1.2, .07), .06), p.z, .1, .05);
  float side = extrude(box2(p.xy - vec2(-.72, -.16), vec2(.24, .34), .12), p.z, .16, .1);
  float card = extrude(box2(p.xy - vec2(.32, -.02), vec2(.56, .2), .12), p.z - .1 - .05 * sin(uTime), .13, .1);
  float btn = length(p - vec3(.62, -.5, .1)) - .15;
  return smin(smin(smin(frame, bar, .1), side, .06), min(card, btn), .06);
}
float fNodes(vec3 p){
  p.xz *= rot(uTime * .28); p.yz *= rot(.3);
  float k = .2, r = .045;
  vec3 n1 = vec3(1.12, .35, .1), n2 = vec3(-1.0, .62, .35), n3 = vec3(-.55, -.95, -.35), n4 = vec3(.7, -.78, .6), n5 = vec3(.15, 1.05, -.6);
  float d = length(p) - .42;
  d = smin(d, min(length(p - n1) - .25, length(p - n2) - .21), k);
  d = smin(d, min(length(p - n3) - .28, length(p - n4) - .18), k);
  d = smin(d, length(p - n5) - .2, k);
  float w = min(min(capsule(p, vec3(0), n1, r), capsule(p, vec3(0), n2, r)), min(capsule(p, vec3(0), n3, r), capsule(p, vec3(0), n4, r)));
  w = min(w, min(capsule(p, vec3(0), n5, r), capsule(p, n2, n5, r * .7)));
  return smin(d, w, .2);
}
float form(vec3 p, float i){ return i < .5 ? fDrop(p) : i < 1.5 ? fPlay(p) : i < 2.5 ? fWindow(p) : i < 3.5 ? fNodes(p) : fTear(p); }

float map(vec3 p){
  vec3 q = p; q.yz *= rot(uTilt.y); q.xz *= rot(uTilt.x);
  float d = uMix <= 0.0 ? form(q, uA) : uMix >= 1.0 ? form(q, uB) : mix(form(q, uA), form(q, uB), uMix);
  float melt = sin(3.14159 * clamp(uMix, 0., 1.));
  d += melt * (.07 * sin(q.x * 5. + uTime * 2.) * sin(q.y * 4.6 - uTime * 1.7) * sin(q.z * 5.2) - .1);
  d += .008 * sin(q.x * 6. + uTime) * sin(q.y * 7. - uTime * 1.3);
  // the metal reaches for the pointer
  d = smin(d, length(p - vec3(uPull, .55)) - .2 * uGrab, .62 * uGrab + .001);
  return d * .82;
}
const float FOCAL = 3.2;
const vec3 EYE = vec3(0., 0., 6.);
vec3 ray(vec2 frag){ return normalize(vec3((frag - uCenter * uRes) / uRes.y * uScale, -FOCAL)); }
bool bounds(vec3 rd, out float a, out float b){ float k = dot(EYE, rd), h = k * k - (dot(EYE, EYE) - 4.6); if (h <= 0.) return false; h = sqrt(h); a = -k - h; b = -k + h; return true; }
`;

/** Pass one, one texel per BLOCK pixels: how far a whole block of rays can travel before any of them could touch the metal. */
export const BLOCK = 8;
export const probe = scene + /* glsl */ `
void main(){
  vec3 rd = ray(gl_FragCoord.xy * ${BLOCK}.); float t, far, res = 0.;
  if (bounds(rd, t, far)) {
    float cone = uScale / (uRes.y * FOCAL) * ${BLOCK}. * .75 + uScale / (uRes.y * FOCAL) * 2.;
    for (int i = 0; i < 64; i++) { float d = map(EYE + rd * t), c = cone * t; if (d < c) { res = t; break; } t += d - c * .5; if (t > far) break; }
  }
  gl_FragColor = vec4(res, 0., 0., 1.);
}`;

/** Pass two, every pixel: finish the last few steps, then light it. */
export const fragment = scene + /* glsl */ `
uniform sampler2D uProbe;
vec3 normal(vec3 p){ vec2 e = vec2(.0016, -.0016); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }

// A soft box with rounded corners. w is how much of the set one pixel sees, so tight curves stay smooth.
float card(vec3 r, vec3 n, vec3 u, vec2 h, float s, float w){
  float d = dot(r, n); if (d <= 0.02) return 0.0;
  vec3 v = cross(n, u); vec2 q = abs(vec2(dot(r, u), dot(r, v)) / d);
  float rad = min(h.x, h.y) * .9; vec2 k = q - h + rad;
  float o = min(max(k.x, k.y), 0.) + length(max(k, 0.)) - rad; s += w / d;
  return smoothstep(s, -s, o);
}
// A film set in every direction: soft boxes, two coloured walls, a low warm sun.
vec3 studio(vec3 r, float w){
  vec3 c = mix(vec3(.012, .010, .026), vec3(.075, .05, .16), smoothstep(-.7, .9, r.y));
  c += vec3(.34, .12, .95) * .62 * pow(max(dot(r, normalize(vec3(-1., .1, .25))), 0.), 3.);
  c += vec3(1., .10, .42) * .85 * pow(max(dot(r, normalize(vec3(1., -.15, .15))), 0.), 4.);
  c += vec3(1., .40, .14) * .7 * pow(max(dot(r, normalize(vec3(.45, -.9, .35))), 0.), 5.);
  c += vec3(.95, .93, 1.) * 3.0 * card(r, normalize(vec3(-.35, .85, .45)), normalize(vec3(1., .3, 0.)), vec2(1.1, .26), .07, w);
  c += vec3(1., .96, .98) * 2.1 * card(r, normalize(vec3(.8, .35, .55)), normalize(vec3(.6, 0., -1.)), vec2(.09, 1.0), .035, w);
  c += vec3(.55, .42, 1.) * 1.5 * card(r, normalize(vec3(-.95, .05, .35)), normalize(vec3(.3, 0., 1.)), vec2(.3, .9), .16, w);
  c += vec3(.0, .75, 1.) * 1.4 * card(r, normalize(vec3(-.35, -.85, .3)), normalize(vec3(1., 0., .3)), vec2(1.2, .07), .05, w);
  float hz = r.y + .12 * r.x; c += vec3(.55, .2, .5) * .28 * exp(-hz * hz * 60.);
  return c;
}
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }

vec3 filmTint(float ndv, float fr){
  vec3 film = .5 + .5 * cos(6.2831 * (ndv * 1.25 + vec3(.0, .33, .62)) + uTime * .15);
  return mix(vec3(.94, .92, 1.), film * 1.35, .3 + .35 * fr);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - uCenter * uRes) / uRes.y * uScale;
  vec3 rd = ray(gl_FragCoord.xy);
  // light leaking around the object: additive, so alpha stays 0
  float g = length(uv * vec2(.8, 1.));
  vec3 glow = vec3(.30, .13, .72) * .34 * exp(-g * 1.35) + vec3(.9, .12, .42) * .2 * exp(-length(uv - vec2(.9, -.5)) * 1.7);
  vec4 col = vec4(glow * uIntro, 0.);
  float t = texelFetch(uProbe, ivec2(gl_FragCoord.xy) / ${BLOCK}, 0).r, a, far;
  if (t > 0. && bounds(rd, a, far)) {
    float px = uScale / (uRes.y * FOCAL), near = 1e3, tn = t; bool hit = false;
    for (int i = 0; i < 80; i++) {
      float d = map(EYE + rd * t), c = d / (t * px);
      if (c < near) { near = c; tn = t; } // the closest the ray came, in pixels
      if (c < .12) { hit = true; tn = t; break; }
      t += d; if (t > far) break;
    }
    // A ray that just misses is coloured from the point it nearly touched, not from whatever lies behind.
    float cover = hit ? 1. : smoothstep(1.15, .12, near);
    if (cover > 0.) {
      vec3 p = EYE + rd * tn, n = normal(p), v = -rd;
      float ndv = max(dot(n, v), 0.), fr = pow(1. - ndv, 4.);
      vec3 r = reflect(rd, n), e = n * .022;
      float w = clamp(length(fwidth(n)) * 1.4, 0., .3);
      vec3 c = vec3(studio(normalize(r - e), w).r, studio(r, w).g, studio(normalize(r + e), w).b); // light splits at the edges
      // one real bounce: the metal sees itself
      float s = .05, m = 1.; bool own = false; vec3 q = p + n * .02;
      for (int i = 0; i < 20; i++) { float d = map(q + r * s); if (d < .006) { own = true; break; } m = min(m, 7. * d / s); s += max(d, .02); if (s > 2.8) break; }
      if (own) { vec3 q1 = q + r * s, n1 = normal(q1); float nv = max(dot(n1, -r), 0.); c = mix(c, studio(reflect(r, n1), w * 3. + .06) * filmTint(nv, pow(1. - nv, 4.)) * .8, smoothstep(2.7, 1.5, s) * smoothstep(.0, .25, nv)); m = 1.; }
      float ao = mix(.55, 1., smoothstep(0., 1., m)) * clamp(map(p + n * .22) / .17, .45, 1.);
      c = c * filmTint(ndv, fr) * ao + fr * vec3(.42, .25, .85) * .28;
      c = pow(aces(c * 1.15), vec3(.4545));
      col = vec4(mix(col.rgb, c, cover), cover);
    }
  }
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col.rgb += (n - .5) / 255.;
  gl_FragColor = vec4(max(col.rgb, 0.) * uIntro, col.a * uIntro);
}`;
