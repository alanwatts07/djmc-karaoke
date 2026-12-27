import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  getUpcomingEvents,
  formatEventDate,
  formatEventStart,
  KIND_META,
  FLASH_META,
  THEME_META,
} from "@/lib/schedule";
import { SITE_HOST } from "@/lib/site";

// A bold, always-current hero graphic for TONIGHT'S show (or the next one up),
// built straight from getUpcomingEvents(). Meant to be posted to Instagram and
// reposted by the venue, so it leads with the bar's own logo.
//   • square  (1080×1080) — IG feed / FB  → default
//   • story   (1080×1920) — IG/FB stories → ?format=story
// This route is self-contained: it does NOT touch the home page or the existing
// /api/schedule-image graphic.
export const dynamic = "force-dynamic";

const DJ_NAME = process.env.NEXT_PUBLIC_DJ_NAME ?? "DJ MC";
const SITE = SITE_HOST;

// Which venue logo to stamp on the hero. Matched by substring so one-off venue
// spellings ("The Vault", "Vault 77 Lounge") still resolve.
function venueLogoFile(venue: string): string {
  const v = venue.toLowerCase();
  if (v.includes("nerve")) return "public/nerve-logo.png";
  return "public/vault-77-logo.png"; // Vault 77 / The Vault
}

