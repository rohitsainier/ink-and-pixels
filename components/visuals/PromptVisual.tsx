"use client";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

const PROMPT = "a perfume bottle on black water, one light passing slowly";
const tiles = [
  { src: "nocturne", box: "left-[4%] top-[8%] w-[56%] aspect-video", focus: [0.5, 0.5] },
  { src: "nocturne", box: "right-[4%] top-[4%] h-[78%] aspect-[9/16]", focus: [0.5, 0.45] },
  { src: "nocturne", box: "left-[8%] bottom-[20%] w-[21%] aspect-square", focus: [0.5, 0.72] },
  { src: "nocturne", box: "left-[34%] bottom-[14%] w-[22%] aspect-[4/5]", focus: [0.5, 0.35] },
];

/** Draws an image as a diffusion model would find it: coarse blocks and noise first, detail last. */
function denoise(c: HTMLCanvasElement, img: HTMLImageElement, k: number, focus: number[], small: HTMLCanvasElement) {
  const w = c.width, h = c.height, g = c.getContext("2d")!, s = small.getContext("2d", { willReadFrequently: true })!;
  const scale = Math.max(w / img.width, h / img.height) * (h > w ? 1.05 : 1.12), sw = w / scale, sh = h / scale;
  const sx = Math.min(img.width - sw, Math.max(0, img.width * focus[0] - sw / 2)), sy = Math.min(img.height - sh, Math.max(0, img.height * focus[1] - sh / 2));
  if (k >= 1) { g.imageSmoothingEnabled = true; g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h); return; }
  const cols = Math.max(4, Math.round(5 * Math.pow(w / 5, Math.pow(k, 1.5)))), rows = Math.max(4, Math.round((cols * h) / w));
  small.width = cols; small.height = rows;
  s.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const amp = 210 * Math.pow(1 - k, 1.4);
  if (cols * rows < 90000) {
    const d = s.getImageData(0, 0, cols, rows), a = d.data;
    for (let i = 0; i < a.length; i += 4) { a[i] += (Math.random() - 0.5) * amp; a[i + 1] += (Math.random() - 0.5) * amp; a[i + 2] += (Math.random() - 0.3) * amp; }
    s.putImageData(d, 0, 0);
  }
  g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, w, h);
}

export function PromptVisual({ active }: { active: boolean }) {
  const refs = useRef<(HTMLCanvasElement | null)[]>([]);
  const [typed, setTyped] = useState(PROMPT.length);

  useEffect(() => {
    const img = new window.Image(), small = document.createElement("canvas");
    let id = 0, dead = false;
    const paint = (k: (i: number) => number) => refs.current.forEach((c, i) => {
      if (!c) return;
      const w = Math.round(c.clientWidth), h = Math.round(c.clientHeight);
      if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
      if (c.width) denoise(c, img, k(i), tiles[i].focus, small);
    });
    img.onload = () => {
      if (dead) return;
      if (!active) { paint(() => 1); setTyped(PROMPT.length); return; }
      let start = performance.now(), last = -1;
      const settled = [false, false, false, false];
      const loop = (now: number) => {
        const t = (now - start) / 1000;
        const n = Math.min(PROMPT.length, Math.floor(t * 30));
        if (n !== last) { last = n; setTyped(n); }
        refs.current.forEach((c, i) => {
          if (!c) return;
          const k = Math.min(1, Math.max(0, (t - 1.9 - i * 0.5) / 2.3));
          c.style.opacity = String(Math.min(1, Math.max(0, (t - 1.7 - i * 0.5) * 4)));
          if (k >= 1 && settled[i]) return;
          settled[i] = k >= 1;
          const w = Math.round(c.clientWidth * 1.25), h = Math.round(c.clientHeight * 1.25);
          if (w && Math.abs(c.width - w) > 1) { c.width = w; c.height = h; }
          if (c.width) denoise(c, img, k, tiles[i].focus, small);
        });
        if (t > 9.5) { start = now; settled.fill(false); }
        id = requestAnimationFrame(loop);
      };
      id = requestAnimationFrame(loop);
    };
    img.src = asset("/media/nocturne.jpg");
    return () => { dead = true; cancelAnimationFrame(id); };
  }, [active]);

  return (
    <div className="absolute inset-0" aria-hidden>
      {tiles.map((t, i) => <canvas key={i} ref={(e) => { refs.current[i] = e; }} className={`absolute rounded-xl shadow-2xl ${t.box}`} />)}
      <div className="glass absolute inset-x-[4%] bottom-[4%] flex items-center gap-3 rounded-2xl px-5 py-3.5 text-[clamp(.85rem,1.05vw,1.15rem)]">
        <span className="min-h-[1.4em] flex-1 leading-snug">{PROMPT.slice(0, typed)}<span className="ml-0.5 inline-block h-[1.05em] w-0.5 translate-y-[.15em] bg-cyan" /></span>
        <span className="size-3 shrink-0 rounded-full bg-cyan" />
      </div>
    </div>
  );
}
