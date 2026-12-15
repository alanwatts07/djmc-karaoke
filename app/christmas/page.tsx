import Link from "next/link";
import type { Metadata } from "next";
import { CLASSIC_SONGS, PARTY_SONGS, christmasSongText, type Song } from "@/lib/christmas";
import { isSessionOpen } from "@/lib/session";
import Footer from "../footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Christmas songs · DJ MC Karaoke",
  description: "Can't think of a Christmas song? Pick one and it goes right into the sign-up form.",
};

function Column({ heading, note, songs, open }: { heading: string; note: string; songs: Song[]; open: boolean }) {
  return (
    <section className="min-w-0">
      <h2 className="text-lg font-extrabold tracking-tight leading-tight">{heading}</h2>
      <p className="mt-1 mb-3 text-xs text-red-100/80 leading-snug">{note}</p>
      <ul className="space-y-2">
        {songs.map((s) => {
          const body = (
            <>
              <span className="block text-sm font-semibold leading-snug">{s.title}</span>
              <span className="mt-0.5 block text-xs text-red-100/70 leading-snug">{s.artist}</span>
            </>
          );
          const cls = "block rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 text-white no-underline";
          return (
            <li key={s.title}>
              {open ? (
                <Link href={`/?add=1&song=${encodeURIComponent(christmasSongText(s))}`} className={`${cls} hover:bg-white/15 active:bg-white/20`}>
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function ChristmasPage() {
  const open = await isSessionOpen();
  return (
    <main className="flex-1 flex flex-col items-center p-4 pt-12 sm:p-6 sm:pt-12 bg-gradient-to-b from-red-950 via-emerald-950 to-black text-white">
      <div className="w-full max-w-2xl">
        <Link href="/" className="text-sm text-red-100/80 hover:text-white">
          ← Back
        </Link>
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-emerald-300 mb-1">Christmas Karaoke</p>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Pick a <span className="text-red-400">Christmas</span> song 🎄
        </h1>
        <p className="text-red-100/80 mb-6">
          {open ? "Tap a song and it goes right into the sign-up form." : "Sign-ups open when the night kicks off. Pick one now!"}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-10">
          <Column heading="Get the room going" note="Everybody knows the words." songs={PARTY_SONGS} open={open} />
          <Column heading="The classics" note="Slow it down or show off a little." songs={CLASSIC_SONGS} open={open} />
        </div>
        <Footer />
      </div>
    </main>
  );
}
