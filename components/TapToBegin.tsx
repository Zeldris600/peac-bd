"use client";

import { getMedia } from "@/content/media";
import { useAudio } from "@/hooks/useAudio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const MARKS = ["✦", "♥", "✦", "♥", "✦", "♥", "✦"];

export function TapToBegin({ onBegin }: { onBegin: () => void }) {
  const audio = useAudio();
  const reduced = useReducedMotion();
  const tracks = getMedia().audio.story;

  return (
    <div className={reduced ? "slide-body begin-slide" : "slide-body begin-slide is-live"}>
      <div className="begin-petals" aria-hidden="true">
        {MARKS.map((mark, index) => (
          <span key={index} className="begin-petal" style={{ ["--i" as string]: index }}>{mark}</span>
        ))}
      </div>
      <h1 className="display tilia begin-name">Tilia</h1>
      <p className="kicker">Her year, wrapped.</p>
      <button
        type="button"
        className="begin"
        onClick={() => {
          audio.crossfadeToStory(tracks);
          onBegin();
        }}
      >
        Tap to begin
      </button>
    </div>
  );
}
