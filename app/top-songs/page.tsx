import Link from "next/link";
import type { Metadata } from "next";
import { computeStats } from "@/lib/stats/aggregate";
import Footer from "../footer";

// Public "most requested" list. Songs and counts only — never who sang them.
// Song names are cleaned up by lib/stats/normalize.ts; anything not mapped
// there (raw shorthand) is left off so the list stays tidy.

export const revalidate = 600; // archive only changes at "End the night"

export const metadata: Metadata = {
  title: "Most requested songs · DJ MC Karaoke",
  description: "The songs our crowd sings the most. Need an idea? Start here.",
};

const LIMIT = 40;

export default async function TopSongsPage() {
  const { songs } = await computeStats();
  const top = songs
    .filter((s) => s.title.includes(" — ") && !/\((unknown|unsung)/.test(s.title))
    .slice(0, LIMIT);

  return (
    <main className="flex-1 flex flex-col items-center p-6 pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="text-sm text-purple-200 hover:text-white">
          ← Back
        </Link>
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-fuchsia-300 mb-1">
          Karaoke Night
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Most <span className="text-fuchsia-400">requested</span>
        </h1>
        <p className="text-purple-200 mb-6">
          Stuck on what to sing? These are the crowd favorites.
        </p>

        {top.length === 0 ? (
          <p className="text-purple-200">Check back after the next night.</p>
        ) : (
          <ol className="space-y-2">
            {top.map((s, i) => {
              const [title, artist] = s.title.split(" — ");
              return (
                <li
                  key={s.title}
                  className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2.5"
                >
                  <span className="w-6 shrink-0 text-right font-bold text-fuchsia-300 tabular-nums">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{title}</span>
                    <span className="block truncate text-sm text-purple-200">
                      {artist}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-xs text-purple-100 tabular-nums">
                    {s.timesSung}×
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <Footer />
      </div>
    </main>
  );
}
