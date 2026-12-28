"use client";
/** Scrolls to a section by id, honouring reduced motion, and moves focus there. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = id === "home" ? 0 : el.getBoundingClientRect().top + scrollY;
  scrollTo({ top, behavior: calm ? "auto" : "smooth" });
  // Late layout above the target can move it; settle exactly once the glide ends.
  if (!calm) addEventListener("scrollend", () => {
    const off = el.getBoundingClientRect().top;
    if (id !== "home" && Math.abs(off) > 2 && Math.abs(off) < innerHeight / 2) scrollBy({ top: off, behavior: "smooth" });
  }, { once: true });
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}
