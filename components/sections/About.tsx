"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useInView, useReducedMotion } from "@/lib/hooks";

const Head = dynamic(() => import("@/components/three/Head"), { ssr: false });
const belief = "We believe technology should expand human creativity, not replace it. We bring imagination, design and intelligent engineering together to create things that didn't exist before.";

export function About() {
  const root = useRef<HTMLElement>(null), art = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion(), near = useInView(art, { margin: "60% 0px" }), seen = useInView(art);
  const [ready, setReady] = useState(false);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo(".ab-w", { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".ab-text", start: "top 78%", end: "bottom 52%", scrub: 0.4 } });
      gsap.fromTo(".ab-art", { yPercent: 9 }, { yPercent: -5, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }, { scope: root });

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative overflow-clip bg-pit">
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #08090d, transparent 16rem), radial-gradient(45rem 45rem at 78% 55%, rgb(90 40 140 / .5), transparent)" }} />
      <div className="wrap relative grid items-end gap-x-8 md:min-h-[min(64rem,118svh)] md:grid-cols-12">
        <div className="relative z-10 pt-24 md:col-span-7 md:self-center md:py-32">
          <h2 id="about-title" className="text-paper/70">What we believe</h2>
          <p className="ab-text mt-5 text-[clamp(1.75rem,3.5vw,4rem)] font-semibold leading-[1.06] tracking-[-0.035em] [font-stretch:114%]">
            {belief.split(" ").map((w, i) => <span key={i}><span className="ab-w">{w}</span> </span>)}
          </p>
          <div className="mt-10 grid max-w-[44rem] gap-6 text-paper/80 sm:grid-cols-2 md:mt-14">
            <p>A film editor, a designer and an engineer look at the same idea and see three different things. We like to have all three in the conversation from the first day.</p>
            <p>Machines give us range and speed. Taste, doubt and the last word stay with people. That is the only rule we have never had to rewrite.</p>
          </div>
        </div>
        <div ref={art} className="ab-art relative mx-auto aspect-[10/11] w-full max-w-[34rem] self-end [mask-image:linear-gradient(to_right,transparent,#000_16%,#000_84%,transparent)] md:absolute md:-bottom-[7%] md:right-[-2vw] md:w-[52vw] md:max-w-[56rem]" role="img" aria-label="Portrait of a calm face with closed eyes. One half is engraved in flowing lines, the other half is built from a grid of dots.">
          <Image src="/media/head.png" alt="" fill sizes="(min-width: 768px) 52vw, 100vw" className="object-contain transition-opacity duration-500" style={{ opacity: ready ? 0 : 1 }} />
          {near && !calm && <div className="absolute inset-0"><Head active={seen} onReady={() => setReady(true)} /></div>}
        </div>
      </div>
    </section>
  );
}
