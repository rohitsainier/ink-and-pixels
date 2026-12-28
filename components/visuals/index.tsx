"use client";
import type { ServiceSlug } from "@/content/services";
import { FilmVisual } from "./FilmVisual";
import { InterfaceVisual } from "./InterfaceVisual";
import { NetworkVisual } from "./NetworkVisual";
import { PromptVisual } from "./PromptVisual";

const map = { film: FilmVisual, "ai-content": PromptVisual, software: InterfaceVisual, automation: NetworkVisual };
export function ServiceVisual({ slug, active }: { slug: ServiceSlug; active: boolean }) {
  const V = map[slug];
  return <V active={active} />;
}
