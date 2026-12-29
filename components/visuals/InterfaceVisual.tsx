"use client";
import { useRef, type PointerEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { asset } from "@/lib/asset";

const rows = [["Ava's kitchen", "Edit", "#ff3d9a", 82], ["Harbour film", "Grade", "#8b5cff", 56], ["Launch reel", "Sound", "#ffb347", 34]] as const;

/** Loose parts drift in space, then lock into a working product. Tilts with the pointer. */
export function InterfaceVisual({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null), tilt = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!active) return;
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
    const away = [[-60, -30, 40, -8], [-190, 40, 150, 10], [120, -90, 210, -9], [170, 70, 120, 12], [-90, 120, 260, -6], [210, 40, 320, 14]];
    tl.fromTo(".iv", { x: (i) => away[i][0], y: (i) => away[i][1], z: (i) => away[i][2], rotate: (i) => away[i][3], opacity: 0.0 }, { opacity: 1, duration: 0.7, stagger: 0.06, ease: "power2.out" })
      .to(".iv", { x: 0, y: 0, z: (i) => i * 16, rotate: 0, duration: 1.5, stagger: 0.09, ease: "elastic.out(1,.72)" }, 0.9)
      .fromTo(".iv-line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, 2)
      .fromTo(".iv-fill", { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 0.12, ease: "power3.out" }, 2.1)
      .to(".iv", { x: (i) => away[i][0], y: (i) => away[i][1], z: (i) => away[i][2], rotate: (i) => away[i][3], opacity: 0, duration: 0.9, stagger: 0.04, ease: "power3.in" }, 7.4);
  }, { scope: root, dependencies: [active], revertOnUpdate: true });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!active || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(tilt.current, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 22 - 10, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 16 + 10, duration: 0.9, ease: "power3.out" });
  };
  const card = "iv absolute rounded-[1.6cqw] bg-white text-[#1b1630] shadow-[0_2cqw_5cqw_-1cqw_rgb(20_10_60/.45)]";
  return (
    <div ref={root} onPointerMove={move} className="absolute inset-0 grid place-items-center [container-type:size] [perspective:1200px]" aria-hidden>
      <div ref={tilt} className="relative h-[82cqh] w-[84cqw] text-[1.45cqw] [transform-style:preserve-3d]" style={{ transform: "rotateX(10deg) rotateY(-10deg)" }}>
        <div className="iv absolute inset-0 rounded-[2cqw] bg-[#efeaff] shadow-[0_4cqw_8cqw_-2cqw_rgb(20_10_60/.7)]">
          <div className="flex gap-[.7cqw] p-[1.5cqw]">{["#ff6a7a", "#ffc24d", "#5fd49a"].map((c) => <i key={c} className="size-[1.1cqw] rounded-full" style={{ background: c }} />)}</div>
        </div>
        <div className={`${card} bottom-[5%] left-[2.5%] top-[14%] w-[17%] !bg-[#5a35e0] p-[1.4cqw] text-white`}>
          <b className="text-[1.8cqw] [font-stretch:120%]">Reelhouse</b>
          {["Projects", "Calendar", "Reviews", "Invoices"].map((t, i) => <p key={t} className="mt-[1.1cqw] rounded-[.7cqw] px-[.8cqw] py-[.5cqw]" style={{ background: i ? "" : "rgb(255 255 255/.2)" }}>{t}</p>)}
        </div>
        <div className={`${card} left-[22%] top-[14%] h-[40%] w-[46%] p-[1.6cqw]`}>
          <b className="text-[1.9cqw] [font-stretch:115%]">Hours saved this week</b>
          <svg viewBox="0 0 200 64" preserveAspectRatio="none" className="mt-[1cqw] h-[62%] w-full overflow-visible">
            <path d="M0 58C24 54 34 40 58 42S92 50 112 28s34-6 52-14 24-10 36-12V64H0Z" fill="#8b5cff" opacity=".16" />
            <path className="iv-line" d="M0 58C24 54 34 40 58 42S92 50 112 28s34-6 52-14 24-10 36-12" fill="none" stroke="#5a35e0" strokeWidth="2.4" pathLength={1} strokeDasharray="1" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className={`${card} left-[22%] top-[58%] h-[37%] w-[46%] px-[1.6cqw] py-[1cqw]`}>
          {rows.map(([n, s, c, p]) => (
            <div key={n} className="flex h-1/3 items-center gap-[1.2cqw]"><b className="w-[32%]">{n}</b><span className="w-[16%] opacity-60">{s}</span><span className="h-[.9cqw] flex-1 overflow-hidden rounded-full bg-[#1b1630]/10"><i className="iv-fill block h-full origin-left rounded-full" style={{ width: `${p}%`, background: c }} /></span></div>
          ))}
        </div>
        <div className={`${card} right-[2.5%] top-[14%] h-[30%] w-[27%] !bg-[#1b1630] p-[1.6cqw] text-white`}>
          <p className="opacity-70">Next review</p><b className="mt-[.4cqw] block text-[2.3cqw] leading-tight [font-stretch:118%]">Thursday, 14:30</b><span className="mt-[1.1cqw] inline-block rounded-full bg-white px-[1.3cqw] py-[.5cqw] font-semibold text-[#1b1630]">Join</span>
        </div>
        <div className="iv absolute -bottom-[7%] right-[4%] h-[64%] aspect-[9/19] overflow-hidden rounded-[2.4cqw] border-[.5cqw] border-[#1b1630] bg-[#5a35e0] p-[1.3cqw] text-white shadow-[0_3cqw_6cqw_-1cqw_rgb(20_10_60/.8)]">
          <b className="mt-[1.5cqw] block text-[2.1cqw] leading-[1.02] [font-stretch:118%]">Cut three is ready.</b>
          <div className="mt-[1.1cqw] aspect-square rounded-[1cqw] bg-cover bg-center" style={{ backgroundImage: `url(${asset("/media/soft.jpg")})` }} />
          <span className="mt-[1.1cqw] block rounded-full bg-white py-[.6cqw] text-center font-semibold text-[#1b1630]">Approve</span>
        </div>
      </div>
    </div>
  );
}
