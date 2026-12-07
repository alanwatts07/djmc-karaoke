"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Singer } from "@/lib/supabase";
import { fastPassAmount, isFastPass } from "@/lib/fast-pass";

type Song = Pick<Singer, "id" | "stage_name" | "song" | "notes" | "tip_total" | "started_singing_at">;

// Tip editor for one past night: every song, its logged tip, and its fast-pass
// tick. Each change saves on its own row (Save sets the total, it never adds),
// then refreshes the page so the Stats totals recompute from the corrected rows.
export default function NightTips({ nightId }: { nightId: string }) {
  const router = useRouter();
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/host/night-tips?night_id=${encodeURIComponent(nightId)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(({ songs }: { songs: Song[] }) => !cancelled && setSongs(songs))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [nightId]);

  async function post(url: string, body: object): Promise<boolean> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) alert("Couldn't save that change.");
    return res.ok;
  }

  async function saveTip(id: string, total: number) {
    if (!(await post("/api/host/tip", { id, total }))) return;
    setSongs((prev) => prev?.map((s) => (s.id === id ? { ...s, tip_total: total } : s)) ?? null);
    router.refresh();
  }

  async function removeFastPass(s: Song) {
    if (!confirm(`Take the fast pass off "${s.stage_name} – ${s.song}"? It'll stop counting as a fast-pass tick.`)) return;
    if (!(await post("/api/host/fast-pass", { id: s.id }))) return;
    const res = await fetch(`/api/host/night-tips?night_id=${encodeURIComponent(nightId)}`, { cache: "no-store" });
    if (res.ok) setSongs(((await res.json()) as { songs: Song[] }).songs);
    router.refresh();
  }

  if (failed) return <p className="text-xs text-rose-400 py-2">Couldn&apos;t load this night&apos;s songs.</p>;
  if (!songs) return <p className="text-xs text-zinc-500 py-2">Loading…</p>;
  if (songs.length === 0) return <p className="text-xs text-zinc-500 py-2">No songs saved for this night.</p>;

  return (
    <div className="py-1">
      <p className="text-[11px] text-zinc-500 mb-2">
        Type the right total and hit Save. It replaces the old number, so you can&apos;t double-count.
      </p>
      <ul className="divide-y divide-zinc-800">
        {songs.map((s) => (
          <TipLine key={s.id} song={s} onSave={(t) => saveTip(s.id, t)} onRemoveFastPass={() => removeFastPass(s)} />
        ))}
      </ul>
    </div>
  );
}

function TipLine({
  song,
  onSave,
  onRemoveFastPass,
}: {
  song: Song;
  onSave: (total: number) => Promise<void>;
  onRemoveFastPass: () => Promise<void>;
}) {
  const [draft, setDraft] = useState(String(song.tip_total));
  const [busy, setBusy] = useState(false);
  const n = Number(draft);
  const valid = draft.trim() !== "" && Number.isFinite(n) && n >= 0;
  const changed = valid && Math.round(n) !== song.tip_total;
  const fp = isFastPass(song.notes);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-2 py-1.5 text-xs">
      <div className="min-w-0 flex-1">
        <span className="font-medium text-zinc-200">{song.stage_name}</span>{" "}
        <span className="italic text-zinc-500">{song.song}</span>
        {!song.started_singing_at && <span className="ml-1 text-zinc-600">(didn&apos;t sing)</span>}
      </div>
      {fp && (
        <button
          onClick={() => run(onRemoveFastPass)}
          disabled={busy}
          className="rounded bg-amber-400 text-zinc-900 font-semibold px-1.5 py-0.5 hover:bg-amber-300 disabled:opacity-50"
          title="Ticked fast pass. Tap to remove it if they never paid."
        >
          ⚡ ${fastPassAmount(song.notes) ?? "?"} ✕
        </button>
      )}
      <label className="flex items-center gap-1 text-zinc-400">
        $
        <input
          type="number"
          min="0"
          inputMode="numeric"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={busy}
          className="w-16 rounded bg-zinc-950 border border-zinc-800 px-1.5 py-1 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
        />
      </label>
      <button
        onClick={() => run(() => onSave(Math.round(n)))}
        disabled={!changed || busy}
        className="rounded px-2 py-1 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-zinc-800 disabled:text-zinc-500 font-medium"
      >
        {busy ? "…" : "Save"}
      </button>
    </li>
  );
}
