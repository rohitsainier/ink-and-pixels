import Image from "next/image";
import type { ReactNode } from "react";

/** The six finished pieces. Everything is sized in container units, so each works full screen or as a thumbnail. */
export const IDEA = "A lamp that remembers the sunset.";

const Box = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`absolute inset-0 overflow-hidden [container-type:size] ${className}`}>{children}</div>
);

export function Ad() {
  return (
    <Box className="bg-black">
      <Image src="/media/lamp.jpg" alt="" fill sizes="70vw" className="object-cover" />
      <video data-film muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" />
      <p className="absolute left-[4cqw] top-1/2 w-[24cqw] -translate-y-1/2 text-[3cqw] font-semibold leading-[1.05] tracking-tight [font-stretch:120%]">Some days deserve a second evening.</p>
      <p className="absolute bottom-[7cqh] right-[4cqw] text-[1.5cqw] font-medium">Afterglow</p>
    </Box>
  );
}
export function Product() {
  return <Box className="bg-[#d9805f]"><Image src="/media/lampstill.jpg" alt="" fill sizes="40vw" className="object-cover" /></Box>;
}
export function Reel() {
  return (
    <Box className="bg-black">
      <Image src="/media/lamp.jpg" alt="" fill sizes="60vw" className="object-cover" />
      <video data-film muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-x-[5cqw] top-[3.5cqh] flex gap-[1.5cqw]">{[1, 0.45, 0].map((p, i) => <i key={i} className="h-[1cqw] flex-1 overflow-hidden rounded-full bg-white/30"><i className="block h-full bg-white" style={{ width: `${p * 100}%` }} /></i>)}</div>
      <p className="absolute inset-x-[7cqw] bottom-[15cqh] text-center text-[10.5cqw] font-bold leading-[1.02] tracking-tight [font-stretch:115%]"><span className="box-decoration-clone rounded-[2cqw] bg-white px-[2.4cqw] text-black">it remembers</span><br /><span className="box-decoration-clone rounded-[2cqw] bg-magenta px-[2.4cqw] text-black">yesterday</span></p>
      <p className="absolute bottom-[5cqh] left-[7cqw] text-[5cqw] font-medium">Afterglow, 0:12</p>
    </Box>
  );
}
export function Site() {
  return (
    <Box className="bg-[#b5442a] text-[#fff1e2]">
      <div className="absolute inset-y-0 right-0 w-[56%]"><Image src="/media/lampstill.jpg" alt="" fill sizes="40vw" className="object-cover object-[50%_60%]" /><span className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#b5442a] to-transparent" /></div>
      <div className="absolute inset-x-[4cqw] top-[4cqh] flex justify-between text-[1.7cqw] font-medium"><b className="[font-stretch:120%]">Afterglow</b><span className="flex gap-[3cqw]"><span>The lamp</span><span>How it learns</span><span>Basket</span></span></div>
      <p className="absolute left-[4cqw] top-[24cqh] text-[8.2cqw] font-bold leading-[.9] tracking-[-.04em] [font-stretch:125%]">Keep the<br />last light.</p>
      <div className="absolute bottom-[8cqh] left-[4cqw] flex items-center gap-[2cqw]"><span className="rounded-full bg-[#fff1e2] px-[2.6cqw] py-[1.3cqw] text-[1.8cqw] font-semibold text-[#7c2413]">Order yours</span><span className="text-[1.7cqw]">Sets every evening at dusk</span></div>
    </Box>
  );
}
export function Article() {
  return (
    <Box className="bg-[#f4ece2] text-[#2a1712]">
      <div className="absolute inset-x-[8cqw] top-[5cqh]">
        <p className="text-[2.6cqw] font-medium text-[#a34528]">Design</p>
        <p className="mt-[1.5cqh] text-[8.4cqw] font-bold leading-[.95] tracking-[-.035em] [font-stretch:118%]">Why we taught a lamp to miss the sun</p>
        <div className="relative mt-[3cqh] h-[27cqh] overflow-hidden rounded-[1.6cqw]"><Image src="/media/lamp.jpg" alt="" fill sizes="40vw" className="object-cover" /></div>
        <div className="mt-[3cqh] columns-2 gap-[4cqw] text-[2.75cqw] leading-[1.45]">
          <p><span className="float-left mr-[1cqw] text-[9.5cqw] font-bold leading-[.82]">M</span>ost lamps know two things: on and off. Ours has a third. At dusk it looks at the sky outside your window, and when the day is gone it plays the colours back, slowly, for as long as you stay in the room.</p>
          <p className="mt-[1.5cqh]">The first version was too accurate. A real sunset is over before dinner. So we let it linger, the way you would if you could.</p>
        </div>
      </div>
    </Box>
  );
}
const steps = [["Film", 12, 22], ["Reel", 12, 50], ["Article", 12, 78], ["Check", 41, 50], ["Schedule", 66, 50], ["Website", 89, 20], ["Social", 89, 40], ["Email", 89, 60], ["Report", 89, 80]] as const;
const wires = [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [4, 7], [4, 8]];
export function Flow() {
  return (
    <Box className="bg-[linear-gradient(150deg,#1d2f7a,#120e33)]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {wires.map(([a, b]) => { const [, x1, y1] = steps[a], [, x2, y2] = steps[b], m = (x1 + x2) / 2; const d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; return <g key={`${a}${b}`} fill="none" vectorEffect="non-scaling-stroke"><path d={d} stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /><path className="flow-run" d={d} stroke="#ffb48a" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray=".12 1" vectorEffect="non-scaling-stroke" /></g>; })}
      </svg>
      {steps.map(([n, x, y], i) => <span key={n} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-[2.2cqw] py-[1.1cqw] text-[2.1cqw] font-semibold" style={{ left: `${x}%`, top: `${y}%`, background: i === 3 ? "#ff3d9a" : i === 4 ? "#f5f5f7" : "#2f46a8", color: i === 3 || i === 4 ? "#08090d" : "#fff" }}>{i === 3 ? "You approve" : n}</span>)}
    </Box>
  );
}
export const outputs = [
  { key: "ad", label: "Ad", title: "A cinematic advertisement", note: "Wide, slow and nearly silent. The light does the talking.", ratio: 2.39, C: Ad },
  { key: "product", label: "Product image", title: "A product image", note: "Same lamp, daylight mood, ready for a shop page.", ratio: 0.8, C: Product },
  { key: "reel", label: "Reel", title: "A social media reel", note: "Recut for a thumb: vertical, captioned, twelve seconds.", ratio: 9 / 16, C: Reel },
  { key: "site", label: "Website", title: "A website", note: "One page, one promise, one button.", ratio: 1.6, C: Site },
  { key: "article", label: "Article", title: "A written article", note: "The story behind the object, in the brand's own voice.", ratio: 0.78, C: Article },
  { key: "flow", label: "Workflow", title: "An automated marketing workflow", note: "It publishes everything on time. You only say yes.", ratio: 1.7, C: Flow },
] as const;
