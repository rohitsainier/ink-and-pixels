"use client";
import { useRef } from "react";
import { ServiceVisual } from "@/components/visuals";
import type { ServiceSlug } from "@/content/services";
import { useInView, useReducedMotion } from "@/lib/hooks";
export function ServiceStage({ slug }: { slug: ServiceSlug }) {
  const ref = useRef<HTMLDivElement>(null), on = useInView(ref), calm = useReducedMotion();
  return <div ref={ref} className="relative mx-auto aspect-[5/4] w-full max-w-[74rem] md:aspect-[16/9]"><ServiceVisual slug={slug} active={on && !calm} /></div>;
}
