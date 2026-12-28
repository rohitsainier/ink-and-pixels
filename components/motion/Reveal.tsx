"use client";
import { Fragment, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useInView } from "@/lib/hooks";

/** Headline whose words settle from condensed to expanded as they rise. */
export function Words({ text, as: Tag = "h2", className = "", delay = 0, id }: { text: string; as?: ElementType; className?: string; delay?: number; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  let i = 0;
  return (
    <Tag ref={ref} id={id} className={`${className} ${on ? "on" : ""}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {text.split("\n").map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {line.split(" ").map((w, k) => (
            <Fragment key={k}>
              {k > 0 && " "}
              <span className="rv-w" data-w={w} style={{ "--i": i++ } as CSSProperties}><span>{w}</span></span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </Tag>
  );
}

export function Rise({ children, className = "", delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return <Tag ref={ref} className={`rise ${on ? "on" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>{children}</Tag>;
}
