"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BLOCK, fragment, probe, vertex } from "./metal.glsl";
import { sharpness, useSteadyRate } from "./quality";

export interface MetalProps {
  form: number;
  active: boolean;
  /** Where the metal sits, 0..1 from the bottom left, and how large it is. */
  center: [number, number];
  scale: number;
  onReady?: () => void;
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function Surface({ form, center, scale, onReady }: MetalProps) {
  const { size, gl, scene, camera } = useThree();
  const steady = useSteadyRate();
  const pointer = useRef({ x: 0, y: 0, inside: 0 });
  const s = useRef({ a: 0, b: 0, m: 1, px: 0, py: 0, vx: 0, vy: 0, grab: 0, tx: 0, ty: 0, ready: false });
  const uniforms = useMemo(() => ({
    uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 2.6 }, uA: { value: 0 }, uB: { value: 0 }, uMix: { value: 1 },
    uScale: { value: scale }, uIntro: { value: 0 }, uCenter: { value: new THREE.Vector2(...center) },
    uPull: { value: new THREE.Vector2() }, uTilt: { value: new THREE.Vector2() }, uGrab: { value: 0 }, uProbe: { value: null as THREE.Texture | null },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);
  const mat = useRef<THREE.ShaderMaterial>(null);
  // The probe reads the same live uniforms as the main pass and is drawn at an eighth of the size.
  const pre = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: probe, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material); mesh.frustumCulled = false;
    const own = new THREE.Scene(); own.add(mesh);
    return { target, material, mesh, scene: own };
  }, []);
  useEffect(() => () => { pre.target.dispose(); pre.material.dispose(); pre.mesh.geometry.dispose(); }, [pre]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = gl.domElement.getBoundingClientRect();
      pointer.current = { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height, inside: e.clientY < r.bottom ? 1 : 0 };
    };
    const leave = () => { pointer.current.inside = 0; };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, [gl]);

  useFrame((_, raw) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    const dt = Math.min(raw, 0.05), st = s.current, p = pointer.current;
    u.uRes.value.set(gl.domElement.width, gl.domElement.height);
    u.uTime.value += dt;
    u.uIntro.value = Math.min(1, u.uIntro.value + dt / 1.4);
    u.uScale.value += (scale - u.uScale.value) * 0.08;
    u.uCenter.value.lerp(new THREE.Vector2(...center), 0.08);
    // melt to the requested form, but let a melt in progress finish first
    if (st.m >= 1 && st.b !== form) { st.a = st.b; st.b = form; st.m = 0; }
    st.m = Math.min(1, st.m + dt / 1.5);
    u.uA.value = st.a; u.uB.value = st.b; u.uMix.value = ease(st.m);
    // spring toward the pointer, in object space
    const aspect = size.width / size.height;
    const tx = (p.x - u.uCenter.value.x) * aspect * u.uScale.value * 1.7, ty = (p.y - u.uCenter.value.y) * u.uScale.value * 1.7;
    const dist = Math.hypot(tx, ty), reach = p.inside && dist < 2.5 ? 1 : 0, lim = Math.min(1, 1.5 / Math.max(dist, 0.01));
    st.grab += ((reach ? 1 : 0) - st.grab) * (1 - Math.exp(-dt * 4));
    const gx = reach ? tx * lim : 0, gy = reach ? ty * lim : 0;
    st.vx += ((gx - st.px) * 46 - st.vx * 8.5) * dt; st.vy += ((gy - st.py) * 46 - st.vy * 8.5) * dt;
    st.px += st.vx * dt; st.py += st.vy * dt;
    u.uPull.value.set(st.px, st.py); u.uGrab.value = st.grab;
    st.tx += ((p.inside ? (p.x - 0.5) * 0.7 : 0) - st.tx) * dt * 2.4; st.ty += ((p.inside ? (p.y - 0.5) * -0.45 : 0) - st.ty) * dt * 2.4;
    u.uTilt.value.set(st.tx, st.ty);
    steady(raw);
    const w = Math.ceil(gl.domElement.width / BLOCK), h = Math.ceil(gl.domElement.height / BLOCK);
    if (pre.target.width !== w || pre.target.height !== h) pre.target.setSize(w, h);
    pre.material.uniforms = u; gl.setRenderTarget(pre.target); gl.render(pre.scene, camera);
    u.uProbe.value = pre.target.texture; gl.setRenderTarget(null); gl.render(scene, camera);
    if (!st.ready) { st.ready = true; onReady?.(); }
  }, 1);

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent premultipliedAlpha depthTest={false} depthWrite={false} blending={THREE.CustomBlending} blendSrc={THREE.OneFactor} blendDst={THREE.OneMinusSrcAlphaFactor} />
    </mesh>
  );
}

export default function Metal(props: MetalProps) {
  return (
    <Canvas flat linear dpr={sharpness()} frameloop={props.active ? "always" : "never"} gl={{ antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }} style={{ pointerEvents: "none" }} aria-hidden>
      <Surface {...props} />
    </Canvas>
  );
}
