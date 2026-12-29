"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { asset } from "@/lib/asset";

const clips = [
  { m: "city", w: 30, x: 0, from: [-6, 0] }, { m: "nocturne", w: 22, x: 30, from: [5, 9] },
  { m: "soft", w: 20, x: 52, from: [-4, -8] }, { m: "lamp", w: 28, x: 72, from: [8, 4] },
];
const wave = Array.from({ length: 90 }, (_, i) => Math.round(18 + 70 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23 + 0.6))));

/** Loose clips snap into a cut. The playhead passes, and flat footage becomes a graded film. */
export function FilmVisual({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!active) return;
    const q = gsap.utils.selector(root), head = { t: 0 };
    const frames = q<HTMLElement>(".fv-frame"), graded = q<HTMLElement>(".fv-graded");
    const show = () => {
      const x = head.t * 100;
      const i = Math.max(0, clips.findIndex((c) => x < c.x + c.w));
      frames.forEach((f, k) => { f.style.visibility = k === i ? "visible" : "hidden"; });
      const p = Math.min(1, Math.max(0, (x - clips[i].x) / clips[i].w));
      graded[i].style.clipPath = `inset(0 ${100 - Math.min(100, p * 260)}% 0 0)`;
      gsap.set(q(".fv-head"), { left: `${x}%` });
      gsap.set(q(".fv-lit"), { clipPath: `inset(0 ${100 - x}% 0 0)` });
    };
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.6 });
    tl.set(q(".fv-title"), { autoAlpha: 0 }).set(head, { t: 0, onComplete: show })
      .fromTo(q(".fv-clip"), { xPercent: (i) => clips[i % 4].from[0] * 4, y: (i) => clips[i % 4].from[1] * 3, rotate: (i) => clips[i % 4].from[0] * 0.5 }, { xPercent: 0, y: 0, rotate: 0, duration: 0.9, stagger: 0.09, ease: "back.out(1.5)" }, 0.1)
      .fromTo(q(".fv-bar"), { scaleY: 0.05 }, { scaleY: 1, duration: 0.7, stagger: 0.006, ease: "power3.out" }, 0.5)
      .to(head, { t: 1, duration: 5.4, ease: "none", onUpdate: show }, 1)
      .fromTo(q(".fv-title"), { autoAlpha: 0, letterSpacing: "0.3em" }, { autoAlpha: 1, letterSpacing: "-0.03em", duration: 1.2, ease: "power3.out" }, 5.2);
  }, { scope: root, dependencies: [active], revertOnUpdate: true });

  return (
    <div ref={root} className="absolute inset-0 flex flex-col gap-[2.5%] p-[4%]" aria-hidden>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-black shadow-2xl">
        {clips.map((c, i) => (
          <div key={c.m} className="fv-frame absolute inset-0" style={{ visibility: i === 0 ? "visible" : "hidden" }}>
            <Image src={`/media/${c.m}.jpg`} alt="" fill sizes="60vw" className="object-cover" style={{ filter: "saturate(.18) contrast(.72) brightness(1.25)" }} />
            <Image src={`/media/${c.m}.jpg`} alt="" fill sizes="60vw" className="fv-graded object-cover" style={{ clipPath: i === 0 ? "inset(0 45% 0 0)" : undefined }} />
          </div>
        ))}
        <p className="fv-title invisible absolute inset-x-0 bottom-[8%] text-center text-[clamp(1.4rem,3vw,3.4rem)] font-bold leading-none [font-stretch:125%]">Watch it again.</p>
      </div>
      <div className="relative h-[30%] shrink-0">
        <div className="absolute inset-x-0 top-0 h-[62%]">
          {clips.map((c) => (
            <div key={c.m} className="fv-clip absolute inset-y-0 overflow-hidden rounded-md" style={{ left: `${c.x}%`, width: `calc(${c.w}% - 3px)`, background: `url(${asset(`/media/${c.m}-clay.jpg`)}) center / auto 130%` }}>
              <span className="absolute inset-0 bg-magenta/25 mix-blend-multiply" />
            </div>
          ))}
          <div className="fv-lit absolute inset-0" style={{ clipPath: "inset(0 100% 0 0)" }}>
            {clips.map((c) => <div key={c.m} className="absolute inset-y-0 rounded-md" style={{ left: `${c.x}%`, width: `calc(${c.w}% - 3px)`, background: `url(${asset(`/media/${c.m}.jpg`)}) center / auto 130%` }} />)}
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex h-[32%] items-center gap-px overflow-hidden rounded-md bg-magenta/15 px-1">
          {wave.map((h, i) => <i key={i} className="fv-bar flex-1 rounded-full bg-magenta/80" style={{ height: `${h}%` }} />)}
        </div>
        <div className="fv-head absolute -bottom-1 -top-2 w-0.5 bg-paper" style={{ left: "18%" }}><span className="absolute -left-[5px] -top-1 size-3 rounded-full bg-paper" /></div>
      </div>
    </div>
  );
}
