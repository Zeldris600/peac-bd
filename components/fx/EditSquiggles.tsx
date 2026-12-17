"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap } from "@/lib/gsap";

function useIsBrowser() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function wave(x1: number, y: number, x2: number, amp: number) {
  const mid = (x1 + x2) / 2;
  const q = (x2 - x1) / 4;
  return `M ${x1} ${y} C ${x1 + q} ${y - amp}, ${mid - q} ${y + amp}, ${mid} ${y} S ${x2 - q} ${y - amp * 0.7}, ${x2} ${y + amp * 0.3}`;
}

function circle(cx: number, cy: number, r: number) {
  const k = 0.552;
  return [
    `M ${cx - r} ${cy}`,
    `C ${cx - r} ${cy - r * k}, ${cx - r * k} ${cy - r}, ${cx} ${cy - r}`,
    `C ${cx + r * k} ${cy - r}, ${cx + r} ${cy - r * k}, ${cx + r} ${cy}`,
    `C ${cx + r} ${cy + r * k}, ${cx + r * k} ${cy + r}, ${cx} ${cy + r}`,
    `C ${cx - r * k} ${cy + r}, ${cx - r} ${cy + r * k}, ${cx - r} ${cy}`,
  ].join(" ");
}

export function EditSquiggles({ active, paused }: { active: boolean; paused: boolean }) {
  const ready = useIsBrowser();
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!active || reduced || !ready) return;
    const svg = svgRef.current;
    const phone = document.querySelector(".phone");
    if (!svg || !phone) return;
    const paths = [...svg.querySelectorAll("path")];
    const [top, ring, bottom, arrow] = paths;
    if (!top || !ring || !bottom || !arrow) return;

    const place = () => {
      const rect = phone.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
      const clamp = (value: number, max: number) => Math.min(max - 16, Math.max(16, value));
      const left = clamp(rect.left - 34, vw);
      const right = clamp(rect.right + 34, vw);
      const above = clamp(rect.top - 18, vh);
      const below = clamp(rect.bottom + 16, vh);
      const radius = 48;
      const cx = Math.min(rect.right, vw - radius - 8);
      const cy = Math.min(vh - radius - 8, Math.max(radius + 8, rect.top + rect.height * 0.24));
      top.setAttribute("d", wave(left, above, right, 12));
      ring.setAttribute("d", circle(cx, cy, radius));
      bottom.setAttribute("d", wave(left, below, right, 11));
      const ay = Math.min(vh - 20, rect.top + rect.height * 0.62);
      arrow.setAttribute(
        "d",
        `M ${Math.max(8, left - 6)} ${ay + 8} C ${left + 18} ${ay - 16}, ${left + 30} ${ay + 14}, ${left + 56} ${ay} L ${left + 70} ${ay - 9} M ${left + 56} ${ay} L ${left + 68} ${ay + 11}`,
      );
    };

    place();
    const timeline = gsap.timeline({ paused: true });
    timeline.fromTo(paths, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.05, stagger: 0.22, ease: "power2.inOut" });
    timelineRef.current = timeline;
    timeline.play();
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      timeline.kill();
      timelineRef.current = null;
    };
  }, [active, reduced, ready]);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    if (paused) timeline.pause();
    else timeline.play();
  }, [paused, active, ready]);

  if (!ready || !active || reduced) return null;

  return createPortal(
    <svg ref={svgRef} className="edit-squiggles" aria-hidden="true">
      <path className="squiggle" />
      <path className="squiggle squiggle-gold" />
      <path className="squiggle" />
      <path className="squiggle" />
    </svg>,
    document.body,
  );
}
