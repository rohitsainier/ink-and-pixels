"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Words } from "@/components/motion/Reveal";
import { IDEA, outputs } from "@/components/visuals/outputs";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { asset } from "@/lib/asset";

const stops = ["Idea", ...outputs.map((o) => o.label), "All of it"];
const LAST = stops.length - 1;
/** Contact sheet: x, y, width as fractions of the stage. Each piece keeps its own ratio. */
const sheet = (w: number, h: number) => {
  const g = Math.min(w, h) * 0.025, wide = w / h > 1.05;
  // rows of [index into outputs]
  const rows = wide ? [[0, 1, 2], [4, 3, 5]] : [[0], [1, 2, 4], [3], [5]];
  const natural = rows.map((r) => (w - g * (r.length - 1)) / r.reduce((s, i) => s + outputs[i].ratio, 0));
  const k = Math.min(1, (h - g * (rows.length - 1)) / natural.reduce((a, b) => a + b, 0));
  const out: { x: number; y: number; w: number; h: number }[] = [];
  let y = -(natural.reduce((a, b) => a + b * k, 0) + g * (rows.length - 1)) / 2;
  rows.forEach((r, ri) => {
    const rh = natural[ri] * k, rw = r.reduce((s, i) => s + outputs[i].ratio * rh, 0) + g * (r.length - 1);
    let x = -rw / 2;
    r.forEach((i) => { const pw = outputs[i].ratio * rh; out[i] = { x: x + pw / 2, y: y + rh / 2, w: pw, h: rh }; x += pw + g; });
    y += rh + g;
  });
  return out;
};
const fit = (w: number, h: number, r: number) => (w / h > r ? { w: h * r, h } : { w, h: w / r });

export function OneIdea() {
  const calm = useReducedMotion();
  return calm ? <Still /> : <Scroll />;
}

