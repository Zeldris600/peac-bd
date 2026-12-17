"use client";

import { useRef, useState } from "react";
import { fill } from "@/content/load";
import type { SlideProps } from "@/content/types";
import { EditSquiggles } from "@/components/fx/EditSquiggles";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";
import { gsap } from "@/lib/gsap";

export function Compiling({ active, paused, content }: SlideProps) {
  const reducedMotion = useReducedMotion();
  const lines = content.slides.compilingLines.map((line) => fill(line));
  const [log, setLog] = useState(reducedMotion ? lines.join("\n") : "");
  const [success, setSuccess] = useState(reducedMotion ? content.slides.compilingSuccess : "");
  const [typing, setTyping] = useState(!reducedMotion);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useSlideTimeline(active, paused, (timeline, reduced) => {
    const title = titleRef.current;
    if (!title) return;
    if (reduced) {
      gsap.set(title, { opacity: 1, y: 0 });
      return;
    }
    const shown: string[] = [];
    lines.forEach((line, index) => {
      const state = { i: 0 };
      timeline.to(state, {
        i: line.length,
        duration: Math.max(0.35, line.length / 28),
        ease: "none",
        onUpdate: () => {
          shown[index] = line.slice(0, Math.round(state.i));
          setLog(shown.filter(Boolean).join("\n"));
        },
      });
    });
    const successState = { i: 0 };
    timeline.to(successState, {
      i: content.slides.compilingSuccess.length,
      duration: 0.8,
      ease: "none",
      onUpdate: () => setSuccess(content.slides.compilingSuccess.slice(0, Math.round(successState.i))),
      onComplete: () => setTyping(false),
    });
    timeline.fromTo(title, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
  });

  return (
    <div className="slide-body is-dark">
      <EditSquiggles active={active} paused={paused} />
      <p className="kicker">npm run 2026</p>
      <pre className="terminal">
        {log}
        {typing ? <span className="cursor" /> : null}
      </pre>
      <p className="gold">{success}</p>
      <h1 ref={titleRef} className="display compile-title tilia">{content.slides.compilingTitle}</h1>
    </div>
  );
}
