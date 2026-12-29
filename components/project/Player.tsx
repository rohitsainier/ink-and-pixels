"use client";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { asset } from "@/lib/asset";

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** The full film. Starts silently when on screen; sound is one press away and restarts from the top. */
export function Player({ slug, alt, title, length }: { slug: string; alt: string; title: string; length: number }) {
  const box = useRef<HTMLDivElement>(null), v = useRef<HTMLVideoElement>(null), heard = useRef(false);
  const seen = useInView(box, { amount: 0.2 }), calm = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null), [live, setLive] = useState(false), [loud, setLoud] = useState(false), [t, setT] = useState(0);
  const want = seen && (choice ?? !calm);

  const start = () => { const el = v.current; if (!el) return; if (!el.src) el.src = asset(`/media/work/${slug}.mp4`); el.play().catch(() => {}); };
  useEffect(() => { if (want) start(); else v.current?.pause(); }, [want, slug]);

  const sound = () => {
    const el = v.current;
    if (!el) return;
    el.muted = loud;
    if (!loud && !heard.current) { heard.current = true; if (el.src) el.currentTime = 0; }
    setLoud(!loud);
    if (!loud) { setChoice(true); start(); }
  };

  return (
    <div ref={box} className="relative aspect-[9/16] w-full overflow-hidden rounded-3xl bg-void">
      <Image src={`/media/work/${slug}.jpg`} alt={alt} fill priority sizes="(min-width: 768px) 32rem, 92vw" className="object-cover" />
      <video ref={v} muted loop playsInline preload="none" aria-label={`${title}, film`} onPlaying={() => setLive(true)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} className="absolute inset-0 size-full object-cover transition-opacity duration-500" style={{ opacity: live ? 1 : 0 }} />
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-void/80 to-transparent p-3 pt-20 md:p-4 md:pt-24">
        <button type="button" onClick={() => setChoice(!(choice ?? !calm))} aria-label={want ? "Pause film" : "Play film"} className="grid size-12 shrink-0 place-items-center rounded-full bg-void/70">
          {want ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5 translate-x-px" fill="currentColor" />}
        </button>
        <input type="range" min={0} max={length} step={0.1} value={Math.min(t, length)} aria-label="Position in film" aria-valuetext={`${clock(t)} of ${clock(length)}`} onChange={(e) => { const el = v.current; if (!el) return; if (!el.src) el.src = asset(`/media/work/${slug}.mp4`); el.currentTime = +e.target.value; setT(+e.target.value); setLive(true); }} className="film-range min-w-0 flex-1" style={{ "--p": `${(Math.min(t, length) / length) * 100}%` } as never} />
        <button type="button" onClick={sound} aria-pressed={loud} aria-label="Sound" className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-paper px-4 font-semibold text-void">
          {loud ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}{loud ? "On" : "Sound"}
        </button>
      </div>
    </div>
  );
}
