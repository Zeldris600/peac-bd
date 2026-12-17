"use client";

import { useState, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";
import { gsap } from "@/lib/gsap";

export function Award({
  active,
  paused,
  setup,
  value,
  count,
  suffix = "",
  caption,
  note,
  emphasize = "number",
  mood,
}: {
  active: boolean;
  paused: boolean;
  setup: string;
  value?: string;
  count?: number;
  suffix?: string;
  caption?: string;
  note?: ReactNode;
  emphasize?: "number" | "word" | "emoji" | "line";
  mood?: "laugh" | "glad" | "kind";
}) {
  const reducedMotion = useReducedMotion();
  const finalFigure = count != null ? `${count.toLocaleString("en-US")}${suffix}` : (value ?? "");
  const [figure, setFigure] = useState(reducedMotion || count == null ? finalFigure : `0${suffix}`);
  const setupRef = useRef<HTMLParagraphElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);

  useSlideTimeline(active, paused, (timeline, reduced) => {
    const setupEl = setupRef.current;
    const resultEl = resultRef.current;
    const noteEl = noteRef.current;
    if (!setupEl || !resultEl) return;

    const written = (amount: number) => `${Math.round(amount).toLocaleString("en-US")}${suffix}`;

    if (reduced) {
      gsap.set(setupEl, { opacity: 1, y: 0 });
      gsap.set(resultEl, { opacity: 1, y: 0 });
      if (noteEl) gsap.set(noteEl, { opacity: 1, y: 0 });
      return;
    }

    const reveal = emphasize === "emoji"
      ? { opacity: 0, scale: 0.3 }
      : emphasize === "line"
        ? { opacity: 0, x: 36 }
        : emphasize === "word"
          ? { opacity: 0, scale: 0.78, y: 18 }
          : { opacity: 0, y: 28 };
    gsap.set(resultEl, reveal);
    if (noteEl) gsap.set(noteEl, { opacity: 0, y: 16 });
    timeline.from(setupEl, { opacity: 0, y: 18, duration: 0.9, ease: "power3.out" });
    timeline.to(setupEl, { duration: 1.2 });
    timeline.to(setupEl, { y: -4, duration: 0.55, ease: "power3.out" });
    timeline.to(resultEl, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      duration: emphasize === "line" ? 0.85 : 0.95,
      ease: emphasize === "emoji" || emphasize === "word" ? "back.out(1.7)" : "expo.out",
    }, "<");
    if (count != null) {
      const state = { n: 0 };
      timeline.to(state, {
        n: count,
        duration: 1.15,
        ease: "power3.out",
        onUpdate: () => {
          setFigure(written(state.n));
        },
      }, "<");
    }
    if (noteEl) timeline.to(noteEl, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.15");
  });

  return (
    <div className={["slide-body award", mood ? `is-${mood}` : "", paused ? "is-paused" : ""].filter(Boolean).join(" ")}>
      <p ref={setupRef} className="award-setup">{setup}</p>
      <div ref={resultRef} className="award-result">
        <p className={`display award-${emphasize}`}>{figure}</p>
        {caption ? <p className="quiet award-caption">{caption}</p> : null}
      </div>
      {note ? <div ref={noteRef} className="award-note">{note}</div> : null}
    </div>
  );
}
