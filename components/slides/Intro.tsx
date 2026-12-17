"use client";

import { useState } from "react";
import { fill } from "@/content/load";
import type { SlideProps } from "@/content/types";
import { UnicornWalk } from "@/components/fx/UnicornWalk";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

export function Intro({ active, paused, content }: SlideProps) {
  const reducedMotion = useReducedMotion();
  const lines = content.slides.introLines.map((line) => fill(line));
  const [log, setLog] = useState(reducedMotion ? lines.join("\n") : "");

  useSlideTimeline(active, paused, (timeline, reduced) => {
    if (reduced) return;
    const shown: string[] = [];
    for (const line of lines) {
      const state = { i: 0 };
      timeline.to(state, {
        i: line.length,
        duration: Math.max(0.35, line.length / 42),
        ease: "none",
        onStart: () => {
          shown.push("");
        },
        onUpdate: () => {
          shown[shown.length - 1] = line.slice(0, Math.round(state.i));
          setLog(shown.join("\n"));
        },
      });
    }
  });

  return (
    <div className="slide-body intro-card">
      <UnicornWalk active={active} paused={paused} />
      <h1 className="display">
        <span className="tilia">Tilia</span> Wrapped 2026
      </h1>
      <p className="kicker">{content.slides.introSubtitle}</p>
      <pre className="terminal">{log}</pre>
    </div>
  );
}
