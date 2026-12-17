"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { Countdown } from "@/components/Countdown";
import { TapToBegin } from "@/components/TapToBegin";
import { Phone } from "@/components/ui/Phone";
import { AudioProvider } from "@/hooks/useAudio";

type Phase = "countdown" | "tap" | "story";

export function Gate({ preview }: { preview: boolean }) {
  const [phase, setPhase] = useState<Phase>(preview ? "tap" : "countdown");
  const [StoryView, setStoryView] = useState<ComponentType | null>(null);

  useEffect(() => {
    document.documentElement.dataset.ready = "1";
  }, []);

  function openStory() {
    void import("@/components/Story").then((mod) => {
      setStoryView(() => mod.default);
      setPhase("story");
    });
  }

  return (
    <AudioProvider>
      <Phone>
        {phase === "countdown" ? <Countdown onDone={() => setPhase("tap")} /> : null}
        {phase === "tap" ? <TapToBegin onBegin={openStory} /> : null}
        {phase === "story" && StoryView ? <StoryView /> : null}
      </Phone>
    </AudioProvider>
  );
}
