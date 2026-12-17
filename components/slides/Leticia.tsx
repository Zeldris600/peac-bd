"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ManifestImage, SlideProps } from "@/content/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSlideTimeline } from "@/hooks/useSlideTimeline";

const HOLD_MS = 5200;

function isVideo(photo: ManifestImage) {
  return photo.kind === "video" || /\.(mp4|mov|webm|m4v)$/i.test(photo.src);
}

function place(index: number, current: number, count: number) {
  if (count < 2) return "is-front";
  if (index === current) return "is-front";
  if (index === (current + 1) % count) return "is-back";
  return "is-wait";
}

export function Leticia({ active, paused, media }: SlideProps) {
  const reduced = useReducedMotion();
  const nameRef = useRef<HTMLDivElement>(null);
  const shots = [
    ...media.photos.leticia,
    ...media.photos.moments.filter((photo) => /leticia/i.test(photo.src)),
  ];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || paused || reduced || shots.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % shots.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [active, paused, reduced, shots.length]);

  useSlideTimeline(active, paused, (timeline, motionReduced) => {
    const name = nameRef.current;
    if (!name || motionReduced) return;
    timeline.from(name, { y: 16, opacity: 0, duration: 0.8, ease: "power3.out" });
  });

  if (!shots.length) return null;

  return (
    <div className="slide-body leticia-slide">
      <div className="leticia-stage">
        {shots.map((photo, photoIndex) => (
          <figure key={photo.src} className={`leticia-print ${place(photoIndex, index, shots.length)}`}>
            <LeticiaFrame photo={photo} active={active} paused={paused} eager={photoIndex === index || photoIndex === (index + 1) % shots.length} />
          </figure>
        ))}
      </div>
      <div ref={nameRef} className="leticia-copy">
        <h2>Leticia</h2>
        <p>Her best friend.</p>
      </div>
    </div>
  );
}

function LeticiaFrame({ photo, active, paused, eager }: { photo: ManifestImage; active: boolean; paused: boolean; eager: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active && !paused) void video.play().catch(() => undefined);
    else video.pause();
  }, [active, paused]);

  if (isVideo(photo)) {
    return <video ref={videoRef} className="leticia-still" src={photo.src} muted loop playsInline />;
  }

  return <Image src={photo.src} alt="" fill sizes="480px" priority={eager} className="leticia-still" />;
}
