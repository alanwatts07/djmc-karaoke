import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getUpcomingEvents, formatEventStart, THEME_META } from "@/lib/schedule";

// Wall flyer for the next THEMED night (e.g. Christmas Karaoke), built from
// lib/schedule.ts so the date, title and tagline always match the site.
// Letter portrait at 150 dpi, same as /api/poster-image. ?scale=2 → 300 dpi.
export const dynamic = "force-dynamic";

const SIGNUP = (process.env.NEXT_PUBLIC_SIGNUP_URL ?? "kara.mattcorwin.dev").replace(/^https?:\/\//, "");
const DJ_NAME = process.env.NEXT_PUBLIC_DJ_NAME ?? "DJ MC";
const QR_FILE = "app/api/poster-image/qr-neon.png";

const dataUri = async (file: string, mime = "image/png") =>
  `data:${mime};base64,${(await readFile(join(process.cwd(), file))).toString("base64")}`;

// A sagging string of Christmas lights across the top, as an SVG.
function lightsSvg(width: number, colors: string[]): string {
  const sag = 70;
  const y = (x: number) => 30 + sag * Math.sin((Math.PI * x) / width);
  let bulbs = "";
  const n = 15;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * width;
    const c = colors[i % colors.length];
    const yy = y(x);
    bulbs +=
      `<circle cx="${x}" cy="${yy + 30}" r="34" fill="${c}" opacity="0.28"/>` +
      `<rect x="${x - 8}" y="${yy - 4}" width="16" height="14" rx="3" fill="#3f3f46"/>` +
      `<ellipse cx="${x}" cy="${yy + 30}" rx="13" ry="20" fill="${c}"/>` +
      `<ellipse cx="${x - 4}" cy="${yy + 22}" rx="4" ry="7" fill="#ffffff" opacity="0.55"/>`;
  }
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = (i / 40) * width;
    return `${x.toFixed(1)},${y(x).toFixed(1)}`;
  }).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="160" viewBox="0 0 ${width} 160"><polyline points="${pts}" fill="none" stroke="#1f2937" stroke-width="5"/>${bulbs}</svg>`;
}

export async function GET(req: Request) {
  const k = new URL(req.url).searchParams.get("scale") === "2" ? 2 : 1;
  const px = (n: number) => n * k;
  const W = px(1275);
  const H = px(1650);

  const event = getUpcomingEvents(20).find((e) => e.theme && !e.postponed);
  if (!event || !event.theme) {
    return new Response("No themed night on the schedule.", { status: 404 });
  }
  const t = THEME_META[event.theme];

  const font = (w: number) => readFile(join(process.cwd(), `app/api/poster-image/fonts/inter-latin-${w}-normal.woff`));
  const [w500, w700, w900] = await Promise.all([font(500), font(700), font(900)]);
  const qr = await dataUri(QR_FILE);
  const djLogo = await dataUri("public/djmc-logo.png");
  const venueLogo = event.venue.toLowerCase().includes("nerve")
    ? await dataUri("public/nerve-logo.png")
    : null;
  const lights = `data:image/svg+xml;base64,${Buffer.from(lightsSvg(1275, [t.accent, t.gold, t.accent2, "#60a5fa"])).toString("base64")}`;

  const weekday = event.start.toLocaleDateString("en-US", { weekday: "long", timeZone: "America/New_York" });
  const date = event.start.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/New_York" });
  const end = /^12:00 ?AM$/i.test(event.endLabel) ? "Midnight" : event.endLabel;
  // Title split onto two lines: "Christmas" / "Karaoke".
  const words = (event.title ?? "Karaoke Night").split(" ");
  const line1 = words.slice(0, -1).join(" ") || words[0];
  const line2 = words.length > 1 ? words[words.length - 1] : "";

  // Deterministic snow, kept to the edges so it never sits on text.
  const flakes = Array.from({ length: 160 }, (_, n) => {
    const r = (q: number) => ((Math.sin(n * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1;
    return { x: r(1), y: r(2), d: 4 + r(3) * 11, o: 0.3 + r(4) * 0.55 };
  }).filter((f) => (f.x < 0.07 || f.x > 0.93) && f.y > 0.12);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          background: "radial-gradient(120% 75% at 50% 0%, #c81e1e 0%, #7f1d1d 30%, #123d24 66%, #03120a 100%)",
          color: "white",
          fontFamily: "Inter",
          position: "relative",
          padding: `${px(196)}px ${px(90)}px ${px(50)}px`,
        }}
      >
        {flakes.map((f, n) => (
          <div
            key={n}
            style={{
              position: "absolute",
              left: f.x * W,
              top: f.y * H,
              width: px(f.d),
              height: px(f.d),
              borderRadius: 999,
              background: `rgba(255,255,255,${f.o})`,
              display: "flex",
            }}
          />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={lights} width={W} height={px(160)} alt="" style={{ position: "absolute", top: 0, left: 0 }} />

        <div style={{ display: "flex", fontSize: px(28), letterSpacing: px(10), textTransform: "uppercase", color: t.gold }}>
          {DJ_NAME} Karaoke presents
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: px(10),
            fontSize: px(210),
            fontWeight: 900,
            letterSpacing: px(-8),
            lineHeight: 0.95,
          }}
        >
          <div style={{ display: "flex", color: "#ffffff" }}>{line1}</div>
          {line2 && (
            <div style={{ display: "flex", color: t.gold, textShadow: `0 ${px(6)}px 0 #7f1d1d` }}>{line2}</div>
          )}
        </div>

        {event.tagline && (
          <div style={{ display: "flex", marginTop: px(26), fontSize: px(50), fontWeight: 900, color: "#bbf7d0", textAlign: "center" }}>
            {event.tagline}
          </div>
        )}
        <div style={{ display: "flex", marginTop: px(10), fontSize: px(32), fontWeight: 500, color: "rgba(255,255,255,0.85)" }}>
          Santa hats, ugly sweaters, full reindeer: all welcome.
        </div>

        {/* When & where */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: px(32),
            marginTop: px(48),
            padding: `${px(22)}px ${px(44)}px ${px(22)}px ${px(22)}px`,
            borderRadius: px(36),
            border: `${px(5)}px solid ${t.gold}`,
            background: "rgba(0,0,0,0.35)",
          }}
        >
          {venueLogo && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: px(150),
                height: px(150),
                borderRadius: 999,
                background: "#000",
                border: `${px(4)}px solid ${t.gold}aa`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={venueLogo} width={px(112)} height={px(112)} alt="" style={{ objectFit: "contain" }} />
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: px(30), fontWeight: 700, letterSpacing: px(6), textTransform: "uppercase", color: t.gold }}>
              {weekday}
            </div>
            <div style={{ display: "flex", fontSize: px(82), fontWeight: 900, lineHeight: 1, letterSpacing: px(-2) }}>{date}</div>
            <div style={{ display: "flex", fontSize: px(36), fontWeight: 700, marginTop: px(6), color: "#fde68a" }}>
              {formatEventStart(event.start)} – {end} · {event.venue}, {event.city}
            </div>
          </div>
        </div>

        {/* Sign-up */}
        <div style={{ display: "flex", alignItems: "center", gap: px(44), marginTop: px(56) }}>
          <div
            style={{
              display: "flex",
              padding: px(8),
              borderRadius: px(30),
              background: "#1c1a33",
              border: `${px(4)}px solid ${t.gold}aa`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} width={px(360)} height={px(360)} alt="" style={{ borderRadius: px(24) }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: px(560) }}>
            <div style={{ display: "flex", fontSize: px(52), fontWeight: 900, lineHeight: 1.05 }}>Pick your song. Sign up on your phone.</div>
            <div style={{ display: "flex", fontSize: px(28), color: "rgba(255,255,255,0.8)", marginTop: px(14) }}>
              Scan, or type in your browser:
            </div>
            <div style={{ display: "flex", fontSize: px(46), fontWeight: 900, color: t.gold, marginTop: px(4) }}>{SIGNUP}</div>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: px(16) }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={djLogo} width={px(84)} height={px(84)} alt="" />
          <div style={{ display: "flex", fontSize: px(30), fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>
            Hosted by {DJ_NAME} · Karaoke every Saturday at {event.venue}
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Inter", data: w500, weight: 500, style: "normal" },
        { name: "Inter", data: w700, weight: 700, style: "normal" },
        { name: "Inter", data: w900, weight: 900, style: "normal" },
      ],
    },
  );
}
