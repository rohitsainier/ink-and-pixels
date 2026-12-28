"use client";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useRef, useState } from "react";
import { Words } from "@/components/motion/Reveal";
import { TLink } from "@/components/motion/Transition";
import { Shelf } from "@/components/sections/Shelf";
import { HoverVideo } from "@/components/visuals/HoverVideo";
import { apps, films, filters, type Film, type Filter } from "@/content/projects";
import { site } from "@/content/site";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** How far each film hangs from the top, in rem, and how fast it drifts past its neighbours. */
const drops = [0, 8, 3, 11], drift = [-26, 30, -14, 44];

export function Work() {
  const [on, setOn] = useState<Filter | "All">("All");
  const root = useRef<HTMLElement>(null);
  const pick = <T extends { filters: Filter[] }>(list: T[]) => (on === "All" ? list : list.filter((p) => p.filters.includes(on)));
  const reels = pick(films), tools = pick(apps);

  useGSAP(() => {
    gsap.matchMedia().add(`${MOTION_OK} and (min-width: 768px)`, () => {
      gsap.utils.toArray<HTMLElement>(".wk-pan").forEach((el, i) => gsap.fromTo(el, { y: -drift[i % 4] }, { y: drift[i % 4], ease: "none", scrollTrigger: { trigger: ".wk-hang", start: "top bottom", end: "bottom top", scrub: true } }));
    });
    ScrollTrigger.refresh();
  }, { scope: root, dependencies: [on], revertOnUpdate: true });

  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="relative bg-pit py-24 md:py-36">
      <div className="wrap">
        <Words id="work-title" text={"From the impossible\nto the interactive."} className="t-display" />
        <LayoutGroup>
          <div className="no-bar -mx-5 mt-10 flex gap-1 overflow-x-auto px-5 md:mx-0 md:mt-14 md:flex-wrap md:px-0" role="group" aria-label="Filter work">
            {(["All", ...filters] as const).map((c) => (
              <button key={c} type="button" aria-pressed={on === c} onClick={() => setOn(c)} className="relative shrink-0 rounded-full px-5 py-2.5 font-medium text-paper/70 transition-colors hover:text-paper aria-pressed:text-void">
                {on === c && <motion.span layoutId="wk-pill" className="absolute inset-0 rounded-full bg-paper" transition={{ type: "spring", stiffness: 260, damping: 28 }} />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <p className="sr-only" role="status">{reels.length} films and {tools.length} apps shown</p>
      </div>

      {reels.length > 0 && (
        <>
          <div className="wk-hang no-bar mx-auto mt-10 flex max-w-[112rem] snap-x snap-mandatory items-start gap-4 overflow-x-auto scroll-px-[clamp(1.25rem,3.6vw,4rem)] px-[clamp(1.25rem,3.6vw,4rem)] pb-2 md:mt-16 md:grid md:snap-none md:grid-cols-4 md:gap-5 md:overflow-visible md:pb-24">
            <AnimatePresence mode="popLayout">{reels.map((p, i) => <Reel key={p.slug} p={p} index={i} pair={reels.length === 2} />)}</AnimatePresence>
          </div>
          <p className="wrap mt-8 md:mt-4"><a href={site.instagram} target="_blank" rel="noreferrer" className="t-lead"><span className="link">More films on Instagram</span></a></p>
        </>
      )}

      {tools.length > 0 && <Shelf key={on} apps={tools} first={reels.length === 0} />}
    </section>
  );
}

function Reel({ p, index, pair }: { p: Film; index: number; pair: boolean }) {
  const [hot, setHot] = useState(false);
  return (
    <motion.article layout="position" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.22 } }} viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ type: "spring", stiffness: 90, damping: 20, delay: index * 0.07 }} className={`wk w-[76vw] max-w-[22rem] shrink-0 snap-start md:mt-[var(--m)] md:w-auto md:max-w-none ${pair && index === 0 ? "md:col-start-2" : ""}`} style={{ "--m": `${drops[index % 4]}rem` } as never}>
      <TLink href={`/work/${p.slug}`} data-cursor="Watch film" className="wk-pan group block rounded-3xl" onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}>
        <div className="relative aspect-[9/16] overflow-hidden rounded-3xl" style={{ background: p.tint }}>
          <HoverVideo still={`/media/work/${p.slug}.jpg`} clip={`/media/work/${p.slug}-loop.mp4`} alt={p.alt} hot={hot} sizes="(min-width: 768px) 25vw, 76vw" className="transition-transform duration-[1200ms] ease-liquid group-hover:scale-[1.03]" />
        </div>
        <h3 className="mt-5 text-[clamp(1.35rem,1.75vw,2rem)] font-semibold leading-[1.05] tracking-[-0.03em] [font-stretch:114%]">{p.title}</h3>
        <p className="mt-2 max-w-[32ch] text-paper/75">{p.line}</p>
      </TLink>
    </motion.article>
  );
}
