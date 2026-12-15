import TipButton from "./tip-button";

// Personal contact info pulled from env so the public repo stays generic.
// Set NEXT_PUBLIC_* values in your Vercel project (or .env.local for dev)
// to override the placeholders. NEXT_PUBLIC_ means they're inlined at build
// time and exposed to the browser — that's correct here since these end up
// rendered in HTML anyway.
export const VENMO = process.env.NEXT_PUBLIC_VENMO_HANDLE ?? "your-venmo-handle";
const INSTAGRAM =
  process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "your-instagram";
const WEBSITE = process.env.NEXT_PUBLIC_WEBSITE ?? "your-site.com";
// Where the "Book DJ MC" button points. Defaults to the main site; set
// NEXT_PUBLIC_BOOKING_URL to a dedicated booking page (e.g. .../book) if there
// is one. (Was a mailto: link, which misfires on phones with no mail app.)
const BOOKING_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL ?? `https://${WEBSITE}`;
const DJ_NAME = process.env.NEXT_PUBLIC_DJ_NAME ?? "DJ MC";
// Where the "built by" credit at the very bottom points.
const BUILDER_URL =
  process.env.NEXT_PUBLIC_BUILDER_URL ?? "https://webbymatt.com/work#tools";
// Optional Spotify artist link. Shown under the tip button so open-mic crowds
// scanning the QR can find DJ MC's music. Hidden entirely when unset.
const SPOTIFY_URL = process.env.NEXT_PUBLIC_SPOTIFY_URL;

export default function Footer({
  singerName,
  song,
  promptForName,
}: {
  singerName?: string;
  song?: string;
  promptForName?: boolean;
}) {
  return (
    <footer className="w-full mt-10 pt-5 border-t border-white/10 text-center text-xs text-white/60 space-y-3">
      <p className="flex items-center justify-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/dj-mc-host.webp"
          alt={`${DJ_NAME} with the retro mic`}
          width={44}
          height={44}
          loading="lazy"
          className="size-11 rounded-full border border-fuchsia-300/40 object-cover shadow-[0_4px_16px_rgba(236,72,153,0.35)]"
        />
        <span>
          Hosted by{" "}
          <span className="font-semibold text-white/80">{DJ_NAME}</span>
        </span>
      </p>

      <TipButton
        venmoHandle={VENMO}
        singerName={singerName}
        song={song}
        readNameFromInput={promptForName}
      />

      {SPOTIFY_URL && (
        <div className="pt-1">
          <a
            href={SPOTIFY_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-semibold text-sm px-5 py-2 transition no-underline"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4 fill-current"
            >
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.5 17.31c-.22.36-.68.47-1.04.25-2.85-1.74-6.43-2.13-10.65-1.17-.41.09-.82-.16-.92-.57-.09-.41.16-.82.57-.92 4.62-1.06 8.58-.6 11.78 1.35.36.22.47.68.25 1.06zm1.47-3.27c-.27.45-.86.59-1.31.31-3.26-2-8.23-2.58-12.09-1.41-.5.15-1.04-.13-1.19-.63-.15-.5.13-1.04.63-1.19 4.41-1.34 9.89-.69 13.64 1.61.45.27.59.86.31 1.31zm.13-3.4C15.69 8.21 8.99 7.98 5.1 9.16c-.6.18-1.24-.16-1.42-.76-.18-.6.16-1.24.76-1.42 4.47-1.36 11.87-1.09 16.05 1.39.54.32.72 1.02.4 1.56-.32.54-1.02.72-1.56.4z" />
            </svg>
            Listen on Spotify
          </a>
        </div>
      )}

      <div className="pt-1">
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 hover:bg-amber-400 text-zinc-900 font-semibold text-sm px-5 py-2 transition no-underline"
        >
          📅 Book {DJ_NAME} for your event
        </a>
      </div>

      {/* Builder credit: who made this software, and where to get your own. */}
      <a
        href={BUILDER_URL}
        target="_blank"
        rel="noreferrer"
        className="group mt-6! flex items-center gap-3 rounded-2xl border border-violet-400/25 bg-[#0c0919] px-4 py-3 text-left no-underline transition hover:border-violet-300/60"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/webbymatt-mark.svg"
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 shrink-0"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] text-white/50">
            This karaoke app was built by
          </span>
          <span className="block text-base font-semibold leading-tight text-white">
            Web <span className="font-serif font-normal italic text-violet-300">by</span> Matt
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-violet-600 px-3.5 py-2 text-[13px] font-semibold text-white transition group-hover:bg-violet-500">
          Get one built →
        </span>
      </a>
      <p className="text-[11px] text-white/40">
        Custom software for bars, venues and local businesses.
      </p>

      {/* DJ MC's own links, last and low-key: small outline pills, not big buttons. */}
      <div className="flex flex-wrap justify-center gap-2 pt-3">
        <a
          href={`https://instagram.com/${INSTAGRAM}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-white/70 no-underline transition hover:border-white/40 hover:text-white"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth={2}>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.5" className="fill-current" />
          </svg>
          @{INSTAGRAM}
        </a>
        <a
          href={`https://${WEBSITE}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-white/70 no-underline transition hover:border-white/40 hover:text-white"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth={2}>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          {WEBSITE}
        </a>
      </div>
      <p className="pt-1">
        <a href="/privacy" className="text-white/40 underline-offset-2 hover:text-white/70 hover:underline">
          Privacy
        </a>
      </p>
    </footer>
  );
}
