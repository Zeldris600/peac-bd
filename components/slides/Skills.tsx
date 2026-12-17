"use client";

import { useEffect, useRef, useState } from "react";
import type { SlideProps } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

const ROLES = [
  { mark: "λ", title: "Engineering student", line: "She stays with the hard problem." },
  { mark: "{ }", title: "Full stack dev", line: "The API, and the page that uses it." },
  { mark: "♥", title: "Perfect friend", line: "She makes room, then stays." },
  { mark: "÷", title: "Maths tutor", line: "The lesson, said another way." },
];

const HOLD_MS = 2200;

export function Skills({ active, paused }: SlideProps) {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || paused || reduced) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % ROLES.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [active, paused, reduced]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const cards = listRef.current?.querySelectorAll(".role-card");
    if (!cards?.length || motionReduced) return;
    timeline.from(cards, { y: 22, opacity: 0, stagger: 0.12, duration: 0.7, ease: "power3.out" });
  });

  return (
    <div className={paused ? "slide-body role-slide is-paused" : "slide-body role-slide"}>
      <p className="award-setup">Who she is.</p>
      <div ref={listRef} className="role-list">
        {ROLES.map((role, roleIndex) => (
          <article key={role.title} className={roleIndex === index ? "role-card is-on" : "role-card"}>
            <span className="role-mark" aria-hidden="true">{role.mark}</span>
            <div>
              <h2>{role.title}</h2>
              <p>{role.line}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
