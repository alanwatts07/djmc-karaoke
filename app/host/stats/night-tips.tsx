"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Singer } from "@/lib/supabase";
import { fastPassAmount, isFastPass } from "@/lib/fast-pass";

type Song = Pick<Singer, "id" | "stage_name" | "song" | "notes" | "tip_total" | "started_singing_at">;

// Everything about one past night's songs, for fixing things after the fact:
// - tips: type the right total and Save (it sets the total, never adds)
// - fast pass: take it off if they never paid
// - fix a name or song, mark sung / not sung, remove a row
// - add a song someone sang that never got entered (it counts on the leaderboard)
// Every change saves on its own, then refreshes the page so the Stats and
// leaderboards recompute. onTotals tells the nights table to adjust its counts.
export default function NightTips({
  nightId,
  onTotals,
}: {
  nightId: string;
  onTotals?: (signups: number, sung: number) => void;
}) {
  const router = useRouter();
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [failed, setFailed] = useState(false);

  async function load() {
    const res = await fetch(`/api/host/night-tips?night_id=${encodeURIComponent(nightId)}`, { cache: "no-store" });
    if (!res.ok) throw new Error();
    return ((await res.json()) as { songs: Song[] }).songs;
  }

  useEffect(() => {
    let cancelled = false;
    load()
      .then((s) => !cancelled && setSongs(s))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  async function reload() {
    try {
      setSongs(await load());
    } catch {
      /* keep what's on screen */
    }
    router.refresh();
  }

  async function saveTip(id: string, total: number) {
    if (!(await post("/api/host/tip", { id, total }))) return;
    setSongs((prev) => prev?.map((s) => (s.id === id ? { ...s, tip_total: total } : s)) ?? null);
    router.refresh();
  }

  async function removeFastPass(s: Song) {
    if (!confirm(`Take the fast pass off "${s.stage_name} – ${s.song}"? It'll stop counting as a fast-pass tick.`)) return;
    if (!(await post("/api/host/fast-pass", { id: s.id }))) return;
    await reload();
  }

  async function edit(s: Song, stage_name: string, song: string) {
    if (!(await post("/api/host/past-song", { action: "edit", id: s.id, stage_name, song }))) return;
    await reload();
  }

  async function setSung(s: Song, sung: boolean) {
    if (!(await post("/api/host/past-song", { action: "sung", id: s.id, sung }))) return;
    onTotals?.(0, sung ? 1 : -1);
    await reload();
  }

  async function remove(s: Song) {
    if (!confirm(`Remove "${s.stage_name} – ${s.song}" from this night? It comes off the leaderboard too.`)) return;
    if (!(await post("/api/host/past-song", { action: "delete", id: s.id }))) return;
    onTotals?.(-1, s.started_singing_at ? -1 : 0);
    await reload();
  }

  async function add(stage_name: string, song: string): Promise<boolean> {
    if (!(await post("/api/host/past-song", { action: "add", night_id: nightId, stage_name, song, sung: true }))) return false;
    onTotals?.(1, 1);
    await reload();
    return true;
  }

  if (failed) return <p className="text-xs text-rose-400 py-2">Couldn&apos;t load this night&apos;s songs.</p>;
  if (!songs) return <p className="text-xs text-zinc-500 py-2">Loading…</p>;

  const sungCount = songs.filter((s) => s.started_singing_at).length;

  return (
    <div className="py-1">
      <p className="text-[11px] text-zinc-500 mb-2">
        {`${songs.length} song${songs.length === 1 ? "" : "s"}, ${sungCount} sung.`} Tips: type the right total and hit Save (it
        replaces the old number, so you can&apos;t double-count). ✏️ fixes a name or song, 🎤 marks sung or not.
      </p>
      {songs.length === 0 ? (
        <p className="text-xs text-zinc-500 py-2">No songs saved for this night.</p>
      ) : (
        <ul className="divide-y divide-zinc-800">
          {songs.map((s) => (
            <SongLine
              key={s.id}
              song={s}
              onSaveTip={(t) => saveTip(s.id, t)}
              onRemoveFastPass={() => removeFastPass(s)}
              onEdit={(n, so) => edit(s, n, so)}
              onSung={(v) => setSung(s, v)}
              onDelete={() => remove(s)}
            />
          ))}
        </ul>
      )}
      <AddMissed onAdd={add} />
    </div>
  );
}

function SongLine({
  song,
  onSaveTip,
  onRemoveFastPass,
  onEdit,
  onSung,
  onDelete,
}: {
  song: Song;
  onSaveTip: (total: number) => Promise<void>;
  onRemoveFastPass: () => Promise<void>;
  onEdit: (stage_name: string, song: string) => Promise<void>;
  onSung: (sung: boolean) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [draft, setDraft] = useState(String(song.tip_total));
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(song.stage_name);
  const [title, setTitle] = useState(song.song);
  const n = Number(draft);
  const valid = draft.trim() !== "" && Number.isFinite(n) && n >= 0;
  const changed = valid && Math.round(n) !== song.tip_total;
  const fp = isFastPass(song.notes);
  const sung = song.started_singing_at !== null;
  const added = song.notes?.includes("Added after the night");

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <li className="flex flex-wrap items-center gap-2 py-2 text-xs">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="Stage name"
          className="w-36 rounded bg-zinc-950 border border-zinc-700 px-2 py-1 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="Song"
          className="min-w-40 flex-1 rounded bg-zinc-950 border border-zinc-700 px-2 py-1 italic text-zinc-100 focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
        />
        <button
          onClick={() =>
            run(async () => {
              await onEdit(name.trim(), title.trim());
              setEditing(false);
            })
          }
          disabled={busy || !name.trim() || !title.trim() || (name.trim() === song.stage_name && title.trim() === song.song)}
          className="rounded px-2 py-1 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-zinc-800 disabled:text-zinc-500 font-medium"
        >
          Save
        </button>
        <button
          onClick={() => {
            setName(song.stage_name);
            setTitle(song.song);
            setEditing(false);
          }}
          disabled={busy}
          className="rounded px-2 py-1 bg-zinc-800 hover:bg-zinc-700"
        >
          Cancel
        </button>
        <button
          onClick={() => run(onDelete)}
          disabled={busy}
          className="rounded px-2 py-1 bg-rose-950 text-rose-200 hover:bg-rose-900"
        >
          Remove
        </button>
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-2 py-1.5 text-xs">
      <button
        onClick={() => run(() => onSung(!sung))}
        disabled={busy}
        className={[
          "shrink-0 rounded px-1.5 py-0.5 font-medium disabled:opacity-50",
          sung ? "bg-emerald-900/60 text-emerald-300 hover:bg-emerald-900" : "bg-zinc-800 text-zinc-500 hover:bg-zinc-700",
        ].join(" ")}
        title={sung ? "Sung. Tap if they never actually sang it." : "Not sung. Tap if they did sing it."}
      >
        🎤 {sung ? "Sung" : "No"}
      </button>
      <div className="min-w-0 flex-1">
        <span className={`font-medium ${sung ? "text-zinc-200" : "text-zinc-500"}`}>{song.stage_name}</span>{" "}
        <span className="italic text-zinc-500">{song.song}</span>
        {added && <span className="ml-1 text-zinc-600">(added later)</span>}
      </div>
      <button
        onClick={() => setEditing(true)}
        disabled={busy}
        className="rounded px-1.5 py-0.5 text-zinc-400 hover:text-white hover:bg-zinc-800"
        title="Fix the name or song, or remove it"
      >
        ✏️
      </button>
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
        onClick={() => run(() => onSaveTip(Math.round(n)))}
        disabled={!changed || busy}
        className="rounded px-2 py-1 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-zinc-800 disabled:text-zinc-500 font-medium"
      >
        {busy ? "…" : "Save"}
      </button>
    </li>
  );
}

// "Someone says you missed their song": log it on this night as sung.
function AddMissed({ onAdd }: { onAdd: (stage_name: string, song: string) => Promise<boolean> }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [song, setSong] = useState("");
  const [busy, setBusy] = useState(false);
  const [names, setNames] = useState<string[]>([]);

  // suggest names people have sung under before, so it adds to the right leaderboard entry
  useEffect(() => {
    if (!open || names.length) return;
    fetch("/api/host/past-song", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { names: [] }))
      .then((b: { names: string[] }) => setNames(b.names))
      .catch(() => {});
  }, [open, names.length]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-2 rounded border border-dashed border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:border-fuchsia-500 hover:text-white"
      >
        + Add a song that got missed
      </button>
    );
  }

  async function submit() {
    setBusy(true);
    try {
      if (await onAdd(name.trim(), song.trim())) {
        setName("");
        setSong("");
        setOpen(false);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2 rounded border border-zinc-700 bg-zinc-950/60 p-2">
      <p className="text-[11px] text-zinc-500 mb-1.5">
        Logged as sung on this night, so it goes on the leaderboard under that name. Pick their name from the
        suggestions (capitals don&apos;t matter, it matches the name they&apos;ve used before).
      </p>
      <datalist id="past-stage-names">
        {names.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <div className="flex flex-wrap gap-2 text-xs">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="Stage name"
          list="past-stage-names"
          autoComplete="off"
          autoFocus
          className="w-36 rounded bg-zinc-950 border border-zinc-700 px-2 py-1 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
        />
        <input
          value={song}
          onChange={(e) => setSong(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && name.trim() && song.trim() && submit()}
          maxLength={120}
          placeholder="Song"
          className="min-w-40 flex-1 rounded bg-zinc-950 border border-zinc-700 px-2 py-1 italic text-zinc-100 focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
        />
        <button
          onClick={submit}
          disabled={busy || !name.trim() || !song.trim()}
          className="rounded px-2 py-1 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-zinc-800 disabled:text-zinc-500 font-medium"
        >
          {busy ? "…" : "Add"}
        </button>
        <button onClick={() => setOpen(false)} disabled={busy} className="rounded px-2 py-1 bg-zinc-800 hover:bg-zinc-700">
          Cancel
        </button>
      </div>
    </div>
  );
}
