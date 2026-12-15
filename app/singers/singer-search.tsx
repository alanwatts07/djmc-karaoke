"use client";

import Link from "next/link";
import { useState } from "react";

type S = { name: string; sung: number; nights: number };

export default function SingerSearch({ singers }: { singers: S[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = (needle ? singers.filter((s) => s.name.toLowerCase().includes(needle)) : singers).slice(0, 60);
  return (
    <div className="mb-10">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        type="search"
        placeholder="Type your stage name"
        autoComplete="off"
        className="w-full rounded-lg bg-white/10 border border-white/20 px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
      />
      <ul className="mt-4 space-y-2">
        {shown.map((s) => (
          <li key={s.name}>
            <Link
              href={`/singers/${encodeURIComponent(s.name)}`}
              className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-2.5 no-underline text-white"
            >
              <span className="min-w-0 flex-1 truncate font-semibold">{s.name}</span>
              <span className="shrink-0 text-sm text-purple-200">
                {s.sung} song{s.sung === 1 ? "" : "s"} · {s.nights} night{s.nights === 1 ? "" : "s"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-4 text-purple-200">No one by that name yet. Sign up next time and you&apos;ll show up here.</p>}
      {!needle && singers.length > shown.length && (
        <p className="mt-3 text-center text-xs text-purple-200/70">Showing the top {shown.length}. Type a name to find anyone.</p>
      )}
    </div>
  );
}
