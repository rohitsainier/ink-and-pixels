import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Rise, Words } from "@/components/motion/Reveal";
import { TLink } from "@/components/motion/Transition";
import { ServiceStage } from "@/components/project/ServiceStage";
import { ButtonLink } from "@/components/ui/Button";
import { serviceGround } from "@/components/visuals/ground";
import { cover, credit, projectBySlug } from "@/content/projects";
import { serviceBySlug, services } from "@/content/services";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = serviceBySlug((await params).slug);
  return s ? { title: s.name, description: s.body, alternates: { canonical: `/services/${s.slug}` }, openGraph: { title: s.name, description: s.body, url: `/services/${s.slug}`, images: ["/og.jpg"] } } : {};
}

export default async function ServicePage({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const others = services.filter((x) => x !== s);
  return (
    <article>
      <header className="overflow-clip pb-10 pt-32 md:pb-16 md:pt-40" style={{ background: serviceGround[s.slug] }}>
        <div className="wrap">
          <Words as="h1" text={s.line} className="t-mega max-w-[13ch]" />
          <Rise delay={250} className="mt-8 grid gap-6 md:grid-cols-12"><p className="t-lead md:col-span-5">{s.body}</p><p className="font-semibold md:col-span-7 md:text-right" style={{ color: `color-mix(in srgb, ${s.hue} 55%, white)` }}>{s.name}</p></Rise>
        </div>
        <div className="wrap mt-8"><ServiceStage slug={s.slug} /></div>
      </header>

      <section className="wrap grid gap-x-8 gap-y-12 py-24 md:grid-cols-12 md:py-36" aria-label="What we make">
        <p className="text-[clamp(1.4rem,2.3vw,2.6rem)] font-semibold leading-[1.16] tracking-[-0.025em] [font-stretch:110%] md:col-span-7">{s.intro}</p>
        <div className="md:col-span-4 md:col-start-9"><h2 className="text-paper/70">What we make</h2><ul className="mt-3">{s.items.map((t) => <li key={t} className="border-t border-paper/15 py-3 text-lg">{t}</li>)}</ul></div>
      </section>

      <section className="bg-violet py-24 md:py-36" aria-labelledby="how">
        <div className="wrap">
          <Words id="how" text="How a project runs" className="t-display" />
          <ol className="mt-14 md:mt-20">
            {s.steps.map((x, i) => (
              <li key={x.title} className="grid gap-x-8 gap-y-2 border-t border-paper/20 py-8 md:grid-cols-12 md:py-10"><h3 className="t-title md:col-span-5" style={{ paddingLeft: `calc(${i} * clamp(0rem, 1.6vw, 2rem))` }}>{x.title}</h3><p className="t-lead text-paper/85 md:col-span-6 md:col-start-7">{x.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap grid gap-x-8 gap-y-12 py-24 md:grid-cols-12 md:py-36" aria-label="What you receive">
        <div className="md:col-span-6"><h2 className="t-display max-w-[9ch]">What you keep</h2><div className="mt-10"><ButtonLink href={`/?service=${s.slug}#contact`}>Start a project</ButtonLink></div></div>
        <ul className="md:col-span-6">{s.handover.map((t) => <li key={t} className="t-title border-t border-paper/15 py-5 !leading-[1.15] md:text-[1.7rem]">{t}</li>)}</ul>
      </section>

      <section className="bg-pit py-24 md:py-32" aria-labelledby="seen">
        <div className="wrap">
          <h2 id="seen" className="t-title">See it in the work</h2>
          <div className="mt-10 grid items-start gap-5 md:grid-cols-[1.5fr_1fr_1.15fr]">
            {s.related.map((r, i) => { const p = projectBySlug(r)!; return (
              <TLink key={r} href={`/work/${r}`} data-cursor="View project" className={`group block ${i === 1 ? "md:mt-16" : ""}`}>
                <span className="relative block overflow-hidden rounded-3xl" style={{ aspectRatio: [1.2, 0.8, 1][i], background: p.kind === "app" ? p.ground : p.tint }}><Image src={cover(p)} alt={p.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className={`transition-transform duration-1000 ease-liquid group-hover:scale-105 ${p.kind === "app" ? "object-contain p-[9%]" : "object-cover object-[50%_35%]"}`} /></span>
                <span className="mt-4 block text-xl font-semibold [font-stretch:112%]">{p.title}</span><span className="text-paper/70">{credit(p)}</span>
              </TLink>); })}
          </div>
          <nav aria-label="Other services" className="mt-24">{others.map((o) => <TLink key={o.slug} href={`/services/${o.slug}`} className="group flex items-baseline justify-between gap-6 border-t border-paper/15 py-6"><span className="t-title transition-[font-stretch] duration-700 ease-liquid group-hover:[font-stretch:125%]">{o.name}</span><i className="size-3 shrink-0 rounded-full transition-transform duration-500 group-hover:scale-[1.8]" style={{ background: o.hue }} /></TLink>)}</nav>
        </div>
      </section>
    </article>
  );
}
