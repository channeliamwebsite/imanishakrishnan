"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Vertical timeline list with a scroll-linked progress line: a faint track runs the full height and
 * a burgundy line fills it as the list scrolls through the viewport. The fill is decorative; with
 * reduced motion or without JavaScript it is drawn in full ([data-reveal] rules in globals.css).
 * Children are the <li> entries; their markers sit on the line at `left: 0`.
 */
export function ScrollTimeline({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  return (
    <ol ref={ref} className={cn("relative", className)}>
      <span aria-hidden className="absolute bottom-0 left-0 top-1 w-px bg-border" />
      <motion.span
        aria-hidden
        data-reveal=""
        className="absolute bottom-0 left-0 top-1 w-px origin-top bg-burgundy"
        style={reduce ? undefined : { scaleY }}
      />
      {children}
    </ol>
  );
}
