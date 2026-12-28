"use client";
import Image from "next/image";

/** The same drop at five moments. 200 x 240 box, tip at the top. */
export const OUT = "M100 14C132 66 172 104 172 150A72 72 0 0 1 28 150C28 104 68 66 100 14Z";
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const r2 = (n: number) => Math.round(n * 100) / 100;

const dots = Array.from({ length: 150 }, (_, i) => {
  // inside the drop: half-width at height v
  const v = Math.sqrt(rnd(i, 1)), y = 20 + v * 200, half = y < 150 ? 72 * Math.pow((y - 14) / 136, 0.82) : Math.sqrt(Math.max(0, 72 * 72 - (y - 150) ** 2));
  const x = 100 + (rnd(i, 2) * 2 - 1) * half, a = rnd(i, 3) * 6.283, d = 40 + rnd(i, 4) * 110;
  return { x: r2(x), y: r2(y), dx: r2(Math.cos(a) * d), dy: r2(Math.sin(a) * d), r: r2(0.8 + rnd(i, 5) * 1.9), d: Math.round(rnd(i, 6) * 500) };
});
const sketches = Array.from({ length: 11 }, (_, i) => {
  const a = r2((rnd(i, 7) - 0.5) * 34), b = r2((rnd(i, 8) - 0.5) * 26), c = r2((rnd(i, 9) - 0.5) * 22);
  return `M${100 + a} ${14 + b}C${r2(132 + b)} ${66 + c} ${r2(172 + c)} ${r2(104 - a / 2)} ${r2(172 + a / 3)} ${150 + b}S${r2(140 + c)} ${r2(224 + a / 3)} ${100 + c} ${r2(222 + b / 2)}S${r2(28 - b)} ${r2(196 + c)} ${r2(28 + a / 3)} ${150 - c}S${r2(68 - c)} ${r2(66 + b)} ${100 + a} ${14 + b}`;
});
const rings = Array.from({ length: 13 }, (_, i) => {
  const y = 26 + i * 15, half = y < 150 ? 72 * Math.pow((y - 14) / 136, 0.82) : Math.sqrt(Math.max(0, 72 * 72 - (y - 150) ** 2));
  return { y, rx: r2(half), ry: r2(half * 0.2) };
});

export function DropStage({ kind, on }: { kind: string; on: boolean }) {
  const line = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: on ? 0 : 1 } as const;
  const t = (d: number, s = 1.6) => ({ transition: `stroke-dashoffset ${s}s cubic-bezier(.4,0,.1,1) ${d}s` });
  if (kind === "launch")
    return (
      <div className="absolute inset-0 grid place-items-center transition-[transform,opacity] duration-[1400ms] ease-settle" style={{ transform: on ? "none" : "translateY(-30%) scale(.7)", opacity: on ? 1 : 0 }}>
        <span className="absolute size-[92%] rounded-full" style={{ background: "radial-gradient(closest-side, rgb(139 92 255 / .55), rgb(255 61 154 / .18) 55%, transparent)" }} />
        <Image src="/media/drop.png" alt="" width={560} height={720} sizes="30vw" className="relative h-[92%] w-auto" />
      </div>
    );
  return (
    <svg viewBox="0 0 200 240" className="absolute inset-0 size-full overflow-visible" fill="none" stroke="#f5f5f7">
      {kind === "discover" && dots.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={i % 9 ? "#f5f5f7" : "#ff3d9a"} stroke="none" style={{ transform: on ? "none" : `translate(${p.dx}px,${p.dy}px)`, opacity: on ? 0.95 : 0.25, transition: `transform 1.9s cubic-bezier(.19,1,.22,1) ${p.d}ms, opacity 1.2s ${p.d}ms` }} />)}
      {kind === "imagine" && sketches.map((d, i) => <path key={i} d={d} {...line} strokeWidth={i === 4 ? 2.2 : 0.9} stroke={i === 4 ? "#ff8a5c" : "#f5f5f7"} strokeOpacity={i === 4 ? 1 : 0.55} style={t(i * 0.09, 1.3)} />)}
      {kind === "design" && (
        <>
          <g strokeWidth=".7" strokeOpacity=".5"><path {...line} d="M100 -6V246" style={t(0)} /><path {...line} d="M4 150H196" style={t(0.1)} /><circle {...line} cx="100" cy="150" r="72" style={t(0.2)} /><circle {...line} cx="100" cy="150" r="44.5" style={t(0.3)} /><path {...line} d="M28 14H172V222H28Z" style={t(0.35)} /></g>
          <path d={OUT} {...line} strokeWidth="2.4" style={t(0.5)} />
          <g stroke="#00e5ff" strokeWidth="1.1" style={{ opacity: on ? 1 : 0, transition: "opacity .6s 1.4s" }}>
            <path d="M100 14L132 66M100 14L68 66M172 150V104M28 150V104" />
            {[[132, 66], [68, 66], [172, 104], [28, 104]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.2" fill="#08090d" />)}
            {[[100, 14], [172, 150], [28, 150]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 3.5} y={y - 3.5} width="7" height="7" fill="#00e5ff" />)}
          </g>
        </>
      )}
      {kind === "engineer" && (
        <g strokeWidth=".9">
          <path d={OUT} {...line} strokeWidth="1.8" stroke="#a88bff" style={t(0)} />
          {rings.map((r, i) => <ellipse key={r.y} {...line} cx="100" cy={r.y} rx={r.rx} ry={r.ry} stroke="#a88bff" strokeOpacity=".8" style={t(0.15 + i * 0.06, 1)} />)}
          {[0.82, 0.5, 0.14, -0.22, -0.56, -0.88].map((k, i) => <path key={k} {...line} stroke="#a88bff" strokeOpacity=".6" d={`M100 14C${100 + 32 * k} 66 ${100 + 72 * k} 104 ${100 + 72 * k} 150S${r2(100 + 40 * k)} 222 100 222`} style={t(0.5 + i * 0.07, 1.1)} />)}
        </g>
      )}
    </svg>
  );
}
