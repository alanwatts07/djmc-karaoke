import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Sign-up poster for the bar: a big QR code to the sign-up page, and the address in huge letters for anyone
// who can't or won't scan. Letter size portrait (8.5×11 at 150 dpi) so it prints cleanly.
//   /api/poster-image             → any night
//   /api/poster-image?venue=nerve → adds "Karaoke every Saturday" for leaving up at The Nerve
//   &size=ledger                  → 11×17 shape (same layout, the extra height spread between the sections)
export const dynamic = "force-dynamic";

// The sign-up address. Typed by hand from across a bar, so keep it the short one.
const SIGNUP = (process.env.NEXT_PUBLIC_SIGNUP_URL ?? "kara.mattcorwin.dev").replace(/^https?:\/\//, "");
const DJ_NAME = process.env.NEXT_PUBLIC_DJ_NAME ?? "DJ MC";
const SIZE = { width: 1275, height: 1650 };
const LEDGER = { width: 1275, height: 1970 }; // 11 × 17 proportions
const PINK = "#f0abfc";
const GOLD = "#f5b642";

// Matt's neon QR code with the DJ MC logo in the middle (decodes to https://kara.mattcorwin.dev). If the sign-up
// address ever changes, this image has to be remade: it does not follow NEXT_PUBLIC_SIGNUP_URL.
const QR_FILE = "app/api/poster-image/qr-neon.png";

// Residency banner per venue, for a poster that stays up between nights.
const VENUES: Record<string, { logo: string; when: string; where: string }> = {
  nerve: {
    logo: "public/nerve-logo.png",
    when: "Karaoke every Saturday",
    where: "The Nerve · starting around 9 PM",
  },
};

// Crowd favorites for the ledger poster, for anyone stuck on what to sing.
const FAVORITES = [
  "Don't Stop Believin'",
  "Sweet Caroline",
  "Mr. Brightside",
  "Livin' on a Prayer",
  "Friends in Low Places",
  "Wonderwall",
  "Before He Cheats",
  "Bohemian Rhapsody",
];

const STEPS: [string, string][] = [
  ["1", "Scan or type the address"],
  ["2", "Add your name and song"],
  ["3", "Your phone tells you when you're up"],
];

const dataUri = async (file: string, mime = "image/png") =>
  `data:${mime};base64,${(await readFile(join(process.cwd(), file))).toString("base64")}`;

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const venue = VENUES[params.get("venue") ?? ""];
  const ledger = params.get("size") === "ledger";
  const logo = await dataUri("public/djmc-logo.png");
  const builderMark = await dataUri("public/webbymatt-mark.svg", "image/svg+xml");
  const venueLogo = venue ? await dataUri(venue.logo) : null;
  // The venue banner needs room: shrink the QR and tighten the gaps to keep it on one page.
  // Ledger (11 × 17) has room to spare: a bigger QR, roomier gaps and a strip of song ideas.
  const qrSize = ledger ? 700 : venue ? 520 : 640;
  const gap = ledger ? 44 : venue ? 28 : 36;
  const qr = `data:image/png;base64,${(await readFile(join(process.cwd(), QR_FILE))).toString("base64")}`;
  const font = (w: number) => readFile(join(process.cwd(), `app/api/poster-image/fonts/inter-latin-${w}-normal.woff`));
  const [w500, w700, w900] = await Promise.all([font(500), font(700), font(900)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          background: "radial-gradient(120% 70% at 50% 0%, #9d178f 0%, #46106e 40%, #0a0510 100%)",
          color: "white",
          fontFamily: "Inter",
          padding: "56px 80px 44px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={150} height={150} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 9, textTransform: "uppercase", color: PINK }}>
              {DJ_NAME} Karaoke
            </div>
            <div style={{ display: "flex", fontSize: 108, fontWeight: 900, letterSpacing: -3, lineHeight: 1 }}>
              Scan to sing
            </div>
          </div>
        </div>

        {venue && venueLogo && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              marginTop: 30,
              padding: "16px 34px 16px 18px",
              borderRadius: 28,
              border: `4px solid ${GOLD}`,
              background: "rgba(245,182,66,0.14)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={venueLogo} width={96} height={96} alt="" style={{ objectFit: "contain" }} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 54, fontWeight: 900, color: GOLD, lineHeight: 1.05 }}>
                {venue.when}
              </div>
              <div style={{ display: "flex", fontSize: 32, fontWeight: 700, color: "#fde68a" }}>{venue.where}</div>
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            marginTop: gap,
            padding: 10,
            borderRadius: 40,
            background: "#1c1a33",
            border: "4px solid rgba(240,171,252,0.55)",
            boxShadow: "0 0 90px rgba(240,171,252,0.45)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={qrSize} height={qrSize} alt="" style={{ borderRadius: 30 }} />
        </div>

        <div style={{ display: "flex", marginTop: gap, fontSize: 34, color: PINK }}>Can&apos;t scan? Type this in your browser:</div>
        <div
          style={{
            display: "flex",
            marginTop: 12,
            padding: "14px 40px",
            borderRadius: 28,
            border: `4px solid ${GOLD}`,
            background: "rgba(0,0,0,0.35)",
            fontSize: 84,
            fontWeight: 900,
            letterSpacing: -1,
            color: GOLD,
          }}
        >
          {SIGNUP}
        </div>

        <div style={{ display: "flex", gap: 24, marginTop: gap + 4 }}>
          {STEPS.map(([num, text]) => (
            <div
              key={num}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: 340,
                padding: "22px 18px",
                borderRadius: 24,
                background: "rgba(255,255,255,0.08)",
                border: "2px solid rgba(255,255,255,0.15)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  background: "#d946ef",
                  fontSize: 32,
                  fontWeight: 900,
                }}
              >
                {num}
              </div>
              <div style={{ display: "flex", marginTop: 12, fontSize: 30, fontWeight: 700, textAlign: "center" }}>{text}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", marginTop: gap - 4, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>
          ⚡ Want to go sooner? Tick the fast pass and add a tip.
        </div>

        {ledger && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: gap + 6 }}>
            <div style={{ display: "flex", fontSize: 44, fontWeight: 900, color: GOLD }}>Stuck on a song? Crowd favorites:</div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, marginTop: 20, width: 1080 }}>
              {FAVORITES.map((t) => (
                <div
                  key={t}
                  style={{
                    display: "flex",
                    padding: "12px 26px",
                    borderRadius: 999,
                    border: "3px solid rgba(240,171,252,0.6)",
                    background: "rgba(217,70,239,0.16)",
                    fontSize: 32,
                    fontWeight: 700,
                  }}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", flex: 1 }} />
        {/* Builder pitch: the site footer's card, reworded as an ad, with the address in place of the button. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "16px 22px",
            borderRadius: 26,
            border: "2px solid rgba(167,139,250,0.35)",
            background: "#0c0919",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={builderMark} width={64} height={64} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 20, color: "rgba(255,255,255,0.6)" }}>
              Like this app? Need a website or custom software?
            </div>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 700, lineHeight: 1.15 }}>
              Web&nbsp;<span style={{ color: "#c4b5fd", fontWeight: 500 }}>by</span>&nbsp;Matt can build it.
            </div>
          </div>
          <div
            style={{
              display: "flex",
              marginLeft: 16,
              padding: "10px 22px",
              borderRadius: 999,
              background: "#7c3aed",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            webbymatt.com
          </div>
        </div>
      </div>
    ),
    {
      ...(ledger ? LEDGER : SIZE),
      fonts: [
        { name: "Inter", data: w500, weight: 500, style: "normal" },
        { name: "Inter", data: w700, weight: 700, style: "normal" },
        { name: "Inter", data: w900, weight: 900, style: "normal" },
      ],
    },
  );
}
