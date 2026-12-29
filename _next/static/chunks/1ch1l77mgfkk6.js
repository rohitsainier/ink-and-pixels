(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,96577,a=>{"use strict";var b=a.i(43476),c=a.i(75056),d=a.i(98903),e=a.i(38408),f=a.i(71645),g=a.i(90072),h=a.i(74211);let i=`
precision highp float;
uniform vec2 uRes, uTurn; uniform float uTime, uIntro, uSplit;
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*.25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float ell(vec3 p, vec3 r){ float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(r1, r2, h); }

float map(vec3 p){
  vec3 b = p; // shoulders stay still, the head turns
  vec3 q = p; q.y -= -.62; q.xz *= rot(uTurn.x); q.yz *= rot(uTurn.y); q.y += -.62;
  vec3 s = vec3(abs(q.x), q.yz);
  float d = ell(q - vec3(0., .30, -.08), vec3(.545, .60, .69));            // skull
  d = smin(d, ell(q - vec3(0., -.02, .15), vec3(.45, .58, .47)), .20);      // face
  d = smin(d, ell(s - vec3(.20, -.36, .14), vec3(.19, .20, .28)), .20);     // jaw
  d = smin(d, ell(q - vec3(0., -.50, .43), vec3(.13, .10, .12)), .16);       // chin
  d = smin(d, ell(s - vec3(.27, -.07, .40), vec3(.14, .10, .12)), .16);     // cheekbones
  d = smin(d, cap(s, vec3(.08, .235, .565), vec3(.30, .25, .465), .052, .035), .10); // brow
  d = smax(d, -(ell(s - vec3(.19, .115, .68), vec3(.13, .070, .11))), .13);   // sockets
  d = smin(d, ell(s - vec3(.187, .100, .475), vec3(.118, .080, .105)), .03);   // closed eyes
  d = smax(d, -(ell(s - vec3(.187, .062 + .5 * (s.x - .187) * (s.x - .187), .58), vec3(.120, .0095, .06))), .014); // lash line
  d = smin(d, cap(q, vec3(0., .19, .54), vec3(0., -.085, .705), .040, .070), .08); // nose
  d = smin(d, ell(s - vec3(.070, -.110, .615), vec3(.055, .046, .065)), .05);    // wings
  d = smin(d, ell(q - vec3(0., -.27, .52), vec3(.21, .13, .11)), .10);            // mouth mound
  d = smin(d, ell(s - vec3(.045, -.243, .605), vec3(.120, .032, .055)), .03);      // upper lip
  d = smin(d, ell(q - vec3(0., -.322, .600), vec3(.125, .043, .062)), .03);        // lower lip
  d = smax(d, -(ell(q - vec3(0., -.279 + .25 * q.x * q.x, .67), vec3(.175, .0095, .07))), .014);    // mouth line
  d = smax(d, -(ell(q - vec3(0., -.182, .70), vec3(.020, .045, .045))), .04);     // philtrum
  d = smin(d, max(ell(s - vec3(.545, .03, -.04), vec3(.065, .17, .115)), -ell(s - vec3(.62, .04, .02), vec3(.05, .10, .065))), .05); // ears
  d = smin(d, cap(b, vec3(0., -.35, -.12), vec3(0., -1.05, -.2), .27, .31), .14);   // neck
  vec3 bs = vec3(abs(b.x), b.yz);
  d = smin(d, cap(bs, vec3(.1, -1.22, -.2), vec3(1.0, -1.44, -.22), .3, .3), .3);
  d = smin(d, ell(b - vec3(0., -1.75, -.1), vec3(1.0, .6, .46)), .3);
  return d;
}
vec3 normal(vec3 p){ vec2 e = vec2(.0018, -.0018); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec3 ro = vec3(0., -.28, 5.2), rd = normalize(vec3(uv.x, uv.y, -2.05));
  float t = 3.4; bool hit = false;
  for (int i = 0; i < 80; i++) { float d = map(ro + rd * t); if (d < .0012) { hit = true; break; } t += d * .85; if (t > 7.2) break; }
  vec4 col = vec4(0.);
  if (hit) {
    vec3 p = ro + rd * t, n = normal(p);
    vec3 key = normalize(vec3(-.62, .50, .95)), rim = normalize(vec3(.95, .15, -.25));
    float ao = clamp(map(p + n * .09) / .09, 0., 1.) * clamp(map(p + n * .24) / .24, .3, 1.);
    float sh = 1.; float st = .03; for (int i = 0; i < 14; i++) { float h = map(p + key * st); sh = min(sh, 9. * h / st); st += clamp(h, .03, .16); }
    float dif = max(dot(n, key), 0.) * clamp(sh, 0., 1.);
    float rimL = pow(max(dot(n, rim), 0.), 1.4);
    float ndv = max(dot(n, -rd), 0.), edge = pow(1. - ndv, 3.);
    float tone = .16 * ao + dif * .74 * mix(ao, 1., .35) + pow(max(dot(reflect(rd, n), key), 0.), 18.) * .35;
    float other = rimL * .85 + edge * .25;
    float ink = clamp(tone + other * .75, 0., 1.);
    // the seam breathes, and drifts with the turn of the head
    float seam = p.x - uSplit - .05 * sin(p.y * 4. + uTime * .6);
    float m = smoothstep(-.05, .05, seam);
    float px = 5.2 / uRes.y / 2.05 * (t / 5.2);
    // lines follow the form because they are cut in object space
    float f = 52.; float w = (p.y + p.z * .32 + .012 * sin(p.x * 7. + uTime * .5)) * f; float l = abs(fract(w) - .5);
    float line = smoothstep(-px * f * 1.1, px * f * 1.1, ink * .46 - l);
    vec2 g = vec2(p.x + p.z * .0, p.y) * 38.; g.x += .5 * step(.5, fract(floor(g.y) * .5)); vec2 c = fract(g) - .5;
    float dotg = smoothstep(-px * 38. * 1.1, px * 38. * 1.1, sqrt(ink) * .5 - length(c));
    float a = mix(line, dotg, m);
    vec3 warm = mix(vec3(1., .42, .30), vec3(1., .93, .88), smoothstep(.1, .75, tone));
    vec3 cool = mix(vec3(.42, .26, 1.), vec3(.80, .74, 1.), smoothstep(.1, .8, tone));
    vec3 c2 = mix(warm, cool, m); c2 = mix(c2, vec3(1., .24, .60), clamp(other * 1.1, 0., 1.) * m * .85);
    float fade = smoothstep(-1.62, -.95, p.y);
    a *= fade * smoothstep(0., .35, uIntro * 2.2 - (p.y * .5 + .75));
    col = vec4(c2 * a, a);
  }
  gl_FragColor = col;
}`;var j=a.i(91951);function k({onReady:a}){let{gl:c}=(0,e.f)(),l=(0,j.B)(),m=(0,f.useRef)({x:0,y:0}),n=(0,f.useRef)(!1),o=(0,f.useRef)(null),p=(0,f.useMemo)(()=>({uRes:{value:new g.wq(1,1)},uTurn:{value:new g.wq(.35,0)},uTime:{value:0},uIntro:{value:0},uSplit:{value:.02}}),[]);return(0,f.useEffect)(()=>{let a=a=>{let b=c.domElement.getBoundingClientRect();m.current={x:Math.max(-1,Math.min(1,(a.clientX-b.left-b.width/2)/innerWidth*1.8)),y:Math.max(-1,Math.min(1,(a.clientY-b.top-b.height/2)/innerHeight*1.4))}};return addEventListener("pointermove",a,{passive:!0}),()=>removeEventListener("pointermove",a)},[c]),(0,d.f)((b,d)=>{let e=o.current?.uniforms;if(!e)return;let f=Math.min(d,.05),g=1-Math.exp(-(2.2*f));l(d),e.uRes.value.set(c.domElement.width,c.domElement.height),e.uTime.value+=f,e.uIntro.value=Math.min(1,e.uIntro.value+f/2.6);let h=.12*Math.sin(.35*e.uTime.value);e.uTurn.value.x+=(.55*m.current.x+h-e.uTurn.value.x)*g,e.uTurn.value.y+=(-(.2*m.current.y)-e.uTurn.value.y)*g,n.current||(n.current=!0,a?.())}),(0,b.jsxs)("mesh",{frustumCulled:!1,children:[(0,b.jsx)("planeGeometry",{args:[2,2]}),(0,b.jsx)("shaderMaterial",{ref:o,vertexShader:h.s,fragmentShader:i,uniforms:p,transparent:!0,depthTest:!1,depthWrite:!1,blending:g.UM,blendSrc:g.Vt,blendDst:g.oL})]})}a.s(["default",0,function({active:a,onReady:d}){return(0,b.jsx)(c.f,{flat:!0,linear:!0,dpr:(0,j.h)(),frameloop:a?"always":"never",gl:{antialias:!1,alpha:!0,premultipliedAlpha:!0},style:{pointerEvents:"none"},"aria-hidden":!0,children:(0,b.jsx)(k,{onReady:d})})}],96577)},92712,function(a){a.n(a.i(96577))}]);