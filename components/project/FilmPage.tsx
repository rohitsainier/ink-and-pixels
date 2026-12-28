import Image from "next/image";
import { Rise, Words } from "@/components/motion/Reveal";
import { Player } from "@/components/project/Player";
import type { Film } from "@/content/projects";

export function FilmPage({ p }: { p: Film }) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-[130svh]" style={{ background: `radial-gradient(90% 70% at 75% 10%, color-mix(in srgb, ${p.tint} 78%, #08090d), transparent)` }} />
      <div className="wrap relative grid gap-x-8 pb-24 pt-32 md:grid-cols-12 md:grid-rows-[auto_1fr] md:pb-36 md:pt-36">
        <header className="md:col-span-7">
          <Words as="h1" text={p.title} className="t-mega !text-[clamp(2.6rem,min(7vw,13svh),8.6rem)]" />
          <Rise delay={200}><p className="t-lead mt-6 max-w-[30ch] md:mt-8">{p.line}</p></Rise>
          <Rise delay={300} className="mt-6 text-paper/75">
            <p>{p.filters.join(", ")}. {p.length} seconds, vertical.</p>
            <p>Posted {p.posted}. <a href={p.href} target="_blank" rel="noreferrer" className="text-paper"><span className="link">See it on Instagram</span></a></p>
            {p.aiLabel && <p>Made with AI-generated content.</p>}
          </Rise>
        </header>
        <div className="mt-10 md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:mt-0">
          <div className="mx-auto w-full max-w-[26rem] md:sticky md:top-24 md:ml-auto md:mr-0 md:max-w-[min(100%,calc((100svh-9rem)*9/16))]"><Player slug={p.slug} alt={p.alt} title={p.title} length={p.length} /></div>
        </div>
        <div className="md:col-span-7">
          <section aria-labelledby="idea" className="mt-20 md:mt-32">
            <h2 id="idea" className="text-paper/70">The idea</h2>
            <p className="mt-4 max-w-[24ch] text-[clamp(1.5rem,2.6vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.03em] [font-stretch:112%]">{p.idea}</p>
          </section>
          <section aria-labelledby="craft" className="mt-16 md:mt-24">
            <h2 id="craft" className="text-paper/70">What the edit does</h2>
            {p.craft.map((t) => <p key={t.slice(0, 20)} className="t-lead mt-4 max-w-[44ch]">{t}</p>)}
          </section>
          <details className="mt-16 max-w-[60ch] border-t border-paper/15 pt-5 md:mt-24">
            <summary className="cursor-pointer text-lg font-semibold">Read the transcript</summary>
            <p className="mt-4 text-paper/80">{p.transcript}</p>
          </details>
        </div>
      </div>
      <section aria-labelledby="frames" className="relative pb-24 md:pb-36">
        <div className="wrap mb-10 md:mb-14"><Words id="frames" text="Three frames" className="t-display" /></div>
        <div className="no-bar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 md:mx-auto md:grid md:max-w-[112rem] md:snap-none md:grid-cols-3 md:items-start md:gap-8 md:overflow-visible md:px-[clamp(1.25rem,3.6vw,4rem)]" tabIndex={0} role="group" aria-label="Frames from the film">
          {p.stills.map((s, i) => (
            <figure key={s.title} className={`w-[74vw] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none ${["", "md:mt-28", "md:mt-12"][i]}`}>
              <div className="relative aspect-[9/16] overflow-hidden rounded-3xl"><Image src={`/media/work/${p.slug}-${i + 1}.jpg`} alt={`${p.title}: ${s.title}`} fill sizes="(min-width: 768px) 31vw, 74vw" className="object-cover" /></div>
              <figcaption className="mt-5"><h3 className="t-title">{s.title}</h3><p className="mt-2 max-w-[40ch] text-paper/75">{s.text}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
