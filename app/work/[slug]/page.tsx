import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { TLink } from "@/components/motion/Transition";
import { AppPage } from "@/components/project/AppPage";
import { FilmPage } from "@/components/project/FilmPage";
import { apps, cover, films, projectBySlug, projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.line, alternates: { canonical: `/work/${p.slug}` }, openGraph: { title: p.title, description: p.line, url: `/work/${p.slug}`, images: [p.kind === "film" ? { url: cover(p), alt: p.alt } : { url: "/og.jpg" }] } };
}

export default async function ProjectPage({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  // Films lead to films and apps to apps, so the next page is always more of what you came for.
  const next = p.kind === "film" ? films[(films.indexOf(p) + 1) % films.length] : apps[(apps.indexOf(p) + 1) % apps.length];
  const app = next.kind === "app", ink = app && next.dark ? "#08090d" : "#f5f5f7";
  return (
    <article className="relative overflow-clip">
      {p.kind === "film" ? <FilmPage p={p} /> : <AppPage p={p} />}
      <TLink href={`/work/${next.slug}`} data-cursor={app ? "Next app" : "Next film"} className="group relative grid items-center overflow-hidden md:min-h-[70svh] md:grid-cols-2" style={{ background: app ? next.ground : next.tint, color: ink }}>
        <span className="wrap block py-14 md:py-20 md:pr-0"><span className="t-lead block">{app ? "Next app" : "Next film"}</span><span className="t-display mt-3 block">{next.title}</span></span>
        <span className="relative block h-[60svh] md:h-full">
          <Image src={cover(next)} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className={`transition-transform duration-[1400ms] ease-liquid group-hover:scale-105 ${app ? "object-contain p-8 md:p-14" : "object-cover object-[50%_30%]"}`} />
        </span>
      </TLink>
    </article>
  );
}
