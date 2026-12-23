// Hardcoded recurring residencies + one-off gigs, generated dynamically.
//
// TIMEZONE: all show times are Eastern (America/New_York) wall-clock. Vercel's
// servers run in UTC, so we must NOT rely on the server's local time — otherwise
// a Wednesday show shows as "Tonight" on Tuesday evening (Eastern), and times
// render hours off. Every date decision here goes through Eastern-time helpers.

// What kind of night it is. Drives the badge/label on the schedule. The app
// itself is still a karaoke-queue product — this is purely about display.
export type EventKind = "karaoke" | "dj" | "trivia";

export const KIND_META: Record<EventKind, { label: string; accent: string }> = {
  karaoke: { label: "Karaoke", accent: "#e879f9" }, // fuchsia
  dj: { label: "DJ Set", accent: "#f5b642" }, // amber
  trivia: { label: "Trivia", accent: "#22d3ee" }, // cyan
};

// Seasonal looks for special nights. Colors used by the tonight/schedule
// graphics and the home-page list.
export type EventTheme = "christmas";
export const THEME_META: Record<EventTheme, { accent: string; accent2: string; gold: string; emoji: string }> = {
  christmas: { accent: "#ef4444", accent2: "#22c55e", gold: "#fcd34d", emoji: "🎄" },
};

// A last-minute one-off also gets this "Pop-Up" flag badge, shown ALONGSIDE the
// kind badge (e.g. [Pop-Up][Karaoke]).
export const FLASH_META = { label: "Pop-Up", accent: "#a3e635" }; // lime

export type ScheduledEvent = {
  venue: string;
  city: string;
  start: Date; // absolute instant of the (Eastern) start time
  endLabel: string; // human-readable end ("12:00 AM"); shown as-is
  kind: EventKind;
  flash?: boolean; // last-minute one-off → also gets the "Pop-Up" badge
  title?: string; // optional special-event name (e.g. a birthday / DJ gig)
  tagline?: string; // optional short second line under the title
  theme?: EventTheme; // optional seasonal look for graphics and the schedule list
  postponed?: boolean; // this specific night is off; still shown, tagged POSTPONED
  note?: string; // reason, revealed when the postponed event is tapped
};

type Residency = {
  venue: string;
  city: string;
  dayOfWeek: number; // 0 = Sun, 6 = Sat
  startHour: number; // 24h, Eastern
  startMinute: number;
  endLabel: string;
  kind?: EventKind; // defaults to "karaoke"
};

const RESIDENCIES: Residency[] = [
  {
    venue: "The Nerve",
    city: "Haverhill",
    dayOfWeek: 6, // Saturday
    startHour: 21, // 9:00 PM
    startMinute: 0,
    endLabel: "12:00 AM",
  },
  // Vault 77 Wednesday residency ended (low turnout) — no longer recurring.
];

// Residency nights we're NOT doing karaoke — cancelled or the venue's booked.
// Keyed by Eastern YYYY-MM-DD; skipped, and the schedule rolls to the next night.
const BLACKOUT_DATES = new Set<string>([
  "2026-06-20", // Live show at The Nerve — no karaoke this Saturday
  "2026-07-04", // July 4th — no karaoke (holiday)
  "2026-07-11", // Moved to Fri Jul 10 this week — no Saturday karaoke
  "2026-08-22", // Away in Iceland (Aug 17–25) — no karaoke that Saturday
  "2026-12-19", // Replaced by the Christmas special one-off below (same night, same time)
]);

