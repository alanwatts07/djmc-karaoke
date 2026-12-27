// Compares the live schedule (kara.mattcorwin.dev/api/schedule) with the
// posts logged in social/scheduled.json. Read-only; prints what needs a post.
import { readFile } from "node:fs/promises";
const BASE = process.env.BASE ?? "https://kara.mattcorwin.dev";
const log = JSON.parse(await readFile(new URL("../social/scheduled.json", import.meta.url)));
const { events } = await (await fetch(`${BASE}/api/schedule`)).json();
const live = events.filter((e) => !e.postponed).map((e) => e.date);
const postponed = new Set(events.filter((e) => e.postponed).map((e) => e.date));
const lastLogged = log.posts.map((p) => p.when.slice(0, 10)).sort().at(-1);
const storyFor = new Set(log.posts.filter((p) => p.type === "story").flatMap((p) => p.shows));
let ok = true;
for (const d of live) {
  if (d > lastLogged) continue; // beyond what we've planned so far
  if (!storyFor.has(d)) { ok = false; console.log(`NEEDS A POST: show on ${d} has no day-of story scheduled`); }
}
for (const p of log.posts) {
  for (const d of p.shows) {
    if (postponed.has(d)) continue; // card shows it struck through, that's fine
    if (!live.includes(d) && d >= new Date().toISOString().slice(0, 10)) { ok = false; console.log(`STALE: ${p.when} ${p.type} "${p.what}" shows ${d}, which is no longer on the schedule`); }
  }
}
const ahead = live.filter((d) => d > lastLogged);
console.log(ok ? "All shows through " + lastLogged + " have posts." : "");
if (ahead.length) console.log(`Not planned yet: ${ahead.join(", ")}`);
