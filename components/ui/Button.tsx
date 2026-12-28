"use client";
import type { ButtonHTMLAttributes, PointerEvent, ReactNode } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { TLink } from "@/components/motion/Transition";

const aim = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};
type Kind = "main" | "ghost";

export function ButtonLink({ href, kind = "main", children, className = "" }: { href: string; kind?: Kind; children: ReactNode; className?: string }) {
  return <Magnetic><TLink href={href} onPointerEnter={aim} className={`btn btn-${kind} ${className}`}>{children}</TLink></Magnetic>;
}

export function Button({ kind = "main", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind }) {
  return <Magnetic><button type="button" onPointerEnter={aim} className={`btn btn-${kind} ${className}`} {...p} /></Magnetic>;
}
