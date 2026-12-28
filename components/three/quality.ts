import { useThree } from "@react-three/fiber";
import { useRef } from "react";

/** Two samples per CSS pixel on every screen (ordinary monitors get smooth edges from it), within a fixed pixel budget. */
export function sharpness(budget = 7.5e6) {
  if (typeof window === "undefined") return 1;
  return Math.max(1, Math.min(2, Math.sqrt(budget / (innerWidth * innerHeight))));
}

/**
 * Lowers resolution only when the GPU is slow for a sustained stretch. Uses the median of 90 frames after a warm-up,
 * so a stutter while the page loads, or a hidden tab, never costs sharpness. Never goes below one sample per pixel.
 */
export function useSteadyRate() {
  const { setDpr, viewport } = useThree();
  const s = useRef({ warm: 0, list: [] as number[], slow: 0 });
  return (dt: number) => {
    const q = s.current;
    if (dt > 0.15 || document.hidden) { q.list = []; q.warm = 0; return; }
    if ((q.warm += dt) < 2 || viewport.dpr <= 1) return;
    q.list.push(dt);
    if (q.list.length < 90) return;
    const mid = q.list.sort((a, b) => a - b)[45]; q.list = [];
    q.slow = mid > 0.024 ? q.slow + 1 : 0;
    if (q.slow === 2) { q.slow = 0; q.warm = 0; setDpr(Math.max(1, viewport.dpr * 0.78)); }
  };
}
