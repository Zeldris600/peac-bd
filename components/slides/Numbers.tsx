"use client";

import { useState } from "react";
import type { SlideProps } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

export function Numbers({ active, paused, content }: SlideProps) {
  const reducedMotion = useReducedMotion();
  const entries = content.byTheNumbers.filter((item) => item.label.trim() && item.value > 0);
  const [figures, setFigures] = useState(() => entries.map((item) => (reducedMotion ? item.value : 0)));

  useSlideTimeline(active, paused, (timeline, reduced) => {
    if (!entries.length || reduced) return;
    entries.forEach((item, index) => {
      const state = { n: 0 };
      timeline.to(state, {
        n: item.value,
        duration: 1.2,
        ease: "power3.out",
        onUpdate: () => {
          setFigures((current) => {
            const next = [...current];
            next[index] = Math.round(state.n);
            return next;
          });
        },
      }, index === 0 ? 0.2 : "<0.15");
    });
  });

  if (!entries.length) return null;

  return (
    <div className="slide-body">
      <p className="award-setup">By the numbers.</p>
      <div className="number-grid">
        {entries.map((item, index) => (
          <p key={item.label} className="number-stat">
            <span className="display award-number">{(figures[index] ?? 0).toLocaleString("en-US")}{item.suffix ?? ""}</span>
            <span className="quiet">{item.label}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
