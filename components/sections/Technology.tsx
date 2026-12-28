"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Words } from "@/components/motion/Reveal";
import { toolGroups } from "@/content/studio";
import { toolIcons } from "@/content/tool-icons";
import { useFrameLoop, useInView, useReducedMotion } from "@/lib/hooks";

interface Body { g: number; name: string; icon?: string; a: number; rx: number; s: number; o: number; mx: number; my: number }

/** Tools orbit the drop. Choosing a discipline pulls its tools to the inner orbit. */
export function Technology() {
  const [sel, setSel] = useState(0);
  const field = useRef<HTMLDivElement>(null), els = useRef<(HTMLDivElement | null)[]>([]), tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const mouse = useRef({ x: -1e4, y: -1e4 }), tilt = useRef(0.42);
  const near = useInView(field, { margin: "10% 0px" }), calm = useReducedMotion();
  const bodies = useMemo<Body[]>(() => {
    let n = 0; const total = toolGroups.reduce((s, g) => s + g.tools.length, 0);
    return toolGroups.flatMap((g, gi) => g.tools.map((t) => ({ g: gi, ...t, a: (n++ / total) * Math.PI * 2 * 5.03, rx: 1, s: 0.6, o: 0, mx: 0, my: 0 })));
  }, []);

  const place = (dt: number, snap = false) => {
    const f = field.current;
    if (!f) return;
    const W = f.clientWidth, H = f.clientHeight, R = Math.min(W * 0.45, H * 0.86), k = snap ? 1 : 1 - Math.exp(-dt * 3.2);
    const small = W < 560 ? 0.78 : 1, my = mouse.current.y > -1e3 ? (mouse.current.y / H - 0.5) * 0.16 : 0;
    tilt.current += ((W < 560 ? 0.86 : 0.42) + my - tilt.current) * k;
    const mates = bodies.filter((b) => b.g === sel).length;
    let j = 0;
    const lead = bodies.find((b) => b.g === sel)!.a;
    bodies.forEach((b, i) => {
      const on = b.g === sel, ring = i % 2;
      b.a += dt * (on ? 0.16 : ring ? 0.05 : -0.04);
      if (on) { const want = lead + (j++ / mates) * Math.PI * 2; b.a += Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a)) * k; }
      b.rx += ((on ? 0.62 : ring ? 1 : 0.88) - b.rx) * k; b.s += ((on ? 1.08 : 0.72) - b.s) * k; b.o += ((on ? 1 : 0.72) - b.o) * k;
      const z = Math.sin(b.a), x = Math.cos(b.a) * R * b.rx, y = z * R * b.rx * tilt.current * (on ? 1.15 : 1);
      const dx = mouse.current.x - W / 2 - x, dy = mouse.current.y - H / 2 - y, d = Math.hypot(dx, dy), pull = on && d < 130 ? (1 - d / 130) * 0.42 : 0;
      b.mx += (dx * pull - b.mx) * Math.min(1, k * 3); b.my += (dy * pull - b.my) * Math.min(1, k * 3);
      const el = els.current[i];
      if (!el) return;
      const depth = 0.78 + 0.22 * (z + 1) / 1;
      el.style.transform = `translate(-50%,-50%) translate(${(x + b.mx).toFixed(1)}px,${(y + b.my).toFixed(1)}px) scale(${(b.s * depth * small).toFixed(3)})`;
      el.style.opacity = (b.o * (0.55 + 0.45 * (z + 1) / 2)).toFixed(2);
      el.style.zIndex = z > 0 ? "30" : "5";
    });
  };
  useFrameLoop((_, dt) => place(dt), near && !calm);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (calm) place(0, true); }, [calm, sel]);

  const keys = (e: KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (sel + d + toolGroups.length) % toolGroups.length;
    setSel(n); tabs.current[n]?.focus();
  };
  const group = toolGroups[sel];

  return (
    <section id="technology" aria-labelledby="tech-title" className="relative overflow-clip bg-void py-24 md:py-36">
      <div className="wrap grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-12">
        <Words id="tech-title" text={"Creativity\nmeets intelligence."} className="t-display md:col-span-12" />
        <div className="md:col-span-4 md:pt-8 lg:col-span-3">
          <div role="tablist" aria-label="Tool categories" aria-orientation="vertical" onKeyDown={keys} className="no-bar -mx-5 flex gap-1 overflow-x-auto px-5 md:mx-0 md:flex-col md:items-start md:gap-0 md:px-0">
            {toolGroups.map((g, i) => (
              <button key={g.key} ref={(e) => { tabs.current[i] = e; }} role="tab" id={`tab-${g.key}`} aria-controls="tech-panel" aria-selected={sel === i} tabIndex={sel === i ? 0 : -1} type="button" onClick={() => setSel(i)}
                className="shrink-0 rounded-full px-4 py-2.5 text-left font-medium text-paper/60 transition-[color,font-stretch,background] duration-500 hover:text-paper aria-selected:bg-paper aria-selected:text-void md:px-0 md:py-1.5 md:text-xl md:aria-selected:bg-transparent md:aria-selected:text-paper md:aria-selected:[font-stretch:122%]">{g.name}</button>
            ))}
          </div>
          <div id="tech-panel" role="tabpanel" aria-labelledby={`tab-${group.key}`} className="mt-6 min-h-[6rem] md:mt-9">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={group.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <p className="max-w-[32ch] text-paper/85">{group.use}</p>
                <p className="sr-only">{group.tools.map((t) => t.name).join(", ")}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div ref={field} aria-hidden className="relative h-[92vw] max-h-[44rem] md:col-span-8 md:-mt-10 md:h-[min(44rem,58vw)] lg:col-span-9"
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top }; }} onPointerLeave={() => { mouse.current = { x: -1e4, y: -1e4 }; }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(closest-side, rgb(139 92 255 / .26), transparent)" }} />
          <Image src="/media/drop.png" alt="" width={560} height={720} sizes="220px" className="absolute left-1/2 top-1/2 z-20 h-[38%] w-auto -translate-x-1/2 -translate-y-1/2" />
          {bodies.map((b, i) => (
            <div key={b.name} ref={(e) => { els.current[i] = e; }} className="absolute left-1/2 top-1/2 flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2.5 text-[clamp(.9rem,1.15vw,1.15rem)] font-semibold opacity-0 transition-colors duration-500 will-change-transform" style={{ background: b.g === sel ? "#f5f5f7" : "#221c3d", color: b.g === sel ? "#08090d" : "#cfc8e6" }}>
              {b.icon && <svg viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d={toolIcons[b.icon]} /></svg>}<span className={b.icon && b.g !== sel ? "max-md:hidden" : ""}>{b.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
