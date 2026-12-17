"use client";

import { Howl, Howler } from "howler";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Track } from "@/content/types";

type AudioApi = {
  muted: boolean;
  nowPlaying: string;
  toggleMute: () => void;
  startCountdown: (tracks: Track[]) => void;
  crossfadeToStory: (tracks: Track[]) => void;
  playClip: (src: string, onEnd?: () => void) => void;
  pauseClip: () => void;
  resumeClip: () => void;
  stopClip: () => void;
  setHeld: (held: boolean) => void;
  swell: (volume: number) => void;
  duckBed: (on: boolean) => void;
  setBedPaused: (paused: boolean) => void;
};

const AudioContext = createContext<AudioApi | null>(null);

const COUNTDOWN_VOLUME = 0.85;
const STORY_VOLUME = 0.25;
const DUCK_VOLUME = 0.08;
const CROSSFADE_MS = 1500;

class Deck {
  tracks: Track[] = [];
  index = 0;
  howl: Howl | null = null;
  volume = STORY_VOLUME;
  stopped = true;
  failures = 0;
  onTitle: (title: string) => void = () => {};

  play(tracks: Track[], volume: number) {
    this.stop();
    this.tracks = tracks;
    this.volume = volume;
    this.index = 0;
    this.failures = 0;
    this.stopped = tracks.length === 0;
    if (!this.stopped) this.playCurrent();
  }

  private playCurrent() {
    if (this.stopped || this.tracks.length === 0) return;
    const track = this.tracks[this.index % this.tracks.length];
    if (!track) return;
    this.onTitle(track.title);
    const howl = new Howl({
      src: [track.src],
      html5: true,
      volume: this.volume,
      onend: () => {
        if (this.howl !== howl || this.stopped) return;
        this.failures = 0;
        this.index += 1;
        this.playCurrent();
      },
      onloaderror: () => {
        if (this.howl !== howl || this.stopped) return;
        this.failures += 1;
        if (this.failures >= this.tracks.length) {
          this.stop();
          return;
        }
        this.index += 1;
        this.playCurrent();
      },
    });
    this.howl = howl;
    howl.play();
  }

  fadeTo(volume: number, ms: number) {
    this.volume = volume;
    if (!this.howl) return;
    this.howl.fade(this.howl.volume(), volume, ms);
  }

  pause() {
    this.howl?.pause();
  }

  resume() {
    if (this.stopped || !this.howl || this.howl.playing()) return;
    this.howl.play();
  }

  stop() {
    this.stopped = true;
    this.howl?.stop();
    this.howl?.unload();
    this.howl = null;
  }
}

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const countdown = useRef(new Deck());
  const story = useRef(new Deck());
  const clip = useRef<Howl | null>(null);
  const clipSrc = useRef<string | null>(null);
  const clipEnd = useRef<(() => void) | null>(null);
  const bedVolume = useRef(STORY_VOLUME);
  const held = useRef(false);
  const bedPaused = useRef(false);
  const [muted, setMuted] = useState(false);
  const [nowPlaying, setNowPlaying] = useState("");

  const publish = useCallback((title: string) => setNowPlaying(title), []);
  useEffect(() => {
    countdown.current.onTitle = publish;
    story.current.onTitle = publish;
  }, [publish]);

  const stopClip = useCallback(() => {
    clipEnd.current = null;
    clip.current?.stop();
    clip.current?.unload();
    clip.current = null;
    clipSrc.current = null;
    if (!held.current) story.current.fadeTo(bedVolume.current, 400);
  }, []);

  const api = useMemo<AudioApi>(() => {
    return {
      muted,
      nowPlaying,
      toggleMute: () => {
        setMuted((value) => {
          Howler.mute(!value);
          return !value;
        });
      },
      startCountdown: (tracks) => {
        if (!countdown.current.stopped && countdown.current.howl) return;
        countdown.current.play(tracks, COUNTDOWN_VOLUME);
      },
      crossfadeToStory: (tracks) => {
        const deck = story.current;
        if (tracks.length) {
          if (deck.stopped || !deck.howl) {
            deck.play(tracks, 0);
            deck.fadeTo(bedVolume.current, CROSSFADE_MS);
          } else if (!held.current && !deck.howl.playing()) {
            deck.resume();
            deck.fadeTo(bedVolume.current, CROSSFADE_MS);
          }
        }
        if (countdown.current.howl) {
          countdown.current.fadeTo(0, CROSSFADE_MS);
          window.setTimeout(() => countdown.current.stop(), CROSSFADE_MS);
        }
      },
      playClip: (src, onEnd) => {
        if (clipSrc.current === src) {
          stopClip();
          return;
        }
        stopClip();
        clipEnd.current = onEnd ?? null;
        story.current.fadeTo(DUCK_VOLUME, 300);
        const howl = new Howl({
          src: [src],
          html5: true,
          volume: 1,
          onend: () => {
            const done = clipEnd.current;
            stopClip();
            done?.();
          },
          onloaderror: () => stopClip(),
        });
        clip.current = howl;
        clipSrc.current = src;
        howl.play();
      },
      pauseClip: () => {
        clip.current?.pause();
      },
      resumeClip: () => {
        if (!held.current) clip.current?.play();
      },
      stopClip,
      setHeld: (next) => {
        held.current = next;
        const decks = [countdown.current, story.current];
        if (next) {
          decks.forEach((deck) => deck.pause());
          clip.current?.pause();
          return;
        }
        countdown.current.resume();
        if (!bedPaused.current) story.current.resume();
        clip.current?.play();
      },
      swell: (volume) => {
        bedVolume.current = volume;
        if (!clip.current && !held.current) story.current.fadeTo(volume, 700);
      },
      duckBed: (on) => {
        if (clip.current || bedPaused.current || held.current) return;
        story.current.fadeTo(on ? DUCK_VOLUME : bedVolume.current, 300);
      },
      setBedPaused: (paused) => {
        bedPaused.current = paused;
        if (paused || held.current) {
          story.current.pause();
          return;
        }
        story.current.resume();
      },
    };
  }, [muted, nowPlaying, stopClip]);

  return <AudioContext.Provider value={api}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const audio = useContext(AudioContext);
  if (!audio) throw new Error("Audio is only available inside the story shell.");
  return audio;
}
