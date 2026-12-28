"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Rise, Words } from "@/components/motion/Reveal";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useInView, useMedia, useReducedMotion } from "@/lib/hooks";

const Metal = dynamic(() => import("@/components/three/Metal"), { ssr: false });
const forms = ["Imagination", "Film", "Software", "Automation"];

/** WebGL only when the device can take it. Otherwise a rendered still stays in place. */
function useWebGL(calm: boolean) {
  const [ok, set] = useState(false);
  useEffect(() => {
    if (calm) return;
    const c = document.createElement("canvas").getContext("webgl2");
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!c || saver) return;
    c.getExtension("WEBGL_lose_context")?.loseContext();
    // After first paint, so the headline never waits for three.js.
    const id = setTimeout(() => set(true), 250);
    return () => clearTimeout(id);
  }, [calm]);
  return ok && !calm;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const calm = useReducedMotion(), wide = useMedia("(min-width: 900px)", true), mid = useMedia("(min-width: 768px)", true);
  const gl = useWebGL(calm), inView = useInView(root);
  const [form, setForm] = useState(0);
  const [ready, setReady] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (calm || !inView || held || !ready) return;
    const id = setInterval(() => setForm((f) => (f + 1) % 4), 5200);
    return () => clearInterval(id);
  }, [calm, inView, held, ready]);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 } });
      tl.to(".h-back", { yPercent: 46, ease: "none" }, 0)
        .to(".h-stage", { yPercent: 16, scale: 1.12, ease: "none" }, 0)
        .to(".h-front", { yPercent: -38, ease: "none" }, 0)
        .to(".h-fade", { autoAlpha: 0, ease: "none", duration: 0.35 }, 0);
    });
  }, { scope: root });

  return (
    <section ref={root} id="home" aria-labelledby="hero-title" className="relative h-svh min-h-[40rem] overflow-clip bg-void">
      <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 66% 46%, #17132b 0%, transparent 70%)" }} />
      <h1 id="hero-title" className="sr-only">Imagination has no limits. Neither do we.</h1>

      <div className="h-back wrap absolute inset-x-0 top-[13svh] md:top-[14svh]" aria-hidden>
        <Words as="p" className="t-mega max-md:text-[13.4vw]" text={"Imagination\nhas no limits."} delay={150} />
      </div>

      <div className="h-stage absolute inset-0">
        <Image src="/media/metal.png" alt="" width={1400} height={1400} priority sizes="(min-width: 900px) 60vw, 100vw"
          className="absolute left-1/2 top-[52%] md:left-[60%] md:top-[43%] w-[100vw] max-w-none md:max-[899px]:w-[80vw] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 min-[900px]:left-[64%] min-[900px]:top-[53%] min-[900px]:w-[min(62vw,96svh)]" style={{ opacity: ready ? 0 : 1 }} />
        {gl && <Metal form={form} active={inView} center={wide ? [0.64, 0.47] : mid ? [0.6, 0.57] : [0.5, 0.48]} scale={wide ? 3.05 : 5} onReady={() => setReady(true)} />}
      </div>

      <div className="h-front wrap pointer-events-none absolute inset-x-0 bottom-[24svh] text-right max-md:bottom-[33svh] md:bottom-[9svh]" aria-hidden>
        <Words as="p" className="t-mega max-md:text-[10.6vw]" text={"Neither do we."} delay={620} />
      </div>

      <div className="h-fade wrap absolute inset-x-0 bottom-[4.5svh] md:bottom-[21svh] min-[900px]:bottom-[27svh]">
        <Rise delay={900} className="max-w-[25rem]">
          <p className="t-lead text-paper/85">We create cinematic content, intelligent software and AI-powered experiences that move brands forward.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/#contact">Start a project</ButtonLink>
            <ButtonLink href="/#work" kind="ghost">Explore our work</ButtonLink>
          </div>
        </Rise>
      </div>

      {gl && ready && (
        <div className="h-fade absolute right-[clamp(1.25rem,3.6vw,4rem)] top-[38svh] hidden flex-col items-end gap-1 min-[900px]:flex" role="group" aria-label="Shape of the metal">
          {forms.map((f, i) => (
            <button key={f} type="button" aria-pressed={form === i} onClick={() => { setForm(i); setHeld(true); }} className="t-data flex min-h-8 items-center gap-3 text-paper/55 transition-colors hover:text-paper aria-pressed:text-paper">
              {f}<span className="h-px bg-current transition-all duration-500 ease-liquid" style={{ width: form === i ? 34 : 12 }} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
