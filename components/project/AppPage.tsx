import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Rise, Words } from "@/components/motion/Reveal";
import type { App } from "@/content/projects";

export function AppPage({ p }: { p: App }) {
  const [w, h] = p.size, r = w / h, ink = p.dark ? "#08090d" : "#f5f5f7", other = p.dark ? "#f5f5f7" : "#08090d";
  const btn = "inline-flex min-h-[3.25rem] items-center gap-2 rounded-full px-7 font-semibold transition-transform duration-500 ease-liquid hover:scale-[1.04]";
  return (
    <>
      <header className="relative" data-top={p.dark ? "light" : undefined} style={{ background: p.ground, color: ink }}>
        <div className={`wrap grid items-center gap-x-10 gap-y-12 pb-16 pt-32 md:pb-24 md:pt-36 ${r > 1.1 ? "" : "lg:min-h-[100svh] lg:grid-cols-12"}`}>
          <div className={r > 1.1 ? "" : "lg:col-span-7"}>
            <Words as="h1" text={p.title} className={`t-mega ${p.title.split(" ").some((w) => w.length > 10) ? "!text-[clamp(1.7rem,min(8.7vw,14.2svh),10.4rem)]" : r > 1.1 ? "" : "!text-[clamp(2.6rem,min(7vw,13svh),8.6rem)]"}`} />
            <div className={`mt-6 md:mt-8 ${r > 1.1 ? "flex flex-wrap items-end justify-between gap-x-10" : ""}`}>
              <Rise delay={200}><p className="t-lead max-w-[44ch] font-medium">{p.line}</p><p className="mt-3">{p.platforms}. {p.price}.</p></Rise>
              <Rise delay={340} className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                {p.get && <a href={p.get.href} target="_blank" rel="noreferrer" className={btn} style={{ background: ink, color: other }}>{p.get.label}<ArrowUpRight className="size-5" /></a>}
                {p.get?.href !== p.page && <a href={p.page} target="_blank" rel="noreferrer" className={p.get ? "inline-flex min-h-11 items-center font-semibold" : btn} style={p.get ? undefined : { background: ink, color: other }}>{p.get ? <span className="link">Product page</span> : <>Visit the product page<ArrowUpRight className="size-5" /></>}</a>}
              </Rise>
            </div>
          </div>
          <Rise delay={200} className={r > 1.1 ? "" : "lg:col-span-5"}>
            <Image src={`/media/work/apps/${p.slug}.png`} alt={p.alt} width={w} height={h} priority sizes="(min-width: 1024px) 70vw, 92vw"
              className="mx-auto h-auto w-auto max-w-full drop-shadow-[0_40px_60px_rgb(8_9_13/.4)]" style={{ maxHeight: r > 1.1 ? "min(46rem, 80svh)" : "min(48rem, 76svh)" }} />
          </Rise>
        </div>
      </header>
      <section className="wrap grid gap-x-8 gap-y-14 py-24 md:grid-cols-12 md:py-36" aria-label="About the app">
        <p className="text-[clamp(1.5rem,2.6vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.03em] [font-stretch:112%] md:col-span-7">{p.about}</p>
        <ul className="md:col-span-5">
          {p.features.map((f) => <li key={f.title} className="border-t border-paper/15 py-6"><h2 className="text-xl font-semibold [font-stretch:112%]">{f.title}</h2><p className="mt-1.5 max-w-[44ch] text-paper/75">{f.text}</p></li>)}
        </ul>
        {p.facts && <dl className="flex flex-wrap gap-x-16 gap-y-10 md:col-span-12">{p.facts.map((f) => <div key={f.label} className="flex flex-col-reverse"><dt className="mt-2 text-paper/75">{f.label}</dt><dd className="t-mega">{f.value}</dd></div>)}</dl>}
      </section>
    </>
  );
}
