"use client";

import { useRef } from "react";
import { OutsidePlay } from "@/components/fx/OutsidePlay";
import type { SlideProps } from "@/content/types";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

export function Noticed({ active, paused, content }: SlideProps) {
  const refs = useRef<Array<HTMLDivElement | null>>([]);
  const lines = content.slides.noticed.filter((line) => line.text);

  useSlideTimeline(active, paused, (timeline, reduced) => {
    const nodes = refs.current.filter((node): node is HTMLDivElement => Boolean(node));
    if (!nodes.length) return;
    nodes.forEach((node, index) => {
      const at = index * 3.4;
      if (index > 0) {
        timeline.to(nodes[index - 1], { opacity: 0, y: reduced ? 0 : -10, duration: reduced ? 0.01 : 0.4, ease: "power3.out" }, at);
      }
      timeline.fromTo(
        node,
        { opacity: 0, y: reduced ? 0 : 16 },
        { opacity: 1, y: 0, duration: reduced ? 0.01 : 0.7, ease: "power3.out" },
        index === 0 ? 0 : "<",
      );
    });
  });

  return (
    <div className="slide-body noticed-stage">
      <OutsidePlay active={active} paused={paused} kind="twinkle" />
      <p className="award-setup">{content.slides.noticedTitle}</p>
      <div className="noticed-frame">
        {lines.map((line, index) => (
          <div
            key={`${line.from}-${index}`}
            ref={(node) => { refs.current[index] = node; }}
            className="noticed-card"
          >
            <div className="noticed-by">
              <span className="noticed-avatar" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24">
                  <circle cx="12" cy="9" r="3.2" fill="currentColor" />
                  <path d="M5.8 19.2c1-3 3.2-4.5 6.2-4.5s5.2 1.5 6.2 4.5" fill="currentColor" />
                </svg>
              </span>
              <span className="noticed-name">{line.from}</span>
            </div>
            <p className="noticed-line">{line.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
