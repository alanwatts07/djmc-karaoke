import Link from "next/link";
import type { Metadata } from "next";
import { DUETS, FRIEND_DUETS, duetSongText, friendSongText, type Duet } from "@/lib/duets";
import { isSessionOpen } from "@/lib/session";
import Footer from "../footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Duet with DJ MC · DJ MC Karaoke",
  description: "Songs DJ MC will sing with you. Pick one and get called up together.",
};

function SongList({ songs, open, href }: { songs: Duet[]; open: boolean; href: (d: Duet) => string }) {
  return (
    <ul className="space-y-2 mb-4">
      {songs.map((d) => {
        const row = (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{d.title}</span>
              <span className="block truncate text-sm text-purple-200">{d.artist}</span>
            </span>
            {open && <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-semibold text-purple-900">Pick</span>}
          </>
        );
        return (
          <li key={d.title}>
            {open ? (
              <Link href={href(d)} className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-2.5 no-underline text-white">
                {row}
              </Link>
            ) : (
              <div className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2.5">{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default async function DuetPage() {
  const open = await isSessionOpen();
  return (
    <main className="flex-1 flex flex-col items-center p-6 pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="text-sm text-purple-200 hover:text-white">
          ← Back
        </Link>
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-fuchsia-300 mb-1">Karaoke Night</p>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Duet with <span className="text-fuchsia-400">DJ MC</span>
        </h1>
        <p className="text-sm font-semibold text-pink-200 mb-1">Sing it with me</p>
        <p className="text-purple-200 mb-6">
          {open
            ? "Pick one and you'll get called up together. Don't see your song? Ask me at the booth."
            : "These are the songs I'll sing with you. Sign-ups open when the night kicks off."}
        </p>
        <SongList songs={DUETS} open={open} href={(d) => `/?add=1&song=${encodeURIComponent(duetSongText(d))}`} />

        <h2 className="mt-12 text-2xl font-extrabold tracking-tight">
          Classic duets for <span className="text-fuchsia-400">you and a friend</span>
        </h2>
        <p className="mt-2 mb-5 text-purple-200">
          {open
            ? "Can't decide? These always go over. Pick one, then put both your names in (like Sam & Alex)."
            : "Can't decide? These always go over. Grab a friend for next time."}
        </p>
        <SongList songs={FRIEND_DUETS} open={open} href={(d) => `/?add=1&rename=1&duet=1&song=${encodeURIComponent(friendSongText(d))}`} />
        <Footer />
      </div>
    </main>
  );
}
