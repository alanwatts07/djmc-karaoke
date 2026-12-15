import Link from "next/link";
import type { Metadata } from "next";
import { DUETS, FRIEND_DUETS, duetSongText, friendSongText, type Duet } from "@/lib/duets";
import { isSessionOpen } from "@/lib/session";
import Footer from "../footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pick a duet · DJ MC Karaoke",
  description: "Classic duets to sing with a friend, or songs DJ MC will sing with you.",
};

// Two equal columns, so neither list reads as the main one.
function Column({
  heading,
  note,
  songs,
  open,
  href,
}: {
  heading: string;
  note: string;
  songs: Duet[];
  open: boolean;
  href: (d: Duet) => string;
}) {
  return (
    <section className="min-w-0">
      <h2 className="text-lg font-extrabold tracking-tight leading-tight">{heading}</h2>
      <p className="mt-1 mb-3 text-xs text-purple-200 leading-snug">{note}</p>
      <ul className="space-y-2">
        {songs.map((d) => {
          const body = (
            <>
              <span className="block text-sm font-semibold leading-snug">{d.title}</span>
              <span className="mt-0.5 block text-xs text-purple-200 leading-snug">{d.artist}</span>
            </>
          );
          const cls = "block rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 text-white no-underline";
          return (
            <li key={d.title}>
              {open ? (
                <Link href={href(d)} className={`${cls} hover:bg-white/15 active:bg-white/20`}>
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

export default async function DuetPage() {
  const open = await isSessionOpen();
  return (
    <main className="flex-1 flex flex-col items-center p-4 pt-12 sm:p-6 sm:pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <div className="w-full max-w-2xl">
        <Link href="/" className="text-sm text-purple-200 hover:text-white">
          ← Back
        </Link>
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-fuchsia-300 mb-1">Karaoke Night</p>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Pick a <span className="text-fuchsia-400">duet</span>
        </h1>
        <p className="text-purple-200 mb-6">
          {open ? "Tap a song and it goes right into the sign-up form." : "Sign-ups open when the night kicks off. Plan ahead!"}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-10">
          <Column
            heading="With a friend"
            note="Classics that always go over. Put both your names in (like Sam & Alex)."
            songs={FRIEND_DUETS}
            open={open}
            href={(d) => `/?add=1&rename=1&duet=1&song=${encodeURIComponent(friendSongText(d))}`}
          />
          <Column
            heading="With DJ MC"
            note="No partner? I'll sing one with you."
            songs={DUETS}
            open={open}
            href={(d) => `/?add=1&song=${encodeURIComponent(duetSongText(d))}`}
          />
        </div>
        <Footer />
      </div>
    </main>
  );
}
