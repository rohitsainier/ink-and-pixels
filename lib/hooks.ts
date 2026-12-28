"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

/** SSR-safe media query. Server and first paint use `fallback`. */
export function useMedia(query: string, fallback = false) {
  const subscribe = useCallback((cb: () => void) => {
    const m = matchMedia(query);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  }, [query]);
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => fallback);
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");

/** True while the element is near the viewport. With `once`, stays true. */
export function useInView<T extends Element>(ref: RefObject<T | null>, { margin = "0px", once = false, amount = 0 } = {}) {
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      set(e.isIntersecting);
      if (e.isIntersecting && once) io.disconnect();
    }, { rootMargin: margin, threshold: amount });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, once, amount]);
  return inView;
}

/** rAF loop that only runs while `active`. dt is capped so a hidden tab never causes a jump. */
export function useFrameLoop(fn: (t: number, dt: number) => void, active: boolean) {
  const f = useRef(fn);
  useEffect(() => { f.current = fn; });
  useEffect(() => {
    if (!active) return;
    let id = 0, last = performance.now(), t = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; t += dt;
      f.current(t, dt);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active]);
}
