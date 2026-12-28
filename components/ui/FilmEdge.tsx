"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Scroll position as a playhead with running timecode, shown only while the page is moving. One screen of scroll is two seconds of film. */
export function FilmEdge() {
  const path = usePathname();
  const head = useRef<HTMLDivElement>(null), time = useRef<HTMLSpanElement>(null);
  const [moved, setMoved] = useState(false), [rolling, setRolling] = useState(false);
  useEffect(() => {
    let id = 0, idle = 0;
    const draw = () => {
      id = 0;
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const f = Math.round((scrollY / innerHeight) * 48), z = (n: number) => String(n).padStart(2, "0");
      if (head.current) head.current.style.transform = `scaleX(${p})`;
      if (time.current) time.current.textContent = `${z(Math.floor(f / 1440))}:${z(Math.floor(f / 24) % 60)}:${z(f % 24)}`;
      setMoved(scrollY > 60);
    };
    const on = () => { setRolling(true); clearTimeout(idle); idle = window.setTimeout(() => setRolling(false), 900); if (!id) id = requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(id); clearTimeout(idle); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, [path]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-40 hidden md:block">
      {path === "/" && <div className="wrap flex items-end gap-4 pb-4 transition-opacity duration-500" style={{ opacity: rolling || !moved ? 1 : 0 }}>
        <span ref={time} className="t-data w-16 text-paper/70 mix-blend-difference">00:00:00</span>
        <span className="t-data text-paper/70 transition-opacity duration-500" style={{ opacity: moved ? 0 : 1 }}>Scroll to play</span>
      </div>}
      <div className="h-0.5 bg-paper/10"><div ref={head} className="h-full origin-left bg-paper" style={{ transform: "scaleX(0)" }} /></div>
    </div>
  );
}
