"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/hooks";

/** Pulls its child toward the pointer on a spring. */
export function Magnetic({ children, strength = 0.28, className = "inline-block" }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer(), calm = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const spring = { stiffness: 220, damping: 16, mass: 0.5 };
  const sx = useSpring(x, spring), sy = useSpring(y, spring);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!fine || calm) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  const leave = () => { x.set(0); y.set(0); };
  return <motion.div className={className} style={{ x: sx, y: sy }} onPointerMove={move} onPointerLeave={leave}>{children}</motion.div>;
}
