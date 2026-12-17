"use client";

import { useEffect, useRef, useState } from "react";
import type { ManifestImage, SlideProps } from "@/content/types";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

function place(index: number, current: number, count: number) {
  if (count < 2) return "is-front";
  if (index === current) return "is-front";
  if (index === (current + 1) % count) return "is-back";
  return "is-wait";
}

export function Hair({ active, paused, media }: SlideProps) {
  const nameRef = useRef<HTMLDivElement>(null);
  const clips = media.photos.hair ?? [];
  const [index, setIndex] = useState(0);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const name = nameRef.current;
    if (!name || motionReduced) return;
    timeline.from(name, { y: 16, opacity: 0, duration: 0.8, ease: "power3.out" });
  });

  if (!clips.length) return null;

  return (
    <div className="slide-body leticia-slide">
      <div className="leticia-stage">
        {clips.map((clip, clipIndex) => {
          const role = place(clipIndex, index, clips.length);
          return (
            <figure key={clip.src} className={`leticia-print is-her ${role}`}>
              <HairFrame
                clip={clip}
                play={active && !paused && role === "is-front"}
                onEnded={() => setIndex((current) => Math.min(current + 1, clips.length - 1))}
              />
            </figure>
          );
        })}
      </div>
      <div ref={nameRef} className="leticia-copy is-her-copy">
        <h2>The bonnet won.</h2>
        <p>On the days her hair clocked out first.</p>
      </div>
    </div>
  );
}

function HairFrame({ clip, play, onEnded }: { clip: ManifestImage; play: boolean; onEnded: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (play) {
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [play, clip.src]);

  return (
    <video
      ref={videoRef}
      className="leticia-still"
      src={clip.src}
      muted
      playsInline
      onEnded={() => {
        if (play) onEnded();
      }}
    />
  );
}
