"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useFinePointer, useInView, useReducedMotion } from "@/lib/hooks";
import { asset } from "@/lib/asset";

/**
 * A still that becomes a muted film. Fine pointers: while `hot`.
 * Touch: while it sits in the middle of the screen. The file is only fetched when first needed.
 */
export function HoverVideo({ still, clip, alt, hot, sizes, className = "" }: { still: string; clip: string; alt: string; hot: boolean; sizes: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const fine = useFinePointer(), calm = useReducedMotion();
  const centred = useInView(box, { margin: "-38% -34% -38% -34%" });
  const play = !calm && (fine ? hot : centred);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (play) {
      if (!v.src) v.src = asset(clip);
      v.play().then(() => { v.style.opacity = "1"; }, () => {});
    } else { v.style.opacity = "0"; v.pause(); }
  }, [play, clip]);

  return (
    <div ref={box} className={`absolute inset-0 ${className}`}>
      <Image src={still} alt={alt} fill sizes={sizes} className="object-cover" />
      <video ref={video} muted loop playsInline preload="none" aria-hidden tabIndex={-1} className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500" />
    </div>
  );
}
