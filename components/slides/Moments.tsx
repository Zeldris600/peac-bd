"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { OutsidePlay } from "@/components/fx/OutsidePlay";
import type { ManifestImage, SlideProps } from "@/content/types";

const HOLD_MS = 4200;

function isVideo(photo: ManifestImage) {
  return photo.kind === "video" || /\.(mp4|mov|webm|m4v)$/i.test(photo.src);
}

export function Moments({ active, paused, media }: SlideProps) {
  const photos = media.photos.moments.filter((photo) => !/chubby/i.test(photo.src));
  const [index, setIndex] = useState(0);
  const photo = photos[index];

  useEffect(() => {
    if (!active || paused || photos.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % photos.length);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [active, paused, photos.length]);

  if (!photo) return null;

  return (
    <div className="slide-body moment-fill">
      <OutsidePlay active={active} paused={paused} kind="gleam" />
      <MomentPhoto key={photo.src} photo={photo} priority={index === 0} active={active} paused={paused} />
    </div>
  );
}

function MomentPhoto({ photo, priority, active, paused }: { photo: ManifestImage; priority: boolean; active: boolean; paused: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active && !paused) void video.play().catch(() => undefined);
    else video.pause();
  }, [active, paused]);

  if (isVideo(photo)) {
    return <video ref={videoRef} className="moment-photo" src={photo.src} muted loop playsInline />;
  }

  return (
    <Image
      src={photo.src}
      alt=""
      fill
      priority={priority}
      sizes="480px"
      className="moment-photo"
    />
  );
}
