import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import QRCode from "qrcode";

// Sign-up poster for the bar: a big QR code to the sign-up page, and the address in huge letters for anyone
// who can't or won't scan. Letter size portrait (8.5×11 at 150 dpi) so it prints cleanly.
export const dynamic = "force-static";

// The sign-up address. Typed by hand from across a bar, so keep it the short one.
const SIGNUP = (process.env.NEXT_PUBLIC_SIGNUP_URL ?? "kara.mattcorwin.dev").replace(/^https?:\/\//, "");
const DJ_NAME = process.env.NEXT_PUBLIC_DJ_NAME ?? "DJ MC";
const SIZE = { width: 1275, height: 1650 };
const PINK = "#f0abfc";
const GOLD = "#f5b642";

/** The QR code as an SVG data URI: black modules on white, with a quiet zone so phones read it easily. */
function qrSvg(text: string): string {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const pad = 2;
  let path = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (qr.modules.get(y, x)) path += `M${x + pad} ${y + pad}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + pad * 2} ${n + pad * 2}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#0a0510"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const STEPS: [string, string][] = [
  ["1", "Scan or type the address"],
  ["2", "Add your name and song"],
  ["3", "Your phone tells you when you're up"],
];

export async function GET() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/djmc-logo.png"))).toString("base64")}`;
  const qr = qrSvg(`https://${SIGNUP}`);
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

        <div
          style={{
            display: "flex",
            marginTop: 40,
            padding: 22,
            borderRadius: 40,
            background: "white",
            boxShadow: "0 0 90px rgba(240,171,252,0.45)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={660} height={660} alt="" />
        </div>

        <div style={{ display: "flex", marginTop: 40, fontSize: 34, color: PINK }}>Can&apos;t scan? Type this in your browser:</div>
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

        <div style={{ display: "flex", gap: 24, marginTop: 48 }}>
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

        <div style={{ display: "flex", marginTop: 32, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>
          ⚡ Want to go sooner? Tick the fast pass and add a tip.
        </div>

        <div style={{ display: "flex", flex: 1 }} />
        <div style={{ display: "flex", fontSize: 20, color: "rgba(255,255,255,0.45)" }}>
          Karaoke app built by Web by Matt · webbymatt.com
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: "Inter", data: w500, weight: 500, style: "normal" },
        { name: "Inter", data: w700, weight: 700, style: "normal" },
        { name: "Inter", data: w900, weight: 900, style: "normal" },
      ],
    },
  );
}
