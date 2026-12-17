"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";

export function PlayCue({ onPlay }: { onPlay: () => void }) {
  const reduced = useReducedMotion();

  return (
    <button
      type="button"
      className={reduced ? "play-cta" : "play-cta is-live"}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onPlay}
    >
      <span className="play-ring" aria-hidden="true" />
      <span className="play-ring is-late" aria-hidden="true" />
      Tap to play
    </button>
  );
}
