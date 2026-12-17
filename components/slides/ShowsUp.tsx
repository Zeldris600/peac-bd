"use client";

import { useRef } from "react";
import type { SlideProps } from "@/content/types";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

const KEPT = new Set(["aswear", "ashia"]);
const FACES = new Set(["😅", "🥺", "😂"]);

export function ShowsUp({ active, paused, content, stats }: SlideProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hello = stats.firstTextOfDay?.herPercent ?? 0;
  const voices = stats.voiceNotes?.her ?? 0;
  const words = (stats.signatureWords ?? []).filter(([word]) => KEPT.has(word));
  const named = new Set(words.map(([word]) => word));
  if (!named.has("ashia")) words.push(["ashia", 0]);
  const emoji = (stats.herTopEmoji ?? []).filter(([face]) => FACES.has(face)).slice(0, 3);

  useSlideTimeline(active, paused, (timeline, reduced) => {
    const rows = rootRef.current?.querySelectorAll("[data-trait]") ?? [];
    if (!rows.length || reduced) return;
    timeline.from(rows, { y: 22, opacity: 0, duration: 0.75, stagger: 0.28, ease: "power3.out" });
  });

  return (
    <div ref={rootRef} className="slide-body">
      <p className="award-setup">{content.slides.showsSetup}</p>
      {hello > 0 ? (
        <p data-trait="true" className="trait">
          <span className="display award-number">{hello}%</span>
          <span className="quiet">{content.slides.helloCaption}</span>
        </p>
      ) : null}
      {voices > 0 ? (
        <p data-trait="true" className="trait">
          <span className="display award-number">{voices.toLocaleString("en-US")}</span>
          <span className="quiet">{content.slides.voiceCaption}</span>
        </p>
      ) : null}
      {words.length || emoji.length ? (
        <div data-trait="true" className="trait">
          <p className="quiet">{content.slides.vocabLabel}</p>
          <p className="vocab">
            {emoji.map(([face]) => face).join(" ")}
            {words.map(([word, count]) => (
              <span key={word}>{count > 0 ? `${word} ${count}` : word}</span>
            ))}
          </p>
        </div>
      ) : null}
    </div>
  );
}
