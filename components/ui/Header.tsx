"use client";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";
import { TLink } from "@/components/motion/Transition";
import { Mark } from "./Mark";

/** Section nearest the middle of the screen. */
function useActive(path: string) {
  const [id, set] = useState("");
  useEffect(() => {
    if (path !== "/") return;
    const els = nav.map((n) => document.getElementById(n.id)).filter((e) => e !== null);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) set(e.target.id); else set((c) => (c === e.target.id ? "" : c));
    }), { rootMargin: "-48% 0px -48% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  if (path.startsWith("/work")) return "work";
  if (path.startsWith("/services")) return "services";
  return path === "/" ? id : "";
}

export function Header() {
  const path = usePathname(), active = useActive(path);
  const [open, setOpen] = useState(false), [hidden, setHidden] = useState(false), [top, setTop] = useState(true);
  const toggle = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      setTop(y < 40);
      if (Math.abs(y - last) > 8) { setHidden(y > last && y > 300); last = y; }
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const links = () => [toggle.current!, ...panel.current!.querySelectorAll<HTMLElement>("a")];
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
      if (e.key === "Tab") {
        const l = links(), i = l.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
      }
    };
    const wide = matchMedia("(min-width: 768px)"), shut = () => { if (wide.matches) setOpen(false); };
    addEventListener("keydown", key); wide.addEventListener("change", shut);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); wide.removeEventListener("change", shut); };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-liquid focus-within:translate-y-0" style={{ transform: hidden && !open ? "translateY(-110%)" : undefined }}>
        <div className="wrap pt-3 md:pt-4">
          <div className={`flex h-14 items-center justify-between rounded-full pl-4 pr-1.5 transition-[background,box-shadow,padding] duration-500 ${open ? "glass" : top ? "bar-top md:pl-0 md:pr-0" : "bar glass"}`}>
            <TLink href="/" className="flex items-center gap-2.5 rounded-full py-2 pr-3 text-lg font-semibold tracking-tight [font-stretch:122%]" aria-label={`${site.name}, home`}>
              <Mark className="size-6" />{site.name}
            </TLink>
            <nav aria-label="Main" className="hidden items-center md:flex">
              {nav.map((n) => {
                const on = active === n.id;
                const cta = n.id === "contact";
                return (
                  <TLink key={n.id} href={n.id === "home" ? "/" : `/#${n.id}`} aria-current={on ? "true" : undefined}
                    className={cta ? "btn btn-main ml-3 !min-h-11 !px-5 text-[0.95rem]" : `relative px-4 py-3 text-[0.95rem] font-medium transition-colors ${on ? "text-paper" : "text-paper/70 hover:text-paper"}`}>
                    {n.label}
                    {on && !cta && <motion.span layoutId="nav-drop" className="absolute bottom-1 left-1/2 -ml-[3px] block size-1.5 rounded-full bg-magenta" transition={{ type: "spring", stiffness: 260, damping: 24 }} />}
                  </TLink>
                );
              })}
            </nav>
            <button ref={toggle} type="button" className="relative size-11 rounded-full bg-paper text-void md:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
              {[0, 1].map((i) => <span key={i} className="absolute left-3 right-3 top-1/2 h-0.5 bg-current transition-transform duration-500 ease-liquid" style={{ transform: open ? `rotate(${i ? -45 : 45}deg)` : `translateY(${i ? 4 : -4}px)` }} />)}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div id="menu" ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-40 flex flex-col justify-end bg-violet px-5 pb-10 pt-24 md:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 3rem) 2.6rem)" }} animate={{ clipPath: "circle(150% at calc(100% - 3rem) 2.6rem)" }} exit={{ clipPath: "circle(0% at calc(100% - 3rem) 2.6rem)" }} transition={{ duration: 0.7, ease: [0.6, 0, 0.1, 1] }}>
            <nav aria-label="Mobile">
              {nav.map((n, i) => (
                <motion.div key={n.id} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.18 + i * 0.06, type: "spring", stiffness: 140, damping: 18 }}>
                  <TLink href={n.id === "home" ? "/" : `/#${n.id}`} onClick={() => { document.body.style.overflow = ""; setOpen(false); }} aria-current={active === n.id ? "true" : undefined} className="block py-1.5 text-[13vw] font-semibold leading-none tracking-[-0.04em] [font-stretch:125%] aria-[current]:text-magenta">{n.label}</TLink>
                </motion.div>
              ))}
            </nav>
            <a href={`mailto:${site.email}`} className="mt-10 self-start text-lg"><span className="link">{site.email}</span></a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
