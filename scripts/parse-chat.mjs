import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const STOP = new Set(
  `a an the and or but if then else of to for from in on at by with as is are was were be been being it this that these those i you he she we they me him her them my your our their not no nor so too very just about into over after before than can will would should could did do does done have has had about what when where who whom which why how all any some such only own same than too very s t don now ll re ve d m o y`.split(
    /\s+/,
  ),
);

const MEDIA =
  /<(?:media|image|video|audio|sticker|gif|document) omitted>|\b(?:image|video|audio|sticker|gif|document|contact card) omitted|\bthis message was deleted\b|\byou deleted this message\b/i;

function args(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      flags[token.slice(2)] = argv[i + 1] ?? "";
      i += 1;
    } else positional.push(token);
  }
  return { file: positional[0], me: flags.me ?? "", her: flags.her ?? "", out: flags.out ?? "" };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function iso(day, month, year) {
  const y = Number(year) < 100 ? 2000 + Number(year) : Number(year);
  return `${y}-${pad(month)}-${pad(day)}`;
}

function header(line) {
  const android =
    /^(\d{1,2})\/(\d{1,2})\/(\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[APap][Mm])?)\s+-\s+([\s\S]*)$/;
  const ios =
    /^\[(\d{1,2})\/(\d{1,2})\/(\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[APap][Mm])?)\]\s+([\s\S]*)$/;
  const match = line.match(android) ?? line.match(ios);
  if (!match) return null;
  return { date: iso(match[1], match[2], match[3]), rest: match[5] };
}

function senderOf(rest, me, her) {
  const match = rest.match(/^([^:]+):\s([\s\S]*)$/);
  if (!match) return null;
  const name = match[1].trim();
  const text = match[2];
  const key = name.toLowerCase();
  const who = key === me.toLowerCase() ? "me" : key === her.toLowerCase() ? "her" : name;
  return { who, text };
}

function emojiCounts(text) {
  const counts = new Map();
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  for (const { segment } of segmenter.segment(text)) {
    if (!/\p{Extended_Pictographic}/u.test(segment)) continue;
    counts.set(segment, (counts.get(segment) ?? 0) + 1);
  }
  return counts;
}

function topEmoji(counts) {
  let best = "";
  let score = 0;
  for (const [emoji, count] of counts) {
    if (count > score) {
      best = emoji;
      score = count;
    }
  }
  return best;
}

function topWords(text) {
  const counts = new Map();
  for (const raw of text.toLowerCase().split(/[^a-z']+/)) {
    const word = raw.replace(/^'+|'+$/g, "");
    if (word.length < 2 || STOP.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));
}

function streak(days) {
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const day of sorted) {
    if (!prev) run = 1;
    else {
      const gap = (new Date(`${day}T00:00:00Z`) - new Date(`${prev}T00:00:00Z`)) / 86_400_000;
      run = gap === 1 ? run + 1 : 1;
    }
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

const { file, me, her, out } = args(process.argv.slice(2));
if (!file || !me || !her || !out) {
  console.error('usage: node scripts/parse-chat.mjs <whatsapp-export.txt> --me "<my name>" --her "<her name>" --out <stats.json>');
  process.exit(1);
}

const raw = (await readFile(file, "utf8")).replace(/^\uFEFF/, "");
const messages = [];
for (const line of raw.split(/\r?\n/)) {
  const parsed = header(line);
  if (!parsed) {
    if (messages.length && line.trim()) messages[messages.length - 1].text += `\n${line}`;
    continue;
  }
  const sent = senderOf(parsed.rest, me, her);
  if (!sent) continue;
  if (!sent.text.trim() || MEDIA.test(sent.text)) continue;
  messages.push({ date: parsed.date, who: sent.who, text: sent.text });
}

const perSender = { me: 0, her: 0 };
const messagesPerDay = {};
const firstWho = {};
let herText = "";
for (const message of messages) {
  if (message.who === "me" || message.who === "her") perSender[message.who] += 1;
  messagesPerDay[message.date] = (messagesPerDay[message.date] ?? 0) + 1;
  if (!firstWho[message.date] && (message.who === "me" || message.who === "her")) {
    firstWho[message.date] = message.who;
  }
  if (message.who === "her") herText += `\n${message.text}`;
}

const firstCounts = { me: 0, her: 0 };
for (const who of Object.values(firstWho)) firstCounts[who] += 1;
const firstDays = firstCounts.me + firstCounts.her;
const percent = (count) => (firstDays ? Math.round((count / firstDays) * 100) : 0);

let busiestDay = { date: "", count: 0 };
for (const [date, count] of Object.entries(messagesPerDay)) {
  if (count > busiestDay.count) busiestDay = { date, count };
}

const output = {
  totalMessages: messages.length,
  perSender,
  firstTextBy: {
    me: firstCounts.me,
    her: firstCounts.her,
    mePercent: percent(firstCounts.me),
    herPercent: percent(firstCounts.her),
  },
  messagesPerDay,
  longestStreakDays: streak(Object.keys(messagesPerDay)),
  busiestDay,
  herTopEmoji: topEmoji(emojiCounts(herText)),
  herTopWords: topWords(herText),
  firstMessageDate: messages[0]?.date ?? "",
};

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(output, null, 2)}\n`);
console.log(`wrote aggregates to ${out}`);
