"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { OutsidePlay } from "@/components/fx/OutsidePlay";
import type { ManifestImage, SlideProps } from "@/content/types";

const TAIL_MS = 2000;

function isVideo(photo: ManifestImage) {
  return photo.kind === "video" || /\.(mp4|mov|webm|m4v)$/i.test(photo.src);
}

export function Moments({ active, paused, media, onAdvance }: SlideProps) {
  const photos = media.photos.moments.filter((photo) => !/leticia/i.test(photo.src));
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(false);
  const advanceRef = useRef(onAdvance);
  const moved = useRef(false);
  const photo = photos[index];
  const last = index >= photos.length - 1;

  advanceRef.current = onAdvance;

  useEffect(() => {
    if (!active) {
      moved.current = false;
      setSettled(false);
      setIndex(0);
    }
  }, [active]);

  useEffect(() => {
    if (!active || paused || !settled || moved.current) return;
    const id = window.setTimeout(() => {
      moved.current = true;
      advanceRef.current?.();
    }, TAIL_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, settled]);

  useEffect(() => {
    if (!active || paused || !photo || isVideo(photo)) return;
    const id = window.setTimeout(() => {
      if (last) {
        if (moved.current) return;
        moved.current = true;
        advanceRef.current?.();
        return;
      }
      setIndex((current) => current + 1);
    }, TAIL_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, photo, last]);

  function finishClip() {
    if (!active || paused || moved.current || settled) return;
    if (!last) {
      setIndex((current) => current + 1);
      return;
    }
    setSettled(true);
  }

  if (!photo) return null;

  return (
    <div className="slide-body moment-fill">
      <OutsidePlay active={active} paused={paused} kind="gleam" />
      <MomentPhoto
        key={photo.src}
        photo={photo}
        priority={index === 0}
        active={active}
        paused={paused}
        onDone={finishClip}
      />
    </div>
  );
}

function MomentPhoto({
  photo,
  priority,
  active,
  paused,
  onDone,
}: {
  photo: ManifestImage;
  priority: boolean;
  active: boolean;
  paused: boolean;
  onDone: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active && !paused) {
      void video.play().catch(() => doneRef.current());
    } else {
      video.pause();
    }
  }, [active, paused]);

  if (isVideo(photo)) {
    return (
      <video
        ref={videoRef}
        className="moment-photo"
        src={photo.src}
        muted
        playsInline
        onEnded={() => doneRef.current()}
      />
    );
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