// Residency nights that are POSTPONED (not silently removed): the night still
// shows in the list, tagged "Postponed", and tappable to reveal why. Keyed by
// Eastern YYYY-MM-DD → the reason shown to singers.
const POSTPONED_DATES = new Map<string, string>([
  [
    "2026-10-21",
    "No karaoke at Vault 77 this week — postponed to next Wednesday. See you then!",
  ],
  [
    "2026-10-31",
    "No karaoke at The Nerve on Halloween — there's a live Halloween band show at 8 PM. Back next week!",
  ],
  [
    "2026-11-07",
    "No karaoke at The Nerve this Saturday — there's a live band playing. Catch karaoke Friday instead!",
  ],
  [
    "2026-11-28",
    "No karaoke at The Nerve this Saturday — DJ MC is on vacation. Back the following week!",
  ],
  [
    "2027-01-16",
    "Karaoke moves to Friday this week! Hell on Heels is back on The Nerve's stage Saturday night, no cover. Come sing Friday Jan 15 at 9 PM, then catch the band Saturday.",
  ],
  [
    "2027-02-06",
    "No karaoke at The Nerve this Saturday — DJ MC is on vacation (Feb 4–8). Back Saturday Feb 13!",
  ],
]);

// One-off nights outside the weekly residencies. Times are Eastern wall-clock;
// `mon` is 1-based (June = 6). These merge into the upcoming list, sorted by date.
type OneOff = {
  venue: string;
  city: string;
  y: number;
  mon: number; // 1-based
  day: number;
  hh: number; // 24h Eastern
  mm: number;
  endLabel: string;
  kind?: EventKind; // defaults to "karaoke"
  flash?: boolean; // Pop-Up badge; defaults ON for one-offs with no explicit kind
  title?: string; // optional special-event name (e.g. a birthday / DJ gig)
  tagline?: string; // optional short second line under the title
  theme?: EventTheme; // optional seasonal look
  postponed?: boolean; // show this one-off tagged "Postponed"
  note?: string; // reason, revealed when the postponed event is tapped
};

const ONE_OFF_EVENTS: OneOff[] = [
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 6, day: 19, hh: 21, mm: 30, endLabel: "12:45 AM" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 7, day: 10, hh: 21, mm: 30, endLabel: "12:45 AM" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 7, day: 24, hh: 21, mm: 30, endLabel: "12:45 AM" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 7, day: 31, hh: 20, mm: 30, endLabel: "12:00 AM" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 8, day: 14, hh: 21, mm: 0, endLabel: "12:30 AM" },
  { venue: "The Vault", city: "Haverhill", y: 2026, mon: 9, day: 16, hh: 22, mm: 0, endLabel: "11:00 PM" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 9, day: 25, hh: 21, mm: 0, endLabel: "12:00 AM" },
  { venue: "Vault 77 Lounge", city: "Haverhill", y: 2026, mon: 10, day: 2, hh: 20, mm: 0, endLabel: "Late", kind: "dj", title: "Jocelyn's Birthday · 80's Dance Party" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 10, day: 16, hh: 21, mm: 30, endLabel: "12:30 AM" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 10, day: 30, hh: 21, mm: 0, endLabel: "12:00 AM", title: "Scaryoke! Halloween Costume Party" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 11, day: 6, hh: 21, mm: 0, endLabel: "12:00 AM" },
  { venue: "Vault 77 Lounge", city: "Haverhill", y: 2026, mon: 11, day: 18, hh: 21, mm: 0, endLabel: "11:00 PM", flash: false, postponed: true, note: "Vault 77 karaoke is postponed — turnout's been low here. Come sing with us at The Nerve instead!" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 12, day: 19, hh: 21, mm: 0, endLabel: "12:00 AM", flash: false, title: "Christmas Karaoke", tagline: "Costumes & Christmas songs encouraged", theme: "christmas" },
  { venue: "The Nerve", city: "Haverhill", y: 2026, mon: 12, day: 23, hh: 20, mm: 0, endLabel: "11:00 PM", flash: true, title: "Christmas Karaoke Round 2", theme: "christmas" },
  { venue: "The Nerve", city: "Haverhill", y: 2027, mon: 1, day: 15, hh: 21, mm: 0, endLabel: "12:00 AM", tagline: "Moved up a night: Hell on Heels plays Saturday" },
];

// ── Eastern-time helpers (server-timezone-independent) ───────────────────────
const TZ = "America/New_York";
const pad = (n: number) => String(n).padStart(2, "0");

type EtParts = { y: number; m: number; d: number; hour: number; min: number };

