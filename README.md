# For Peach

A private, mobile-first story. Before 18 December 2026 at midnight in Cameroon (`2026-12-18T00:00:00+01:00`) the link is only a countdown. After that, a tap opens the story.

Use pnpm.

```bash
pnpm install
pnpm dev
pnpm build
```

`dev` and `build` run `scripts/optimize-media.mjs`, then `scripts/build-manifest.mjs`. The manifest is `content/manifest.json`. Slides read that file for media. They do not contain filenames.

## Edit the words

All copy, the dummy questionnaire, and song titles live in `content/content.json`. Chat numbers live in `content/stats.json`. Blocks marked `"_dummy": true` are stand-ins. Replace them when the real answers arrive, and leave the slide components alone.

`?preview=1` opens the story before release. To remove that bypass, set `PREVIEW_QUERY_ENABLED` to `false` in `lib/config.ts`.

To rehearse the countdown, set `NEXT_PUBLIC_RELEASE_AT` to a time a few minutes ahead, in `.env.local`:

```bash
NEXT_PUBLIC_RELEASE_AT=2026-12-17T23:55:00+01:00
```

Delete that line before the last deploy so production uses 18 December.

## Add media

Drop files in these folders. Missing folders are fine. Do not commit chat exports.

The files in `public/` right now are a demo set so the dev story is not empty. Replace them with the real files before production.

| Folder | What it becomes |
| --- | --- |
| `public/audio/countdown/` | Playlist on the countdown, filename order (`01-`, `02-`), after the first tap |
| `public/audio/story/` | Playlist after Tap to begin, crossfaded from the countdown track |
| `public/audio/songs/` | `top1`–`top5` clips, paired with `content.json` |
| `public/photos/top5/` | Full-card photos named `1`–`5`, in that order |
| `public/photos/moments/` | More full-card photos and short clips after those, filename order, up to 30 |
| `public/photos/leticia/` | Still photos with Leticia. They get their own card, leaned together, along with any moments file whose name contains `leticia`. |
| `public/photos/hair/` | The not-a-hair-day clips. They play after a short joke, in filename order. |
| `public/photos/food/` | The plates. They follow "Madame Chop." in filename order. |
| `public/photos/her/` | Portraits of her, numbered. They replace the friends card and lean together the way Leticia's do. |
| `content/captions.json` | Captions keyed by `top5/<file>`, `moments/<file>`, and `from-friends/<file>` |
| `public/photos/from-friends/` | Photos and short muted clips. A filename starting with a friend's first name sits on their testimonial. The rest rotate in a "from your friends" strip. |
| `public/photos/cover/hero.jpg` | Optional finale background |
| `public/video-wishes/from-friends/` | One birthday wish per file: `<firstname>.mp4`, `.mov`, `.m4a`, `.mp3`, or `.opus`. Plays on tap, never with sound until then. |
| `public/wishes/` | Older wish folder. Still read if the new folder has no file for that name. |
| `public/friends/` | `<firstname>.jpg` avatars |

`content.json` also holds `achievements` (up to 5, optional `image` and `href`), `byTheNumbers` (entries with `value` 0 are hidden, and the slide skips if none remain), and `skills` (`name` plus `level` 0–100). An empty section skips its slide. Work screenshots live in `public/` and are named from the achievement, not from the moments folder.

`node scripts/make-captions.mjs` adds missing caption keys for top 5, moments, and from-friends without erasing lines you already wrote.

`pnpm dev` resizes photos to 1200px webp, strips EXIF, compresses video to 720p when ffmpeg is installed, and converts `.opus` / `.ogg` to `.m4a`. The build prints a file count per folder and warns if `public/` is over 50 MB.

A WhatsApp export can be turned into aggregates with:

```bash
node scripts/parse-chat.mjs ./raw/chat.txt --me "Your Name" --her "Her Name" --out content/stats.json
```

Keep the raw export out of the repo. The script output is aggregates only. The shipped `content/stats.json` is already trimmed to the numbers the chats slide shows.

## Deploy

From this directory, with the Vercel CLI logged in:

```bash
pnpm build
vercel --name <unguessable-name>
```

Use a project name that is not her name and not `peach`. Send only the production URL. Preview deployment URLs stay private. The site sends `noindex` and `public/robots.txt` disallows everything.
