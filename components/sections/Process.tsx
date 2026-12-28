"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Words } from "@/components/motion/Reveal";
import { DropStage } from "@/components/visuals/DropStage";
import { DROP } from "@/components/ui/Mark";
import { process } from "@/content/studio";
import { useInView, useReducedMotion } from "@/lib/hooks";

/** A drop runs down one continuous line, from a cloud of dots to a finished object. */
export function Process() {
  const box = useRef<HTMLDivElement>(null), line = useRef<SVGPathElement>(null), lit = useRef<SVGPathElement>(null), bead = useRef<SVGGElement>(null);
  const [path, setPath] = useState({ d: "", w: 1, h: 1 });
  const near = useInView(box, { margin: "20% 0px" }), calm = useReducedMotion();

  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const pts = [...el.querySelectorAll(".pr-art")].map((a) => { const r = a.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top, r.bottom - b.top] as const; });
    if (!pts.length) return;
    let d = `M${pts[0][0]} ${Math.max(0, pts[0][1] - 40)}`;
    pts.forEach(([x, , bottom], i) => {
      d += `L${x} ${bottom + 12}`;
      const n = pts[i + 1];
      if (n) { const y1 = bottom + 12, y2 = n[1] - 12, m = (y1 + y2) / 2; d += `C${x} ${m} ${n[0]} ${m} ${n[0]} ${y2}`; }
    });
    setPath({ d, w: b.width, h: b.height });
  }, []);
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const l = line.current, g = lit.current;
    if (!l || !g || !path.d) return;
    const len = l.getTotalLength();
    g.style.strokeDasharray = `${len}`;
    if (calm) { g.style.strokeDashoffset = "0"; return; }
    if (!near) return;
    let id = 0, cur = -1;
    const tick = () => {
      const r = box.current!.getBoundingClientRect(), y = innerHeight * 0.6 - r.top;
      // find the length whose point sits at the reading line
      let lo = 0, hi = len;
      for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (l.getPointAtLength(m).y < y) lo = m; else hi = m; }
      cur = cur < 0 ? lo : cur + (lo - cur) * 0.12;
      g.style.strokeDashoffset = String(len - cur);
      const p = l.getPointAtLength(cur), q = l.getPointAtLength(Math.min(len, cur + 2)), v = Math.min(0.5, Math.abs(lo - cur) / 260);
      bead.current?.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI - 90}) scale(${1.25 - v * 0.6} ${1.25 + v})`);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [path, near, calm]);

  return (
    <section id="process" aria-labelledby="process-title" className="relative overflow-clip bg-violet py-24 md:py-40">
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #08090d, transparent 22rem), radial-gradient(50rem 40rem at 85% 30%, rgb(139 92 255 / .22), transparent), radial-gradient(50rem 40rem at 5% 80%, rgb(255 61 154 / .13), transparent)" }} />
      <div className="wrap relative">
        <Words id="process-title" text={"The future isn't built.\nIt's imagined, designed\nand engineered."} className="t-display" />
        <div ref={box} className="relative mt-16 md:mt-28">
          <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={path.w} height={path.h}>
            <path ref={line} d={path.d} fill="none" stroke="#f5f5f7" strokeOpacity=".16" strokeWidth="2" />
            <path ref={lit} d={path.d} fill="none" stroke="#ff3d9a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <ol className="relative grid gap-24 md:gap-32">
            {process.map((s, i) => <Station key={s.key} s={s} i={i} />)}
          </ol>
          <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible motion-reduce:hidden" width={path.w} height={path.h}>
            <g ref={bead}><path d={DROP} transform="translate(-12 -14)" fill="#f5f5f7" /></g>
          </svg>
        </div>
      </div>
    </section>
  );
}

function Station({ s, i }: { s: (typeof process)[number]; i: number }) {
  const ref = useRef<HTMLLIElement>(null), on = useInView(ref, { once: true, margin: "0px 0px -36% 0px" });
  const flip = i % 2 === 1, shift = ["md:col-start-1", "md:col-start-8", "md:col-start-2", "md:col-start-7", "md:col-start-3"][i];
  return (
    <li ref={ref} className="grid items-center gap-x-10 gap-y-8 max-md:grid-cols-[34%_1fr] md:grid-cols-12">
      <div className={`pr-art relative aspect-[5/6] max-md:order-1 md:row-start-1 md:col-span-4 ${shift}`} aria-hidden><DropStage kind={s.key} on={on} /></div>
      <div className={`max-md:order-2 md:row-start-1 md:col-span-5 ${flip ? ["", "md:col-start-3", "", "md:col-start-2"][i] + " md:text-right" : ["md:col-start-6", "", "md:col-start-7", "", "md:col-start-8"][i]}`}>
        <h3 className="t-title md:text-[clamp(2rem,3.9vw,4.4rem)]">{s.title}</h3>
        <p className={`t-lead mt-3 max-w-[30ch] text-balance ${flip ? "md:ml-auto" : ""}`}>{s.text}</p>
        <p className={`mt-2 max-w-[38ch] text-balance text-paper/70 ${flip ? "md:ml-auto" : ""}`}>{s.detail}</p>
      </div>
    </li>
  );
}
