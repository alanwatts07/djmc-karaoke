import Link from "next/link";

// Standalone "Most requested songs" button, shown under the sign-up form
// (and under upcoming shows when sign-ups are closed). Kept apart from the
// footer buttons on purpose.
export default function TopSongsLink({ className = "" }: { className?: string }) {
  return (
    <Link
      data-perch
      data-tour
      href="/top-songs"
      className={`flex items-center justify-center gap-2 w-full rounded-lg px-4 text-center leading-snug border border-fuchsia-400/40 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 py-3 font-semibold text-white no-underline transition ${className}`}
    >
      🔥 Most requested songs
    </Link>
  );
}

// "Find your songs": everyone's karaoke history, open or closed.
export function FindSingerLink({ className = "" }: { className?: string }) {
  return (
    <Link
      data-perch
      data-tour
      href="/singers"
      className={`flex items-center justify-center gap-2 w-full rounded-lg px-4 text-center leading-snug border border-cyan-300/40 bg-cyan-400/10 hover:bg-cyan-400/20 py-3 font-semibold text-white no-underline transition ${className}`}
    >
      🎤 Find your songs from past nights
    </Link>
  );
}

// "Need a Christmas song?": only shown the week of a Christmas-themed night (see lib/christmas.ts).
export function ChristmasLink({ className = "" }: { className?: string }) {
  return (
    <Link
      data-perch
      data-tour
      href="/christmas"
      className={`flex items-center justify-center gap-2 w-full rounded-lg px-4 text-center leading-snug border border-red-400/50 bg-red-500/15 hover:bg-red-500/25 py-3 font-semibold text-white no-underline transition ${className}`}
    >
      🎄 Need a Christmas song?
    </Link>
  );
}

// "Need a duet idea?": classic duets for two friends, and songs DJ MC will sing with you.
export function DuetLink({ className = "" }: { className?: string }) {
  return (
    <Link
      data-perch
      data-tour
      href="/duet"
      className={`flex items-center justify-center gap-2 w-full rounded-lg px-4 text-center leading-snug border border-pink-300/40 bg-pink-400/10 hover:bg-pink-400/20 py-3 font-semibold text-white no-underline transition ${className}`}
    >
      🎶 Need a duet idea?
    </Link>
  );
}
