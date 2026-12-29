"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Words } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { services as list } from "@/content/services";
import { site } from "@/content/site";
import { brief } from "@/content/studio";
import { contactSchema, type ContactInput } from "@/lib/contact";
import { useFrameLoop, useInView, useReducedMotion } from "@/lib/hooks";
import { serverless } from "@/lib/asset";

type Data = Required<ContactInput>;
const empty: Data = { kind: "", services: [], budget: "", timeline: "", name: "", email: "", company: "", message: "" };
const steps: { q: string; fields: (keyof Data)[] }[] = [
  { q: "What do you want to create?", fields: ["kind"] },
  { q: "Which services do you need?", fields: ["services"] },
  { q: "What is your approximate budget?", fields: ["budget"] },
  { q: "What is your timeline?", fields: ["timeline"] },
  { q: "How can we contact you?", fields: ["name", "email", "company", "message"] },
];

/** Without a server the brief opens as a ready-to-send email in the visitor's own mail app. */
function draft(d: Data) {
  const lines = [`Project: ${d.kind}`, `Services: ${d.services.join(", ")}`, `Budget: ${d.budget}`, `Timeline: ${d.timeline}`, "", `Name: ${d.name}`, `Email: ${d.email}`, ...(d.company ? [`Company: ${d.company}`] : []), ...(d.message ? ["", d.message] : [])];
  return `mailto:${site.email}?subject=${encodeURIComponent(`Project brief from ${d.name}`)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
}

/** Every answer raises the level. A finished brief fills the room. */
export function Contact() {
  const [step, setStep] = useState(0), [data, setData] = useState<Data>(empty), [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle"), [failure, setFailure] = useState("");
  const [dir, setDir] = useState(1);
  const started = useRef(0), trap = useRef<HTMLInputElement>(null), form = useRef<HTMLFormElement>(null), moved = useRef(false);
  const calm = useReducedMotion();
  const last = steps.length - 1;

  useEffect(() => {
    started.current = Date.now();
    const s = list.find((x) => x.slug === new URLSearchParams(location.search).get("service"));
    if (s) queueMicrotask(() => setData((d) => ({ ...d, services: [s.name] })));
  }, []);
  // Focus each new question as it mounts, but never on first load.
  const heading = useCallback((el: HTMLHeadingElement | null) => { if (el && moved.current) el.focus({ preventScroll: true }); }, []);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); setFailure(""); };
  const check = (i: number) => {
    const r = contactSchema.safeParse(data), out: Partial<Record<keyof Data, string>> = {};
    if (!r.success) for (const x of r.error.issues) { const k = x.path[0] as keyof Data; if (steps[i].fields.includes(k)) out[k] ??= x.message; }
    setErrors(out);
    const first = steps[i].fields.find((f) => out[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  };
  const go = (i: number) => { moved.current = true; setDir(i > step ? 1 : -1); setFailure(""); setErrors({}); setStep(i); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending" || !check(step)) return;
    if (step < last) return go(step + 1);
    if (serverless) { location.href = draft(data); moved.current = true; setStatus("done"); return; }
    setStatus("sending"); setFailure("");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, website: trap.current?.value ?? "", elapsed: Date.now() - started.current }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { moved.current = true; setStatus("done"); return; }
      if (j.fields) {
        const at = steps.findIndex((s) => s.fields.some((f) => j.fields[f]));
        if (at >= 0 && at !== step) go(at);
        setErrors(j.fields);
      }
      setFailure(j.error ?? "We could not send this just now.");
    } catch { setFailure("The connection dropped before we got it. Your answers are still here."); }
    setStatus("idle");
  };
  const reset = () => { setData(empty); setStatus("idle"); setStep(0); started.current = Date.now(); };

  const slide = calm ? {} : { initial: { opacity: 0, x: 60 * dir }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 * dir, transition: { duration: 0.14 } }, transition: { type: "spring" as const, stiffness: 170, damping: 24 } };

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-clip bg-void">
      <Liquid level={status === "done" ? 1.15 : 0.1 + (step / steps.length) * 0.62} />
      <div className="wrap relative grid min-h-[min(60rem,108svh)] gap-x-10 gap-y-12 py-24 md:grid-cols-12 md:py-32">
        <div className="flex flex-col justify-between gap-10 md:col-span-6">
          <Words id="contact-title" text={"Let's create\nsomething\nextraordinary."} className="t-display md:text-[clamp(2.4rem,4.7vw,5.6rem)]" />
          <address className="hidden not-italic md:block">
            <p className="text-paper/80">Prefer to write?</p>
            <a href={`mailto:${site.email}`} className="mt-1 inline-block text-2xl font-semibold [font-stretch:110%]"><span className="link">{site.email}</span></a>
            <ul className="mt-5 flex flex-wrap gap-x-6">{[...site.social, ...site.portfolio].map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="inline-block py-1"><span className="link">{l.label}</span></a></li>)}</ul>
          </address>
        </div>

        <div className="md:col-span-6">
          <div className="glass relative min-h-[33rem] rounded-[2rem] p-6 md:p-10">
            {status === "done" ? (
              <motion.div initial={calm ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 16 }} className="flex min-h-[28rem] flex-col items-start justify-center" role="status">
                <Image src="/media/drop.png" alt="" width={560} height={720} className="h-32 w-auto" />
                <h3 ref={heading} tabIndex={-1} className="t-title mt-7 outline-none">{serverless ? "One last press." : `We have it, ${data.name.split(" ")[0]}.`}</h3>
                {serverless
                  ? <p className="mt-3 max-w-[38ch] text-paper/85">Your brief is written up in your email app. Press send there and it reaches us. Nothing opened? <a className="link" href={draft(data)}>Open it again</a> or write to <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.</p>
                  : <p className="mt-3 max-w-[36ch] text-paper/85">Your brief is with the studio. We will read it properly and reply to {data.email}.</p>}
                <Button kind="ghost" className="mt-8" onClick={reset}>{serverless ? "Start another idea" : "Send another idea"}</Button>
              </motion.div>
            ) : (
              <form ref={form} onSubmit={submit} noValidate className="flex min-h-[28rem] flex-col">
                <div className="flex items-center gap-2" role="progressbar" aria-label="Brief progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-valuetext={`Question ${step + 1} of ${steps.length}`}>
                  {steps.map((_, i) => <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-paper/20"><i className="block h-full origin-left bg-paper transition-transform duration-700 ease-liquid" style={{ transform: `scaleX(${i <= step ? 1 : 0})` }} /></span>)}
                </div>
                <div className="relative mt-8 flex-1">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={step} {...slide}>
                      <h3 ref={heading} id="contact-q" tabIndex={-1} className="t-title outline-none">{steps[step].q}</h3>
                      <div className="mt-7">
                        {step === 0 && <Choices name="kind" options={brief.kinds} value={[data.kind]} onPick={(v) => set("kind", v)} error={errors.kind} />}
                        {step === 1 && <Choices many name="services" options={list.map((s) => s.name)} value={data.services} onPick={(v) => set("services", data.services.includes(v) ? data.services.filter((x) => x !== v) : [...data.services, v])} error={errors.services} />}
                        {step === 2 && <Choices name="budget" options={brief.budgets} value={[data.budget]} onPick={(v) => set("budget", v)} error={errors.budget} />}
                        {step === 3 && <Choices name="timeline" options={brief.timelines} value={[data.timeline]} onPick={(v) => set("timeline", v)} error={errors.timeline} />}
                        {step === 4 && (
                          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                            <Field label="Your name" name="name" error={errors.name}>{(p) => <input {...p} autoComplete="name" value={data.name} onChange={(e) => set("name", e.target.value)} />}</Field>
                            <Field label="Email" name="email" error={errors.email}>{(p) => <input {...p} type="email" inputMode="email" autoComplete="email" value={data.email} onChange={(e) => set("email", e.target.value)} />}</Field>
                            <Field wide label="Company (optional)" name="company" error={errors.company}>{(p) => <input {...p} autoComplete="organization" value={data.company} onChange={(e) => set("company", e.target.value)} />}</Field>
                            <Field wide label="The idea, in your own words (optional)" name="message" error={errors.message}>{(p) => <textarea {...p} rows={3} value={data.message} onChange={(e) => set("message", e.target.value)} />}</Field>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="absolute -left-[9999px]" aria-hidden><label>Leave this empty<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
                {failure && <p role="alert" className="mt-5 rounded-2xl bg-void/70 px-4 py-3">{failure} You can also write to <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.</p>}
                <div className="mt-8 flex items-center justify-between gap-4">
                  <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="flex min-h-11 items-center gap-2 pr-4 font-medium transition-opacity disabled:pointer-events-none disabled:opacity-0"><ArrowLeft className="size-5" />Back</button>
                  <Button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending" : step === last ? (serverless ? "Write the email" : "Send the brief") : "Continue"}</Button>
                </div>
              </form>
            )}
          </div>
          <address className="mt-10 not-italic md:hidden"><p className="text-paper/80">Prefer to write?</p><a href={`mailto:${site.email}`} className="text-xl font-semibold"><span className="link">{site.email}</span></a></address>
        </div>
      </div>
    </section>
  );
}

function Choices({ name, options, value, onPick, many, error }: { name: string; options: readonly string[]; value: string[]; onPick: (v: string) => void; many?: boolean; error?: string }) {
  return (
    <fieldset aria-labelledby="contact-q" aria-describedby={error ? `${name}-err` : undefined}>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label key={o} className="relative flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 font-medium shadow-[inset_0_0_0_1px_rgb(255_255_255/.35)] transition-[background,color,transform] duration-300 ease-settle hover:bg-paper/15 active:scale-95 has-checked:bg-paper has-checked:text-void has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-cyan">
              <input type={many ? "checkbox" : "radio"} name={name} value={o} checked={on} onChange={() => onPick(o)} aria-invalid={!!error} className="absolute inset-0 opacity-0" />
              {many && on && <Check className="size-4" strokeWidth={3} />}{o}
            </label>
          );
        })}
      </div>
      {error && <p id={`${name}-err`} role="alert" className="mt-4 font-medium text-[#ffc2dd]">{error}</p>}
    </fieldset>
  );
}

interface InputProps { id: string; name: string; className: string; "aria-invalid": boolean; "aria-describedby"?: string }
function Field({ label, name, error, wide, children }: { label: string; name: string; error?: string; wide?: boolean; children: (p: InputProps) => ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`f-${name}`} className="block font-medium text-paper/85">{label}</label>
      {children({ id: `f-${name}`, name, "aria-invalid": !!error, "aria-describedby": error ? `${name}-err` : undefined, className: "mt-1.5 block w-full resize-none rounded-2xl bg-void/45 px-4 py-3 text-lg shadow-[inset_0_0_0_1px_rgb(255_255_255/.3)] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px_#f5f5f7] aria-invalid:shadow-[inset_0_0_0_2px_#ff9ecb]" })}
      {error && <p id={`${name}-err`} role="alert" className="mt-1.5 text-[#ffc2dd]">{error}</p>}
    </div>
  );
}

function Liquid({ level }: { level: number }) {
  const box = useRef<HTMLDivElement>(null), a = useRef<SVGPathElement>(null), b = useRef<SVGPathElement>(null);
  const s = useRef({ y: 0.1, v: 0 }), near = useInView(box), calm = useReducedMotion();
  const draw = (t: number, dt: number) => {
    const st = s.current;
    st.v += ((level - st.y) * 22 - st.v * 5.2) * dt; st.y += st.v * dt;
    if (calm) st.y = level;
    const wave = (ph: number, lift: number) => {
      const amp = 1.4 + Math.min(5, Math.abs(st.v) * 14); let d = "M0 100";
      for (let x = 0; x <= 100; x += 4) d += `L${x} ${(100 - st.y * 100 - lift + Math.sin(x * 0.075 + t * 0.9 + ph) * amp + Math.sin(x * 0.031 - t * 0.6 + ph) * amp * 1.3).toFixed(2)}`;
      return d + "L100 100Z";
    };
    a.current?.setAttribute("d", wave(0, 0)); b.current?.setAttribute("d", wave(2.2, 3.5));
  };
  useFrameLoop(draw, near && !calm);
  useEffect(() => { if (calm) draw(0, 0); });
  return (
    <div ref={box} aria-hidden className="absolute inset-0">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
        <defs><linearGradient id="lq" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#3b1f8c" /><stop offset=".55" stopColor="#7a2a9a" /><stop offset="1" stopColor="#c22a78" /></linearGradient></defs>
        <path ref={b} d="M0 100V88H100V100Z" fill="#8b5cff" opacity=".28" /><path ref={a} d="M0 100V90H100V100Z" fill="url(#lq)" />
      </svg>
    </div>
  );
}
