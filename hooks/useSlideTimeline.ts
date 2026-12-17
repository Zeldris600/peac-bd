"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function useSlideTimeline(
  active: boolean,
  paused: boolean,
  build: (timeline: gsap.core.Timeline, reduced: boolean) => void | (() => void),
) {
  const reduced = useReducedMotion();
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    const timeline = timelineRef.current;
    if (!timeline || !active) return;
    if (paused) timeline.pause();
    else timeline.resume();
  }, [paused, active]);

  useGSAP(() => {
    if (!active) {
      timelineRef.current = null;
      return;
    }
    const timeline = gsap.timeline({ paused: pausedRef.current });
    const extra = build(timeline, reduced);
    timelineRef.current = timeline;
    return () => {
      extra?.();
      timeline.revert();
      timelineRef.current = null;
    };
  }, [active, reduced]);
}
