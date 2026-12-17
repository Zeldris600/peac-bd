"use client";

import { useState } from "react";
import { getMedia } from "@/content/media";
import { useAudio } from "@/hooks/useAudio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PlayCue } from "@/components/ui/PlayCue";

const MARKS = ["✦", "♥", "✦", "♥", "✦", "♥", "✦"];

export function TapToBegin({ onBegin }: { onBegin: () => void }) {
  const audio = useAudio();
  const reduced = useReducedMotion();
  const tracks = getMedia().audio.story;
  const [playing, setPlaying] = useState(false);

  function playBed() {
    audio.crossfadeToStory(tracks);
    setPlaying(true);
  }

  return (
    <div className={reduced ? "slide-body begin-slide" : "slide-body begin-slide is-live"}>
      <div className="begin-petals" aria-hidden="true">
        {MARKS.map((mark, index) => (
          <span key={index} className="begin-petal" style={{ ["--i" as string]: index }}>{mark}</span>
        ))}
      </div>
      <div className="begin-copy">
        <h1 className="display tilia begin-name">Tilia</h1>
        <p className="kicker">Her year, wrapped.</p>
      </div>
      <button
        type="button"
        className="begin"
        onClick={() => {
          playBed();
          onBegin();
        }}
      >
        <span className="begin-ring" aria-hidden="true" />
        <span className="begin-ring is-late" aria-hidden="true" />
        Tap to begin
      </button>
      {playing ? <p className="begin-sound">{audio.nowPlaying || "Playing"}</p> : <PlayCue onPlay={playBed} />}
    </div>
  );
}
