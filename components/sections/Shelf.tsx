"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Words } from "@/components/motion/Reveal";
import { TLink } from "@/components/motion/Transition";
import type { App } from "@/content/projects";
import { useInView, useMedia } from "@/lib/hooks";

/**
 * A list of names and one lit stage. With a mouse, point at a name to put it on stage.
 * On touch, the stage stays put and the names scroll under it.
 */
export function Shelf({ apps, first }: { apps: App[]; first: boolean }) {
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null);
  const near = useInView(root, { margin: "60% 0px", once: true });
  const point = useMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
  const app = apps[at];

  useEffect(() => {
    if (point || !list.current) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(+(e.target as HTMLElement).dataset.i!); }), { rootMargin: "-66% 0px -33% 0px" });
    [...list.current.children].forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [point, apps]);

  return (
    <div ref={root} className={`wrap ${first ? "mt-14 md:mt-20" : "mt-24 md:mt-36"}`}>
      <Words as={first ? "p" : "h3"} text={"Software you can\ninstall today."} className="t-display" />
      <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-12">
        <div className="sticky top-0 z-10 -mx-1 bg-pit px-1 pb-3 pt-[4.75rem] lg:order-2 lg:col-span-6 lg:col-start-7 lg:self-start lg:pb-0 lg:pt-24">
          <TLink href={`/work/${app.slug}`} tabIndex={-1} aria-hidden data-cursor="View project" className="shelf-stage relative block h-[44svh] overflow-hidden rounded-3xl transition-colors duration-700 lg:h-[calc(100svh-8.5rem)] lg:max-h-[52rem]" style={{ background: app.ground, color: app.dark ? "#08090d" : "#f5f5f7" }}>
            {near && apps.map((a, i) => <Cut key={a.slug} app={a} on={i === at} past={i < at} />)}
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 md:p-7">
              <span className="max-w-[22ch] text-[clamp(1.05rem,1.55vw,1.65rem)] font-semibold leading-[1.12] tracking-[-0.02em] [font-stretch:110%]">{app.line}</span>
              <span className="shrink-0 text-right font-medium leading-snug">{app.price.split(", ").map((t) => <span key={t} className="block">{t}</span>)}</span>
            </span>
          </TLink>
        </div>
        <ul ref={list} className="lg:order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:pt-20">
          {apps.map((a, i) => (
            <li key={a.slug} data-i={i} className="app-row border-b border-paper/12">
              <TLink href={`/work/${a.slug}`} onPointerEnter={() => point && setAt(i)} onFocus={() => setAt(i)} className="group flex items-baseline justify-between gap-5 py-[clamp(.9rem,1.35vw,1.5rem)]">
                <span className={`whitespace-nowrap text-[clamp(1.75rem,3.7vw,4.3rem)] font-semibold leading-[1.02] tracking-[-0.04em] transition-[font-stretch,color] duration-700 ease-liquid ${i === at ? "text-paper [font-stretch:120%]" : "text-paper/60 [font-stretch:78%]"}`}>{a.title}</span>
                <span className="shrink-0 text-right text-paper/70 max-sm:text-[0.95rem]">{a.platforms}</span>
              </TLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One cut-out on the stage. Scaled by area, so tall phones and wide windows carry the same weight. */
function Cut({ app, on, past }: { app: App; on: boolean; past: boolean }) {
  const [w, h] = app.size, r = w / h;
  return (
    <span className="absolute inset-x-[7%] bottom-[24%] top-[7%] grid place-items-center transition-[transform,opacity] duration-700 ease-liquid lg:bottom-[19%] lg:top-[8%]" style={{ opacity: on ? 1 : 0, transform: on ? "none" : `translateY(${past ? "-14%" : "14%"}) scale(.94)` }}>
      <span className="absolute inset-0 m-auto drop-shadow-[0_30px_40px_rgb(8_9_13/.38)]" style={{ width: r > 1.7 ? "100%" : r > 1.1 ? "86%" : undefined, maxHeight: "100%", aspectRatio: r <= 1.1 ? undefined : r, height: r <= 1.1 ? "100%" : undefined }}>
        <Image src={`/media/work/apps/${app.slug}.png`} alt="" fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-contain" />
      </span>
    </span>
  );
}