// The Eastern wall-clock parts of an absolute instant.
function etParts(d: Date): EtParts {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(d)) if (p.type !== "literal") o[p.type] = p.value;
  let hour = parseInt(o.hour, 10);
  if (hour === 24) hour = 0; // some runtimes emit "24" for midnight
  return { y: +o.year, m: +o.month, d: +o.day, hour, min: +o.minute };
}

// Absolute instant for an Eastern wall-clock time (mon = 1-based). DST-safe.
function fromEastern(y: number, mon: number, day: number, hh: number, mm: number): Date {
  const target = Date.UTC(y, mon - 1, day, hh, mm);
  const offset = (ts: number) => {
    const p = etParts(new Date(ts));
    return Date.UTC(p.y, p.m - 1, p.d, p.hour, p.min) - ts;
  };
  // Correct twice so DST boundaries resolve.
  const ts1 = target - offset(target);
  const ts2 = target - offset(ts1);
  return new Date(ts2);
}

// Weekday (0=Sun) of an Eastern calendar date — noon UTC is the same calendar
// day everywhere, so this is a safe way to get the weekday of a Y-M-D.
function weekdayOf(y: number, mon: number, day: number): number {
  return new Date(Date.UTC(y, mon - 1, day, 12)).getUTCDay();
}

function nextDay(y: number, mon: number, day: number): [number, number, number] {
  const dt = new Date(Date.UTC(y, mon - 1, day, 12));
  dt.setUTCDate(dt.getUTCDate() + 1);
  return [dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()];
}

// ── Public API ───────────────────────────────────────────────────────────────

// Next N shows across residencies + one-offs, soonest first. A show stays listed
// through a 6h grace window after it starts (so "Tonight" holds past midnight).
export function getUpcomingEvents(count = 3, from: Date = new Date()): ScheduledEvent[] {
  const GRACE = 6 * 60 * 60 * 1000;
  const events: ScheduledEvent[] = [];
  const today = etParts(from); // Eastern "today"

  for (const r of RESIDENCIES) {
    let [y, m, d] = [today.y, today.m, today.d];
    let collected = 0;
    let guard = 0;
    while (collected < count && guard < 400) {
      guard++;
      if (weekdayOf(y, m, d) === r.dayOfWeek) {
        const key = `${y}-${pad(m)}-${pad(d)}`;
        const start = fromEastern(y, m, d, r.startHour, r.startMinute);
        if (start.getTime() >= from.getTime() - GRACE && !BLACKOUT_DATES.has(key)) {
          const note = POSTPONED_DATES.get(key);
          events.push({
            venue: r.venue,
            city: r.city,
            start,
            endLabel: r.endLabel,
            kind: r.kind ?? "karaoke",
            ...(note ? { postponed: true, note } : {}),
          });
          collected++;
        }
      }
      [y, m, d] = nextDay(y, m, d);
    }
  }

  for (const e of ONE_OFF_EVENTS) {
    const start = fromEastern(e.y, e.mon, e.day, e.hh, e.mm);
    if (start.getTime() >= from.getTime() - GRACE) {
      events.push({
        venue: e.venue,
        city: e.city,
        start,
        endLabel: e.endLabel,
        kind: e.kind ?? "karaoke",
        flash: e.flash ?? e.kind === undefined, // last-minute one-off → Pop-Up badge
        title: e.title,
        ...(e.tagline ? { tagline: e.tagline } : {}),
        ...(e.theme ? { theme: e.theme } : {}),
        ...(e.postponed ? { postponed: true, note: e.note } : {}),
      });
    }
  }

  return events.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, count);
}

export function formatEventDate(d: Date, now: Date = new Date()): string {
  const e = etParts(d);
  const n = etParts(now);
  if (e.y === n.y && e.m === n.m && e.d === n.d) return "Tonight";
  return d.toLocaleDateString("en-US", {
    timeZone: TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatEventStart(d: Date): string {
  const p = etParts(d);
  const h12 = ((p.hour + 11) % 12) + 1;
  const ampm = p.hour < 12 ? "AM" : "PM";
  return p.min === 0 ? `${h12} ${ampm}` : `${h12}:${pad(p.min)} ${ampm}`;
}
