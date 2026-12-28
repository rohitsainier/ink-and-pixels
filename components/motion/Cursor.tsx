"use client";
import { useEffect, useRef, useState } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";

/**
 * A drop that follows the pointer exactly, with a trailing body that stretches with speed.
 * Any element with data-cursor="Label" turns the body into a labelled button.
 */
export function Cursor() {
  const fine = useFinePointer(), calm = useReducedMotion();
  const on = fine && !calm;
  const dot = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [text, setText] = useState("");

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    let x = -100, y = -100, bx = x, by = y, id = 0, scale = 1, target = 1, seen = false;
    const tick = () => {
      const dx = x - bx, dy = y - by;
      bx += dx * 0.2; by += dy * 0.2;
      scale += (target - scale) * 0.18;
      const v = Math.min(Math.hypot(dx, dy) / 160, 0.45), a = Math.atan2(dy, dx);
      const still = target > 2 ? 0 : v;
      if (dot.current) dot.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${target > 2 ? 0 : 1})`;
      if (body.current) body.current.style.transform = `translate(${bx}px,${by}px) translate(-50%,-50%) rotate(${a}rad) scale(${scale * (1 + still)},${scale * (1 - still)}) rotate(${-a}rad)`;
      id = Math.abs(dx) + Math.abs(dy) + Math.abs(target - scale) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!id) id = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; bx = x; by = y; root.classList.add("has-cursor"); }
      const el = (e.target as Element | null)?.closest?.("[data-cursor],a,button,label,input,textarea,[role=slider]");
      const l = el?.getAttribute("data-cursor") ?? "";
      setLabel(l);
      if (l) setText(l);
      target = l ? 3 : el ? (el.matches("input,textarea") ? 0 : 1.7) : 1;
      wake();
    };
    const out = () => { x = y = bx = by = -200; setLabel(""); target = 1; wake(); };
    addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", out);
    return () => { cancelAnimationFrame(id); removeEventListener("pointermove", move); root.removeEventListener("pointerleave", out); root.classList.remove("has-cursor"); };
  }, [on]);

  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90]">
      <div ref={body} className="absolute left-0 top-0 grid size-9 place-items-center rounded-full border shadow-[0_0_0_1px_rgb(8_9_13/.28)] transition-[background-color,border-color] duration-300" style={{ transform: "translate(-200px,-200px)", background: label ? "var(--color-paper)" : "transparent", borderColor: label ? "transparent" : "rgb(245 245 247 / .5)" }}>
        <span className="w-9 text-center text-void transition-opacity duration-200" style={{ opacity: label ? 1 : 0, fontSize: 5, lineHeight: 1.1, fontWeight: 700, fontStretch: "105%" }}>{text}</span>
      </div>
      <div ref={dot} className="absolute left-0 top-0 size-1.5 rounded-full bg-paper shadow-[0_0_0_1px_rgb(8_9_13/.55)]" style={{ transform: "translate(-200px,-200px)" }} />
    </div>
  );
}
