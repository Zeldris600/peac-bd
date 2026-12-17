import raw from "./manifest.json";
import type { MediaManifest } from "./types";

const fallbackTop = [null, null, null, null, null] as MediaManifest["audio"]["songs"]["top"];

let cached: MediaManifest | null = null;

export function getMedia(): MediaManifest {
  if (cached) return cached;
  const data = raw as Partial<MediaManifest>;
  const top = data.audio?.songs?.top;
  cached = {
    audio: {
      countdown: data.audio?.countdown ?? [],
      story: data.audio?.story ?? [],
      songs: {
        top: top && top.length === 5 ? top : fallbackTop,
        ours: data.audio?.songs?.ours ?? null,
      },
    },
    photos: {
      top5: data.photos?.top5 ?? [],
      moments: data.photos?.moments ?? [],
      leticia: data.photos?.leticia ?? [],
      hair: data.photos?.hair ?? [],
      food: data.photos?.food ?? [],
      her: data.photos?.her ?? [],
      fromFriends: data.photos?.fromFriends ?? [],
      hero: data.photos?.hero ?? null,
    },
    wishes: data.wishes ?? [],
    avatars: data.avatars ?? [],
    video: {
      countdown: data.video?.countdown ?? null,
    },
  };
  return cached;
}
