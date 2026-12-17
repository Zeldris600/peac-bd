export type Track = { src: string; title: string };

export type SongClip = { index: number; src: string };

export type ManifestImage = { src: string; alt: string; order?: number; kind?: "image" | "video" };

export type ManifestWish = {
  nameKey: string;
  name: string;
  type: "audio" | "video";
  src: string;
};

export type ManifestAvatar = { nameKey: string; src: string };

export type MediaManifest = {
  audio: {
    countdown: Track[];
    story: Track[];
    songs: { top: Array<SongClip | null>; ours: string | null };
  };
  photos: {
    top5: ManifestImage[];
    moments: ManifestImage[];
    leticia: ManifestImage[];
    hair: ManifestImage[];
    food: ManifestImage[];
    her: ManifestImage[];
    fromFriends: ManifestImage[];
    hero: string | null;
  };
  wishes: ManifestWish[];
  avatars: ManifestAvatar[];
  video: {
    countdown: string | null;
  };
};

export type SongMeta = {
  rank: number;
  title: string;
  artist: string;
  link: string;
  art: string;
};

export type Testimonial = {
  name: string;
  relation: string;
  showName: boolean;
  quote: string;
  theme?: string;
  _dummy?: boolean;
};

export type WishContent = {
  from: string;
  relation?: string;
  caption?: string;
  _dummy?: boolean;
};

export type Achievement = {
  title: string;
  caption: string;
  date?: string;
  icon?: string;
  image?: string;
  href?: string;
};

export type NumberStat = { label: string; value: number; suffix?: string };

export type Skill = { name: string; level: number };

export type Content = {
  meta: {
    fullName: string;
    nickname: string;
    releaseAt: string;
  };
  achievements: Achievement[];
  byTheNumbers: NumberStat[];
  skills: Skill[];
  songs: {
    top5: SongMeta[];
  };
  friendsSay: {
    _dummy?: boolean;
    summaryLines: string[];
    threeWords: { word: string; count: number }[];
    testimonials: Testimonial[];
  };
  quirks: {
    _dummy?: boolean;
    catchphrase: string;
    stressedWhen: string;
    happyWhen: string;
    snackOrder: string;
    obsession2026: string;
    biographyTitle: string;
    leaderboard: { label: string; value: string }[];
  };
  highlights2026: { month: string; title: string; detail: string; from: string; _dummy?: boolean }[];
  childhood: { from: string; story: string; _dummy?: boolean };
  wishes: WishContent[];
  slides: {
    introKicker: string;
    introSubtitle: string;
    introLines: string[];
    compilingLines: string[];
    compilingSuccess: string;
    compilingTitle: string;
    showsSetup: string;
    helloCaption: string;
    voiceCaption: string;
    vocabLabel: string;
    friendsSetup: string;
    listen: string;
    screenshot: string;
    replay: string;
    nextHint: string;
    noticedTitle: string;
    noticed: { from: string; text: string }[];
    letter: string;
    closing: { greeting: string; line: string; summaryLine: string };
  };
};

export type Stats = {
  firstTextOfDay: { herPercent: number };
  voiceNotes: { her: number };
  herTopEmoji: [string, number][];
  signatureWords: [string, number][];
};

export type SongCard = SongMeta & { clip: string | null };

export type WishCard = {
  name: string;
  relation: string;
  type: "audio" | "video" | "text";
  src: string | null;
  caption: string;
};

export type SlideProps = {
  active: boolean;
  paused: boolean;
  content: Content;
  stats: Stats;
  media: MediaManifest;
  onReplay?: () => void;
  onAdvance?: () => void;
};
