"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SlideProps } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

const INTRO_MS = 2800;
const HOLD_MS = 3400;

export function Food({ active, paused, media }: SlideProps) {
  const reduced = useReducedMotion();
  const introRef = useRef<HTMLDivElement>(null);
  const plates = media.photos.food ?? [];
  const [cursor, setCursor] = useState(-1);
  const plate = cursor >= 0 ? plates[cursor] : undefined;

  useEffect(() => {
    if (!active) return;
    setCursor(-1);
  }, [active]);

  useEffect(() => {
    if (!active || paused || cursor !== -1) return;
    const id = window.setTimeout(() => setCursor(0), reduced ? 400 : INTRO_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, cursor, reduced]);

  useEffect(() => {
    if (!active || paused || cursor < 0 || plates.length < 2) return;
    const id = window.setInterval(() => {
      setCursor((current) => (current + 1) % plates.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [active, paused, cursor, plates.length]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const intro = introRef.current;
    if (!intro || motionReduced) return;
    timeline.from(intro, { y: 18, opacity: 0, duration: 0.7, ease: "power3.out" });
  });

  if (!plates.length) return null;

  return (
    <div className="slide-body plate-slide">
      {plate ? (
        <Image key={plate.src} src={plate.src} alt="" fill sizes="480px" priority className="plate-film" />
      ) : (
        <>
          <div className="plate-shade" aria-hidden="true" />
          <div ref={introRef} className="plate-copy">
            <h2>Some interesting memories</h2>
          </div>
        </>
      )}
    </div>
  );
}
