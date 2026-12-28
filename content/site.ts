/** Brand details. Change them here and they update everywhere, metadata included. */
export const site = {
  name: "Ink & Pixels",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.syncdrop.in",
  title: "Ink & Pixels. Film, software and AI, made by one studio",
  description:
    "A creative technology studio. We make films, AI-generated content, custom software and intelligent automation that move brands forward.",
  email: "sales@inknpixels.in",
  /** Only add profiles that exist. Empty lists are hidden. */
  social: [{ label: "Instagram", href: "https://www.instagram.com/ink.an.pixels/" }, { label: "GitHub", href: "https://github.com/rohitsainier" }] as { label: string; href: string }[],
  instagram: "https://www.instagram.com/ink.an.pixels/",
  portfolio: [{ label: "Released apps", href: "https://rohitsainier.github.io/pages/" }] as { label: string; href: string }[],
} as const;

export const nav = [
  { label: "Home", id: "home" },
  { label: "Work", id: "work" },
  { label: "Services", id: "services" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
] as const;
