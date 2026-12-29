"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { scrollToId } from "@/lib/scroll";

/** "/work/vista/?a#b" and "/work/vista" are the same page. */
const clean = (href: string) => href.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";

type Go = (href: string, x: number, y: number) => void;
const Ctx = createContext<Go>(() => {});

/** Page change: a drop spreads from where you clicked, then drains away to show the new page. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter(), path = usePathname();
  const veil = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const from = useRef(path);
  const point = useRef("50% 50%");
  const here = useRef(path);
  useEffect(() => { here.current = path; }, [path]);

  const go = useCallback<Go>((href, x, y) => {
    const el = veil.current;
    const same = clean(href) === clean(here.current);
    if (!el || same || matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(href); return; }
    point.current = `${x}px ${y}px`;
    from.current = here.current;
    setBusy(true);
    const a = el.animate([{ clipPath: `circle(0% at ${point.current})` }, { clipPath: `circle(150% at ${point.current})` }], { duration: 620, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
    let pushed = false;
    const push = () => { if (!pushed) { pushed = true; router.push(href); } };
    a.finished.then(push, push);
    setTimeout(push, 800);
  }, [router]);

  useEffect(() => {
    const el = veil.current;
    if (!el || !busy) return;
    const drain = () => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ clipPath: "circle(150% at 50% 0%)" }, { clipPath: "circle(0% at 50% 0%)" }], { duration: 760, easing: "cubic-bezier(.6,0,.1,1)", fill: "forwards" });
      setBusy(false);
    };
    // Arrived, or the route failed to change: never leave the veil up.
    const id = setTimeout(drain, path !== from.current ? 60 : 4000);
    return () => clearTimeout(id);
  }, [path, busy]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <div ref={veil} aria-hidden className="fixed inset-0 z-[80] bg-violet" style={{ clipPath: "circle(0% at 50% 50%)", pointerEvents: busy ? "auto" : "none" }}>
        <div className="absolute inset-0" style={{ background: "radial-gradient(60% 60% at 30% 20%, rgb(139 92 255 / .55), transparent), radial-gradient(50% 50% at 80% 90%, rgb(255 61 154 / .4), transparent)" }} />
      </div>
    </Ctx.Provider>
  );
}

/** next/link with the drop transition. "/#id" links glide when already on the home page. */
export function TLink({ href, onClick, ...p }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const go = useContext(Ctx), path = usePathname();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const hash = href.split("#")[1];
    if (clean(href) === clean(path) && path === "/") { if (scrollToId(hash || "home")) e.preventDefault(); return; }
    if (clean(href) === clean(path)) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    go(href, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  };
  return <Link href={href} onClick={click} {...p} />;
}
