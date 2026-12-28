"use client";
import { useEffect, useRef, useState } from "react";
import { useFrameLoop } from "@/lib/hooks";

const nodes = {
  mail: [90, 90, "Inbox"], form: [70, 235, "Website"], call: [110, 375, "Phone"],
  agent: [400, 230, "Agent"],
  crm: [700, 80, "Customers"], cal: [745, 200, "Calendar"], pay: [730, 320, "Invoices"], you: [600, 415, "You"],
} as const;
type K = keyof typeof nodes;
const story: { from: K; to: K; say: string }[] = [
  { from: "form", to: "agent", say: "New enquiry from the website" },
  { from: "agent", to: "crm", say: "Known customer, history attached" },
  { from: "agent", to: "cal", say: "Two free slots found on Thursday" },
  { from: "agent", to: "you", say: "Reply drafted. Send it?" },
  { from: "you", to: "agent", say: "Approved by you" },
  { from: "agent", to: "pay", say: "Deposit invoice created" },
  { from: "mail", to: "agent", say: "New email: change of address" },
  { from: "agent", to: "crm", say: "Record updated" },
];
const curve = (a: K, b: K) => {
  const [x1, y1] = nodes[a], [x2, y2] = nodes[b], m = (x1 + x2) / 2;
  return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
};
const edges = (Object.keys(nodes) as K[]).filter((k) => k !== "agent").map((k) => [["mail", "form", "call"].includes(k) ? k : "agent", ["mail", "form", "call"].includes(k) ? "agent" : k] as [K, K]);

/** One real-looking job travelling through a network, with every step logged. */
export function NetworkVisual({ active }: { active: boolean }) {
  const [step, setStep] = useState(3);
  const drop = useRef<SVGGElement>(null), path = useRef<SVGPathElement>(null), trail = useRef<SVGPathElement>(null), clock = useRef(0);
  const s = story[step];
  useEffect(() => { clock.current = 0; }, [step, active]);
  useFrameLoop((_, dt) => {
    clock.current += dt;
    const p = Math.min(1, clock.current / 0.95), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    if (path.current && drop.current && trail.current) {
      const l = path.current.getTotalLength(), pt = path.current.getPointAtLength(l * e);
      drop.current.setAttribute("transform", `translate(${pt.x} ${pt.y}) scale(${p >= 1 ? 0 : 1})`);
      trail.current.style.strokeDasharray = `${l * 0.35} ${l * 2}`;
      trail.current.style.strokeDashoffset = `${-l * Math.max(0, e - 0.35) }`;
      trail.current.style.opacity = String(p >= 1 ? Math.max(0, 1 - (clock.current - 0.95) * 2) : 1);
    }
    if (clock.current > 1.9) setStep((n) => (n + 1) % story.length);
  }, active);
  const log = [0, 1, 2].map((i) => story[(step - i + story.length) % story.length]);
  return (
    <div className="absolute inset-0" aria-hidden>
      <svg viewBox="0 0 820 470" className="absolute inset-x-0 top-0 h-[80%] w-full">
        {edges.map(([a, b]) => <path key={a + b} d={curve(a, b)} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />)}
        <path ref={path} d={curve(s.from, s.to)} fill="none" />
        <path ref={trail} d={curve(s.from, s.to)} fill="none" stroke="#9fb8ff" strokeWidth="4" strokeLinecap="round" />
        {(Object.keys(nodes) as K[]).map((k) => {
          const [x, y, n] = nodes[k], hot = s.to === k || s.from === k, agent = k === "agent", you = k === "you";
          const w = agent ? 74 : 28 + n.length * 8.6;
          return (
            <g key={k} transform={`translate(${x} ${y})`}>
              {agent ? (
                <>
                  <circle r="86" fill="#4d7cff" opacity={hot ? 0.28 : 0.14} className="transition-opacity duration-500" />
                  <circle r="58" fill="#f5f5f7" />
                  <text textAnchor="middle" y="7" fontSize="21" fontWeight="700" fill="#08090d" style={{ fontStretch: "118%" }}>Agent</text>
                </>
              ) : (
                <g className="transition-transform duration-500 ease-settle" style={{ transform: `scale(${s.to === k ? 1.14 : 1})` }}>
                  <rect x={-w / 2} y="-22" width={w} height="44" rx="22" fill={you ? "#ff3d9a" : hot ? "#4d7cff" : "#1d2550"} className="transition-[fill] duration-500" />
                  <text textAnchor="middle" y="6" fontSize="16.5" fontWeight="600" fill={you ? "#08090d" : "#fff"}>{n}</text>
                </g>
              )}
            </g>
          );
        })}
        <g ref={drop} transform="translate(400 230) scale(0)"><circle r="11" fill="#fff" /><circle r="20" fill="#fff" opacity=".25" /></g>
      </svg>
      <ol className="absolute inset-x-[5%] bottom-[4%] text-[clamp(.85rem,1.05vw,1.1rem)]">
        {log.map((l, i) => <li key={`${step}-${i}`} className="flex items-center gap-3 py-1 font-medium" style={{ opacity: [1, 0.6, 0.35][i] }}><i className="size-2 rounded-full" style={{ background: l.to === "you" || l.from === "you" ? "#ff3d9a" : "#8fabff" }} />{l.say}</li>)}
      </ol>
    </div>
  );
}