function Scroll() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), trig = useRef<ScrollTrigger | null>(null);
  const [stop, setStop] = useState(0);
  const seen = useInView(root);

  useGSAP(() => {
    const q = gsap.utils.selector(root), frame = q(".oi-frame")[0], layers = q<HTMLElement>(".oi-layer"), minis = q<HTMLElement>(".oi-mini");
    const S = () => ({ w: stage.current!.clientWidth, h: stage.current!.clientHeight });
    const size = (i: number) => { const s = S(); return fit(s.w, s.h, outputs[i].ratio); };
    const dot = () => Math.min(S().w, S().h) * 0.56;
    let now = 0;
    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.55, invalidateOnRefresh: true,
        onUpdate: (s) => { const n = Math.min(LAST, Math.max(0, Math.round(s.progress * LAST))); if (n !== now) { now = n; setStop(n); } },
      },
    });
    trig.current = tl.scrollTrigger!;
    gsap.set([frame, ...layers, ...minis], { xPercent: -50, yPercent: -50 });
    tl.set({}, {}, LAST); // timeline length = number of steps
    tl.fromTo(frame, { width: dot, height: dot, borderRadius: () => dot() / 2, autoAlpha: 1, backgroundColor: "rgba(8,9,13,0)", boxShadow: "0 40px 120px -30px rgba(255,90,60,0)" }, { backgroundColor: "rgba(8,9,13,.5)", boxShadow: "0 40px 120px -30px rgba(255,90,60,.45)", width: () => size(0).w, height: () => size(0).h, borderRadius: 20, duration: 0.62 }, 0.24);
    tl.to(q(".oi-drop"), { scale: 2.4, autoAlpha: 0, duration: 0.34 }, 0.22).to(q(".oi-idea"), { autoAlpha: 0, y: 30, duration: 0.25 }, 0.16);
    layers.forEach((el, i) => {
      const at = i + (i ? 0.26 : 0.4), sized = () => size(i);
      tl.set(el, { width: () => sized().w, height: () => sized().h }, 0);
      tl.fromTo(el, { autoAlpha: 0, scale: 1.22, filter: "blur(14px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.46 }, at);
      if (i) tl.to(frame, { width: () => sized().w, height: () => sized().h, duration: 0.56 }, i + 0.22);
      if (i < layers.length - 1) tl.to(el, { autoAlpha: 0, scale: 0.94, duration: 0.3 }, i + 1.3);
    });
    const n = outputs.length;
    tl.fromTo(q(".oi-run"), { scaleX: 0 }, { scaleX: 1, duration: LAST, ease: "none" }, 0);
    tl.set(frame, { autoAlpha: 0 }, n + 0.24);
    minis.forEach((el, i) => {
      tl.set(el, { width: () => size(i).w, height: () => size(i).h}, 0);
      tl.set(el, { autoAlpha: 1 }, n + 0.24);
      tl.fromTo(el, { x: 0, y: 0, scale: () => (i === n - 1 ? 1 : 0.35) },
        { x: () => sheet(S().w, S().h)[i].x, y: () => sheet(S().w, S().h)[i].y, scale: () => sheet(S().w, S().h)[i].w / size(i).w, duration: 0.6, ease: "back.out(1.1)" }, n + 0.24);
    });
  }, { scope: root });

  // One film at a time, and only while it is on screen: two at once halves the frame rate.
  useEffect(() => {
    const all = root.current!.querySelectorAll<HTMLVideoElement>("video[data-film]");
    all.forEach((v) => {
      const on = seen && [...v.closest<HTMLElement>("[data-stop]")!.dataset.stop!.split(",")].map(Number).includes(stop);
      if (on) { if (!v.src) v.src = asset("/media/lamp.mp4"); v.play().catch(() => {}); } else v.pause();
    });
  }, [stop, seen]);

  const goTo = (i: number) => {
    const t = trig.current;
    if (t) scrollTo({ top: t.start + ((t.end - t.start) * i) / LAST + 2, behavior: "smooth" });
  };
  const o = stop > 0 && stop < LAST ? outputs[stop - 1] : null;

  return (
    <section ref={root} id="one-idea" aria-labelledby="oi-title" className={`relative bg-void ${seen && stop >= LAST - 1 ? "flow-live" : ""}`} style={{ height: `${LAST * 82 + 100}svh` }}>
      <div className="sticky top-0 flex h-svh flex-col overflow-clip">
        <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: stop > 0 && stop < LAST ? 1 : 0.35, background: "radial-gradient(60% 70% at 66% 50%, rgb(120 38 46 / .5), rgb(23 19 43 / .6) 55%, transparent)" }} />
        <div className="wrap relative grid min-h-0 flex-1 gap-x-10 pb-4 pt-20 max-md:grid-rows-[auto_1fr_auto] md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:pt-24">
          <div className="flex flex-col justify-between md:pb-8">
            <Words id="oi-title" text={"One idea.\nEndless possibilities."} className="t-title md:text-[clamp(2rem,3.5vw,4rem)]" />
            <div className="hidden min-h-[13rem] md:block"><Caption stop={stop} o={o} /></div>
          </div>
          <div ref={stage} className="relative my-4 min-h-0 md:my-2" aria-hidden>
            <div className="oi-frame absolute left-1/2 top-1/2 overflow-hidden" style={{ width: 200, height: 200, borderRadius: 100 }}>
              <div className="oi-drop absolute inset-0 grid place-items-center"><Image src="/media/drop.png" alt="" width={560} height={720} className="h-[86%] w-auto" /></div>
              {outputs.map((x, i) => <div key={x.key} data-stop={i + 1} className="oi-layer invisible absolute left-1/2 top-1/2 h-60 w-80"><x.C /></div>)}
            </div>
            <p className="oi-idea t-title absolute inset-x-0 bottom-0 text-center text-balance">{IDEA}</p>
            {outputs.map((x) => <div key={x.key} data-stop={x.key === "ad" ? LAST : -1} className="oi-mini invisible absolute left-1/2 top-1/2 h-60 w-80 overflow-hidden rounded-2xl" style={{ zIndex: x.key === "flow" ? 2 : 1 }}><x.C /></div>)}
          </div>
          <div className="min-h-[10.5rem] md:hidden"><Caption stop={stop} o={o} /></div>
        </div>
        <nav aria-label="Steps of the idea" className="wrap relative pb-6 md:pb-16">
          <div className="relative h-9">
            <span className="absolute inset-x-0 top-1/2 h-px bg-paper/25" />
            <span className="absolute inset-x-0 top-1/2 h-px oi-run origin-left bg-paper" style={{ transform: "scaleX(0)" }} />
            {stops.map((s, i) => (
              <button key={s} type="button" onClick={() => goTo(i)} aria-current={stop === i ? "step" : undefined} aria-label={s} className="absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${(i / LAST) * 100}%` }}>
                <i className="block rounded-full transition-all duration-500 ease-liquid" style={{ width: stop === i ? 14 : 7, height: stop === i ? 14 : 7, background: stop >= i ? "#ff8a5c" : "#8a8698" }} />
              </button>
            ))}
          </div>
          <div aria-hidden className="relative hidden h-5 lg:block">
            {stops.map((s, i) => <span key={s} className="t-data absolute whitespace-nowrap transition-colors duration-500" style={{ left: `${(i / LAST) * 100}%`, transform: `translateX(${i === 0 ? 0 : i === LAST ? -100 : -50}%)`, color: stop === i ? "#f5f5f7" : "#9995a6" }}>{s}</span>)}
          </div>
        </nav>
      </div>
    </section>
  );
}

function Caption({ stop, o }: { stop: number; o: (typeof outputs)[number] | null }) {
  const title = o ? o.title : stop === 0 ? "It starts with one sentence." : "Six finished pieces from one sentence.";
  const note = o ? o.note : stop === 0 ? "Scroll, and watch the same drop become everything a launch needs." : "Bring us the sentence. We will bring the rest.";
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={stop} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28 }}>
        <p className="text-[1.45rem] font-semibold leading-[1.08] tracking-tight [font-stretch:112%] md:text-[1.9rem]">{title}</p>
        <p className="mt-2 max-w-[34ch] text-paper/75 md:mt-3">{note}</p>
        {stop === LAST && <div className="mt-4"><ButtonLink href="/#contact">Tell us your idea</ButtonLink></div>}
      </motion.div>
    </AnimatePresence>
  );
}

/** Reduced motion: everything at once, nothing pinned. */
function Still() {
  return (
    <section id="one-idea" aria-labelledby="oi-title" className="bg-void py-24 md:py-36">
      <div className="wrap">
        <h2 id="oi-title" className="t-display">One idea.<br />Endless possibilities.</h2>
        <p className="t-lead mt-6">{IDEA}</p>
        <ul className="mt-12 grid items-start gap-x-6 gap-y-12 md:grid-cols-2">
          {outputs.map((x) => (
            <li key={x.key}><div className="relative mx-auto w-full overflow-hidden rounded-2xl" style={{ aspectRatio: x.ratio, maxWidth: x.ratio < 1 ? "24rem" : undefined }}><x.C /></div>
              <p className="mt-4 text-xl font-semibold">{x.title}</p><p className="text-paper/75">{x.note}</p></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
