import Link from "next/link";

// Standalone "Most requested songs" button, shown under the sign-up form
// (and under upcoming shows when sign-ups are closed). Kept apart from the
// footer buttons on purpose.
export default function TopSongsLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/top-songs"
      className={`flex items-center justify-center gap-2 w-full rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 py-3 font-semibold text-white no-underline transition ${className}`}
    >
      🔥 Stuck on a song? See the most requested
    </Link>
  );
}
