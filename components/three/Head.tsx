"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { vertex } from "./metal.glsl";
import { headFragment } from "./head.glsl";
import { sharpness, useSteadyRate } from "./quality";

function Bust({ onReady }: { onReady?: () => void }) {
  const { gl } = useThree();
  const steady = useSteadyRate();
  const aim = useRef({ x: 0, y: 0 }), ready = useRef(false);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uRes: { value: new THREE.Vector2(1, 1) }, uTurn: { value: new THREE.Vector2(0.35, 0) }, uTime: { value: 0 }, uIntro: { value: 0 }, uSplit: { value: 0.02 } }), []);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      aim.current = { x: Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 1.8)), y: Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / innerHeight * 1.4)) };
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [gl]);
  useFrame((_, raw) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    const dt = Math.min(raw, 0.05), k = 1 - Math.exp(-dt * 2.2);
    steady(raw);
    u.uRes.value.set(gl.domElement.width, gl.domElement.height);
    u.uTime.value += dt;
    u.uIntro.value = Math.min(1, u.uIntro.value + dt / 2.6);
    const idle = Math.sin(u.uTime.value * 0.35) * 0.12;
    u.uTurn.value.x += (aim.current.x * 0.55 + idle - u.uTurn.value.x) * k;
    u.uTurn.value.y += (-aim.current.y * 0.2 - u.uTurn.value.y) * k;
    if (!ready.current) { ready.current = true; onReady?.(); }
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={headFragment} uniforms={uniforms} transparent depthTest={false} depthWrite={false} blending={THREE.CustomBlending} blendSrc={THREE.OneFactor} blendDst={THREE.OneMinusSrcAlphaFactor} />
    </mesh>
  );
}

export default function Head({ active, onReady }: { active: boolean; onReady?: () => void }) {
  return (
    <Canvas flat linear dpr={sharpness()} frameloop={active ? "always" : "never"} gl={{ antialias: false, alpha: true, premultipliedAlpha: true }} style={{ pointerEvents: "none" }} aria-hidden>
      <Bust onReady={onReady} />
    </Canvas>
  );
}