async function dataUri(relPath: string): Promise<string> {
  const buf = await readFile(join(process.cwd(), relPath));
  return `data:image/png;base64,${buf.toString("base64")}`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const story = searchParams.get("format") === "story";
  const SIZE = story
    ? { width: 1080, height: 1920 }
    : { width: 1080, height: 1080 };

  // ?i=N selects which upcoming show (0 = next up, default). The headline shows
  // "TONIGHT" only when that show is today — otherwise its date.
  const i = Math.max(0, parseInt(searchParams.get("i") ?? "0", 10) || 0);
  // ?at=ISO renders the card as if it were that moment (for scheduling ahead).
  const atParam = searchParams.get("at");
  const now = atParam && !isNaN(Date.parse(atParam)) ? new Date(atParam) : new Date();
  const upcoming = getUpcomingEvents(i + 1, now);
  const event = upcoming[i] ?? upcoming[upcoming.length - 1];

  // No upcoming show on the books — render a graceful fallback card.
  if (!event) {
    const logo = await dataUri("public/djmc-logo.png");
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 40,
            background:
              "radial-gradient(130% 90% at 50% 0%, #86198f 0%, #2e0b52 45%, #0a0510 100%)",
            color: "white",
            fontFamily: "sans-serif",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={200} height={200} alt="" />
          <div style={{ fontSize: 54, fontWeight: 800, display: "flex" }}>
            No show on the books
          </div>
          <div style={{ fontSize: 30, color: "#f0abfc", display: "flex" }}>
            {SITE}
          </div>
        </div>
      ),
      { ...SIZE, headers: { "Cache-Control": "public, max-age=120" } },
    );
  }

  const kind = KIND_META[event.kind];
  const postponed = !!event.postponed;
  const dateLabel = formatEventDate(event.start, now); // "Tonight" when it's today
  const isTonight = dateLabel === "Tonight";
  const headline = isTonight ? "TONIGHT" : dateLabel.toUpperCase();
  const POSTPONED_ACCENT = "#fbbf24";

  const venueLogo = await dataUri(venueLogoFile(event.venue));

  // Seasonal look (e.g. Christmas): red/green backdrop, snow, gold accents.
  const theme = event.theme && !postponed ? THEME_META[event.theme] : null;
  const glow = postponed ? POSTPONED_ACCENT : theme ? theme.accent : kind.accent;
  const badgeColor = postponed ? POSTPONED_ACCENT : theme ? theme.gold : kind.accent;
  // Deterministic "snow": same flakes every render.
  const flakes = theme
    ? Array.from({ length: story ? 140 : 110 }, (_, n) => {
        const r = (k: number) => ((Math.sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
        return { x: r(1), y: r(2), d: 4 + r(3) * 10, o: 0.3 + r(4) * 0.55 };
      })
        // keep the flakes off the text column in the middle
        .filter((f) => f.x < 0.14 || f.x > 0.86 || f.y < 0.04 || f.y > 0.95)
        .map((f) => ({ ...f, x: f.x * SIZE.width, y: f.y * SIZE.height }))
    : [];

  // Logo badge scales with canvas; story mode gets a bit more room. A
  // postponement adds a reason note, so shrink things to keep it all on-canvas.
  const badge = theme ? (story ? 360 : 250) : story ? 400 : postponed ? 320 : 360;
  const headlineSize = postponed
    ? story ? 150 : 128
    : headline.length > 8
      ? story ? 150 : 128
      : story ? 200 : 164;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: theme
            ? "radial-gradient(120% 85% at 50% 0%, #c81e1e 0%, #7f1d1d 32%, #123d24 68%, #03120a 100%)"
            : "radial-gradient(120% 80% at 50% 0%, #9d178f 0%, #46106e 42%, #0a0510 100%)",
          color: "white",
          fontFamily: "sans-serif",
          padding: story ? "140px 90px" : theme ? "50px 70px" : "80px 80px",
          position: "relative",
        }}
      >
        {flakes.map((f, n) => (
          <div
            key={n}
            style={{
              position: "absolute",
              left: f.x,
              top: f.y,
              width: f.d,
              height: f.d,
              borderRadius: 999,
              background: `rgba(255,255,255,${f.o})`,
              display: "flex",
            }}
          />
        ))}
        {/* Accent glow bar behind the headline (skipped on themed nights: the
            blur bands visibly on the red/green backdrop) */}
        {!theme && (
        <div
          style={{
            position: "absolute",
            top: story ? 470 : 250,
            width: 760,
            height: 300,
            background: `${glow}55`,
            filter: "blur(120px)",
            display: "flex",
          }}
        />
        )}

        {/* Eyebrow */}
        <div
          style={{
            display: "flex",
            fontSize: story ? 30 : 28,
            letterSpacing: 10,
            textTransform: "uppercase",
            color: theme ? theme.gold : "#f0abfc",
            marginBottom: story ? 36 : 24,
          }}
        >
          {theme ? "Holiday Special" : "Karaoke Night"} · {DJ_NAME}
        </div>

        {/* Venue logo on a clean white badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: badge,
            height: badge,
            borderRadius: 999,
            background: "#000000",
            border: theme ? `6px solid ${theme.gold}aa` : "6px solid rgba(255,255,255,0.18)",
            boxShadow: "0 30px 90px rgba(0,0,0,0.55)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={venueLogo}
            width={badge - 90}
            height={badge - 90}
            alt=""
            style={{ objectFit: "contain" }}
          />
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            fontSize: headlineSize,
            fontWeight: 900,
            letterSpacing: -4,
            lineHeight: 1,
            marginTop: story ? 60 : 40,
            textShadow: `0 0 60px ${glow}aa`,
          }}
        >
          {headline}
        </div>

        {/* Badge row: optional Pop-Up flag + kind (or POSTPONED) */}
        <div style={{ display: "flex", gap: 16, marginTop: story ? 48 : 36, alignItems: "center" }}>
          {event.flash && (
            <div
              style={{
                display: "flex",
                fontSize: story ? 34 : 30,
                fontWeight: 800,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: FLASH_META.accent,
                border: `3px solid ${FLASH_META.accent}88`,
                background: `${FLASH_META.accent}22`,
                borderRadius: 999,
                padding: "10px 30px",
              }}
            >
              {FLASH_META.label}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontSize: story ? 34 : 30,
              fontWeight: 800,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: badgeColor,
              border: `3px solid ${badgeColor}88`,
              background: `${badgeColor}22`,
              borderRadius: 999,
              padding: "10px 30px",
            }}
          >
            {postponed ? "Postponed" : kind.label}
          </div>
        </div>

        {/* Optional special-event title */}
        {event.title && (
          <div
            style={{
              display: "flex",
              textAlign: "center",
              fontSize: theme ? (story ? 100 : 76) : story ? 48 : 42,
              fontWeight: theme ? 900 : 700,
              letterSpacing: theme ? -2 : 0,
              lineHeight: 1.05,
              color: theme ? theme.gold : "#ffffff",
              textShadow: theme ? `0 0 40px ${theme.accent}` : undefined,
              marginTop: story ? 44 : theme ? 26 : 30,
              maxWidth: 920,
            }}
          >
            {event.title}
          </div>
        )}
        {event.tagline && (
          <div
            style={{
              display: "flex",
              textAlign: "center",
              fontSize: story ? 46 : 36,
              fontWeight: 700,
              color: "#bbf7d0",
              marginTop: story ? 20 : 12,
              maxWidth: 920,
            }}
          >
            {event.tagline}
          </div>
        )}

        {/* Venue + city */}
        <div
          style={{
            display: "flex",
            fontSize: story ? 56 : theme ? 40 : 48,
            fontWeight: 700,
            color: theme ? "#ffffff" : "#f5d0fe",
            marginTop: story ? 40 : theme ? 22 : 26,
          }}
        >
          {event.venue} · {event.city}
        </div>

        {/* Time — or the postponement reason */}
        {postponed ? (
          <div
            style={{
              display: "flex",
              textAlign: "center",
              fontSize: story ? 44 : 38,
              fontWeight: 600,
              lineHeight: 1.3,
              color: "#fcd34d",
              marginTop: story ? 30 : 20,
              maxWidth: story ? 880 : 900,
            }}
          >
            {event.note}
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              fontSize: story ? 72 : theme ? 52 : 60,
              fontWeight: 900,
              color: theme ? theme.gold : "#f5b642",
              marginTop: story ? 24 : 14,
            }}
          >
            {formatEventStart(event.start)}–{event.endLabel}
          </div>
        )}

        {/* Footer URL */}
        <div
          style={{
            display: "flex",
            fontSize: story ? 40 : 34,
            fontWeight: 700,
            letterSpacing: 2,
            color: theme ? "#fecaca" : "#f0abfc",
            marginTop: story ? 70 : theme ? 28 : 46,
          }}
        >
          {SITE}
        </div>
      </div>
    ),
    { ...SIZE, headers: { "Cache-Control": "public, max-age=120" } },
  );
}
