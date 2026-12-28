"use client";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Rise, Words } from "@/components/motion/Reveal";
import { TLink } from "@/components/motion/Transition";
import { ServiceVisual } from "@/components/visuals";
import { serviceGround } from "@/components/visuals/ground";
import { services } from "@/content/services";
import { useFinePointer, useInView, useReducedMotion } from "@/lib/hooks";

const covers = { film: "city", "ai-content": "nocturne", software: "field", automation: "switch" } as const;

/** Four rooms, one lit. Hover, tap or tab to move the light. */
export function Services() {
  const [open, setOpen] = useState(0);
  const box = useRef<HTMLDivElement>(null), wait = useRef(0);
  const near = useInView(box), fine = useFinePointer(), calm = useReducedMotion();
  const cols = services.map((_, i) => (i === open ? "minmax(0,5.2fr)" : "minmax(0,1fr)")).join(" ");

  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-void py-24 md:py-36">
      <div className="wrap">
        <div className="grid items-end gap-6 md:grid-cols-12">
          <Words id="services-title" text={"Human creativity.\nMachine intelligence."} className="t-display md:col-span-9" />
          <Rise delay={250} className="md:col-span-3"><p className="text-ash">Four disciplines under one roof. Most projects end up using more than one.</p></Rise>
        </div>
        <div ref={box} className="mt-12 grid gap-2.5 transition-[grid-template-columns] duration-[900ms] ease-liquid [container-type:inline-size] md:mt-16 lg:h-[clamp(39rem,86svh,46rem)]">
          <div className="contents lg:grid lg:h-full lg:gap-2.5 lg:transition-[grid-template-columns] lg:duration-[900ms] lg:ease-liquid" style={{ gridTemplateColumns: cols }}>
            {services.map((s, i) => {
              const on = i === open;
              return (
                <article key={s.slug} className="group relative overflow-hidden rounded-3xl lg:h-full" style={{ background: serviceGround[s.slug] }}
                  onPointerEnter={() => { if (fine) wait.current = window.setTimeout(() => setOpen(i), 140); }} onPointerLeave={() => clearTimeout(wait.current)}>
                  <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: on ? 0 : 1 }}>
                    <Image src={`/media/${covers[s.slug]}.jpg`} alt="" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover transition-transform duration-1000 ease-liquid group-hover:scale-105" />
                    <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgb(8 9 13 / .92), rgb(8 9 13 / .25))" }} />
                  </div>
                  <h3 className="absolute inset-0 z-10" style={{ visibility: on ? "hidden" : "visible" }}>
                    <button type="button" aria-expanded={on} aria-controls={`svc-${s.slug}`} onClick={() => setOpen(i)} onFocus={(e) => { if (fine && e.currentTarget.matches(":focus-visible")) setOpen(i); }}
                      className="flex size-full flex-row-reverse items-center justify-between p-6 text-left lg:flex-col lg:items-start lg:justify-end lg:gap-3 lg:p-4 xl:p-5">
                      <i className="size-3 shrink-0 rounded-full" style={{ background: s.hue }} />
                      <span className="text-[1.6rem] font-semibold leading-[1.02] tracking-tight [font-stretch:112%] lg:text-[clamp(.9rem,1.42vw,1.6rem)]">{s.short}</span>
                    </button>
                  </h3>
                  <div id={`svc-${s.slug}`} inert={!on} className="grid transition-[grid-template-rows,opacity] duration-700 ease-liquid lg:absolute lg:inset-y-0 lg:left-0 lg:block lg:w-[calc(63.4cqw-0.3rem)]"
                    style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0, minHeight: "5.5rem" }}>
                    <div className="flex min-h-0 flex-col overflow-hidden lg:h-full">
                      <div className="relative aspect-[5/4] w-full md:aspect-[16/10] shrink-0 lg:aspect-auto lg:h-[57%]"><ServiceVisual slug={s.slug} active={on && near && !calm} /></div>
                      <div className="grid flex-1 gap-5 p-6 md:grid-cols-[1.15fr_1fr] lg:gap-8 lg:px-9 lg:pb-8 lg:pt-4">
                        <div className="flex flex-col">
                          <p className="t-title">{s.name}</p>
                          <p className="mt-3 max-w-[42ch] text-paper/75">{s.body}</p>
                          <TLink href={`/services/${s.slug}`} className="mt-auto inline-flex items-center gap-2 self-start pt-5 font-semibold">
                            <span className="link">Explore {s.short === "AI content" ? s.short : s.short.toLowerCase()}</span><ArrowUpRight className="size-5" style={{ color: s.hue }} />
                          </TLink>
                        </div>
                        <ul className="self-end text-[0.98rem]">{s.items.map((t) => <li key={t} className="border-t border-paper/15 py-[0.42rem]">{t}</li>)}</ul>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
