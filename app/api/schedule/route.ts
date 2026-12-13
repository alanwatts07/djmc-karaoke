import { getUpcomingEvents, formatEventStart, KIND_META } from "@/lib/schedule";

// Public, read-only feed of upcoming nights, so venue sites (e.g. The Nerve) can show the same schedule as this app
// without anyone typing it twice. Includes blackouts (left out) and postponements (flagged). No private data.
//
//   GET /api/schedule                 next 20 events at every venue
//   GET /api/schedule?venue=nerve     only venues whose name contains "nerve" (case-insensitive)
//   GET /api/schedule?count=8         how many (1 to 50)

const TZ = "America/New_York";

/** Eastern calendar date of an instant, as YYYY-MM-DD. */
const easternDate = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

export async function GET(req: Request) {
  const url = new URL(req.url);
  const venue = url.searchParams.get("venue")?.trim().toLowerCase() ?? "";
  const count = Math.min(50, Math.max(1, Number(url.searchParams.get("count")) || 20));

  // Ask for extra, then filter by venue, so a venue filter still returns `count` of that venue's nights.
  const events = getUpcomingEvents(count * 4)
    .filter((e) => !venue || e.venue.toLowerCase().includes(venue))
    .slice(0, count)
    .map((e) => ({
      venue: e.venue,
      city: e.city,
      date: easternDate(e.start),
      start: e.start.toISOString(),
      startLabel: formatEventStart(e.start),
      endLabel: e.endLabel,
      kind: e.kind,
      kindLabel: KIND_META[e.kind].label,
      title: e.title ?? null,
      tagline: e.tagline ?? null,
      theme: e.theme ?? null,
      popUp: !!e.flash,
      postponed: !!e.postponed,
      note: e.note ?? null,
    }));

  return Response.json(
    { timezone: TZ, generatedAt: new Date().toISOString(), events },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        // Edge-cached for 5 minutes; a schedule edit shows up everywhere within that.
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    },
  );
}
